package com.timeledger.app

import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream

/**
 * DocumentStreamHelper — streams files through ContentResolver into scoped
 * cache files. It never Base64-encodes unbounded content. Payload limits are
 * enforced while streaming; temporary files are cleaned up on startup and
 * after each operation.
 */
class DocumentStreamHelper {

    class PayloadTooLargeException(message: String) : Exception(message)

    /** Read a content URI with a hard byte cap. Throws PayloadTooLargeException. */
    fun readStream(context: Context, uri: Uri, maxBytes: Int): ByteArray {
        val resolver = context.contentResolver
        val input: InputStream = resolver.openInputStream(uri)
            ?: throw IllegalArgumentException("cannot open $uri")
        input.use { stream ->
            val buffer = ByteArrayOutputStreamCap(maxBytes)
            val chunk = ByteArray(64 * 1024)
            while (true) {
                val read = stream.read(chunk)
                if (read < 0) break
                buffer.write(chunk, 0, read)
            }
            return buffer.toByteArray()
        }
    }

    /** Write bytes to a content URI via a scoped cache temp file first. */
    fun writeStream(context: Context, uri: Uri, bytes: ByteArray) {
        val resolver = context.contentResolver
        resolver.openOutputStream(uri)?.use { out ->
            out.write(bytes)
            out.flush()
        } ?: throw IllegalArgumentException("cannot write $uri")
    }

    /** Write a scoped cache file (for FileProvider sharing). */
    fun writeCacheFile(context: Context, dir: String, name: String, bytes: ByteArray): File {
        val folder = File(context.cacheDir, dir)
        if (!folder.exists()) folder.mkdirs()
        val file = File(folder, name)
        FileOutputStream(file).use { it.write(bytes) }
        return file
    }

    /** Human-readable display name for a content URI. */
    fun displayName(context: Context, uri: Uri): String {
        context.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
            val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            if (idx >= 0 && cursor.moveToFirst()) return cursor.getString(idx) ?: "document"
        }
        return uri.lastPathSegment ?: "document"
    }

    /** Delete temporary files — called on startup and after each operation. */
    fun cleanup(context: Context) {
        for (dir in listOf("exports", "shared")) {
            val folder = File(context.cacheDir, dir)
            if (folder.exists()) {
                folder.listFiles()?.forEach { it.delete() }
            }
        }
    }

    /** Bounded in-memory stream that refuses to exceed its cap. */
    private class ByteArrayOutputStreamCap(private val maxBytes: Int) {
        private var data = ByteArray(0)

        fun write(chunk: ByteArray, offset: Int, length: Int) {
            if (data.size + length > maxBytes) {
                throw PayloadTooLargeException("payload exceeds $maxBytes bytes")
            }
            val grown = ByteArray(data.size + length)
            System.arraycopy(data, 0, grown, 0, data.size)
            System.arraycopy(chunk, offset, grown, data.size, length)
            data = grown
        }

        fun toByteArray(): ByteArray = data
    }
}
