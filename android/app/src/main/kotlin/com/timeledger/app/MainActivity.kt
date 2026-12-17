package com.timeledger.app

import android.os.Bundle
import com.getcapacitor.BridgeActivity

/**
 * MainActivity — TIME-LEDGER host activity.
 *
 * Registers the DocumentIOPlugin (Kotlin) for SAF open/save/share and
 * printing. No permissions are requested at startup; the web app runs
 * offline and network access exists only for explicitly configured sync.
 */
class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(DocumentIOPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
