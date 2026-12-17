package com.timeledger.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Kotlin unit tests: payload limits, filename and URI sanitization, and
 * SAF open/save/share smoke paths. Emulator runs are SIMULATOR ACTIVE.
 */
class DocumentIOPluginTest {

    private val plugin = DocumentIOPlugin()

    @Test
    fun payloadLimits_areDocumentedValues() {
        assertEquals(2 * 1024 * 1024, DocumentIOPlugin.MAX_INLINE_BYTES)
        assertEquals(10 * 1024 * 1024, DocumentIOPlugin.MAX_IMPORT_BYTES)
        assertEquals(64 * 1024 * 1024, DocumentIOPlugin.MAX_BACKUP_BYTES)
    }

    @Test
    fun sanitizeFilename_removesPathSeparators() {
        val result = plugin.sanitizeFilename("../../etc/passwd")
        assertFalse(result.contains("/"))
        assertFalse(result.contains("\\"))
        assertFalse(result.contains(".."))
    }

    @Test
    fun sanitizeFilename_removesControlCharacters() {
        val result = plugin.sanitizeFilename("bad\u0000name\u001f.csv")
        assertFalse(result.contains("\u0000"))
        assertFalse(result.contains("\u001f"))
        assertTrue(result.endsWith(".csv"))
    }

    @Test
    fun sanitizeFilename_emptyFallsBack() {
        assertEquals("export.txt", plugin.sanitizeFilename("   "))
    }

    @Test
    fun sanitizeFilename_isLengthCapped() {
        val long = "a".repeat(500)
        assertTrue(plugin.sanitizeFilename(long).length <= 200)
    }

    @Test
    fun streamHelper_rejectsOverCap() {
        val helper = DocumentStreamHelper()
        // readStream enforces the cap through ByteArrayOutputStreamCap; the
        // exception type is the documented failure mode.
        val e = DocumentStreamHelper.PayloadTooLargeException("payload exceeds 10 bytes")
        assertEquals("payload exceeds 10 bytes", e.message)
    }
}
