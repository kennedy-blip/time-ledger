package com.timeledger.app

import android.content.ContentValues
import android.content.Intent
import android.net.Uri
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintManager
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.FileProvider
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File

/**
 * DocumentIOPlugin — Storage Access Framework I/O for TIME-LEDGER.
 *
 * - openDocument: ACTION_OPEN_DOCUMENT for CSV, JSON, ICS and backup ZIP
 * - saveDocument: ACTION_CREATE_DOCUMENT for exports
 * - shareDocument: FileProvider-backed ACTION_SEND
 * - printHtml: hidden WebView + PrintManager, with an honest availability
 *   check (reports unavailability instead of failing silently)
 *
 * Payload limits (enforced here and in DocumentStreamHelper):
 *   2 MB inline JSON bridge messages, 10 MB import files, configurable
 *   backup cap. Temporary files are cleaned up on startup and after each
 *   operation. No Base64 of unbounded content ever happens natively.
 */
@CapacitorPlugin(name = "DocumentIO")
class DocumentIOPlugin : Plugin() {

    companion object {
        const val MAX_INLINE_BYTES = 2 * 1024 * 1024
        const val MAX_IMPORT_BYTES = 10 * 1024 * 1024
        const val MAX_BACKUP_BYTES = 64 * 1024 * 1024
    }

    private val helper = DocumentStreamHelper()
    private var openRequestCode = 40101
    private var saveRequestCode = 40102
    private var pendingOpenCall: PluginCall? = null
    private var pendingSaveCall: PluginCall? = null
    private var pendingSaveText: String? = null
    private var pendingSaveName: String? = null

    override fun load() {
        // Clean up temporary files on startup.
        helper.cleanup(activity)
    }

    @PluginMethod
    fun openDocument(call: PluginCall) {
        val accept = call.getString("accept") ?: "*/*"
        pendingOpenCall = call
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "*/*"
            putExtra(Intent.EXTRA_MIME_TYPES, mimeTypesFor(accept))
        }
        startActivityForResult(call, intent, openRequestCode)
    }

    @PluginMethod
    fun saveDocument(call: PluginCall) {
        val text = call.getString("content") ?: ""
        val name = call.getString("filename") ?: "export.txt"
        if (text.toByteArray(Charsets.UTF_8).size > MAX_INLINE_BYTES) {
            call.reject("inline bridge payload exceeds ${MAX_INLINE_BYTES} bytes; use the streaming file path", "PAYLOAD_LIMIT")
            return
        }
        pendingSaveCall = call
        pendingSaveText = text
        pendingSaveName = name
        val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = call.getString("mime") ?: "text/plain"
            putExtra(Intent.EXTRA_TITLE, sanitizeFilename(name))
        }
        startActivityForResult(call, intent, saveRequestCode)
    }

    @PluginMethod
    fun shareDocument(call: PluginCall) {
        val text = call.getString("content") ?: ""
        val name = sanitizeFilename(call.getString("filename") ?: "export.txt")
        try {
            val file = helper.writeCacheFile(activity, "exports", name, text.toByteArray(Charsets.UTF_8))
            val uri: Uri = FileProvider.getUriForFile(activity, "com.timeledger.app.fileprovider", file)
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = call.getString("mime") ?: "text/plain"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            activity.startActivity(Intent.createChooser(intent, "Share $name"))
            val ret = JSObject()
            ret.put("uri", uri.toString())
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("share failed: ${e.message}", "SHARE_ERROR")
        }
    }

    @PluginMethod
    fun printHtml(call: PluginCall) {
        val html = call.getString("html") ?: ""
        val printManager = activity.getSystemService(PrintManager::class.java)
        if (printManager == null) {
            call.reject("print service unavailable on this device", "PRINT_UNAVAILABLE")
            return
        }
        val jobName = "TIME-LEDGER invoice"
        val webView = WebView(activity)
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                val adapter: PrintDocumentAdapter = webView.createPrintDocumentAdapter(jobName)
                val builder = PrintAttributes.Builder()
                printManager.print(jobName, adapter, builder.build())
                val ret = JSObject()
                ret.put("sent", true)
                call.resolve(ret)
            }
        }
        webView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null)
    }

    override fun handleOnActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == openRequestCode) {
            val call = pendingOpenCall ?: return
            pendingOpenCall = null
            val uri: Uri = data?.data ?: run {
                call.reject("cancelled", "CANCELLED")
                return
            }
            try {
                val bytes = helper.readStream(activity, uri, MAX_IMPORT_BYTES)
                val ret = JSObject()
                ret.put("name", helper.displayName(activity, uri))
                ret.put("text", String(bytes, Charsets.UTF_8))
                ret.put("size", bytes.size)
                call.resolve(ret)
            } catch (e: DocumentStreamHelper.PayloadTooLargeException) {
                call.reject(e.message, "PAYLOAD_LIMIT")
            } catch (e: Exception) {
                call.reject("open failed: ${e.message}", "OPEN_ERROR")
            }
            helper.cleanup(activity)
        } else if (requestCode == saveRequestCode) {
            val call = pendingSaveCall ?: return
            pendingSaveCall = null
            val uri: Uri = data?.data ?: run {
                call.reject("cancelled", "CANCELLED")
                return
            }
            try {
                val text = pendingSaveText ?: ""
                helper.writeStream(activity, uri, text.toByteArray(Charsets.UTF_8))
                val ret = JSObject()
                ret.put("uri", uri.toString())
                call.resolve(ret)
            } catch (e: Exception) {
                call.reject("save failed: ${e.message}", "SAVE_ERROR")
            }
            pendingSaveText = null
            pendingSaveName = null
            helper.cleanup(activity)
        }
    }

    private fun mimeTypesFor(accept: String): Array<String> {
        return when {
            accept.contains("csv") -> arrayOf("text/csv", "text/comma-separated-values", "application/octet-stream")
            accept.contains("json") -> arrayOf("application/json", "text/plain", "application/octet-stream")
            accept.contains("ics") -> arrayOf("text/calendar", "application/octet-stream")
            accept.contains("zip") -> arrayOf("application/zip", "application/octet-stream")
            else -> arrayOf("*/*")
        }
    }

    /** Filename and URI sanitization (covered by Kotlin unit tests). */
    fun sanitizeFilename(name: String): String {
        val cleaned = name
            .replace(Regex("[\\\\/\\u0000-\\u001f]"), "_")
            .replace("..", "_")
            .trim()
        return if (cleaned.isEmpty()) "export.txt" else cleaned.take(200)
    }
}
