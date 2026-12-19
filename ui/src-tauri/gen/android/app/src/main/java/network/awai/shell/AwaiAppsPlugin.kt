package network.awai.shell

import android.app.Activity
import android.content.Intent
import androidx.activity.result.ActivityResult
import app.tauri.annotation.ActivityCallback
import app.tauri.annotation.Command
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin

/**
 * Cross-app jumps between the Awai standard apps (codex:awai-apps-ui-osdk). An app never embeds
 * another app's screens: it sends an explicit intent to `network.awai.<wamei>` carrying only an
 * object type and an opaque primary key. No URL, path, free text or account data crosses.
 *
 *   network.awai.intent.action.OPEN_OBJECT  extras objectType, primaryKey  (open that object)
 *   network.awai.intent.action.PICK_PERSON  result extras personId, label   (renrakusaki only)
 */
@TauriPlugin
class AwaiAppsPlugin(private val owner: Activity) : Plugin(owner) {
    companion object {
        const val OPEN_OBJECT = "network.awai.intent.action.OPEN_OBJECT"
        const val PICK_PERSON = "network.awai.intent.action.PICK_PERSON"
        val APPS = setOf("yotei", "renrakusaki", "hozon", "chosei", "memo", "bunsho", "yoro", "ongaku")
        private val TYPE = Regex("^[A-Z][A-Za-z0-9]{0,63}$")
        private val HANDLE = Regex("^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$")
    }

    private var incoming: Triple<String, String, String?>? = null

    init {
        take(owner.intent)
    }

    private fun take(intent: Intent?) {
        if (intent?.action != OPEN_OBJECT) return
        val type = intent.getStringExtra("objectType") ?: return
        val pk = intent.getStringExtra("primaryKey") ?: return
        val draft = intent.getStringExtra("draft")?.takeIf { it.length <= 4096 }
        if (TYPE.matches(type) && HANDLE.matches(pk)) incoming = Triple(type, pk, draft)
    }

    override fun onNewIntent(intent: Intent) {
        take(intent)
    }

    @Command
    fun openObject(invoke: Invoke) {
        try {
            val args = invoke.getArgs()
            val app = args.getString("app")
            val type = args.getString("objectType")
            val pk = args.getString("primaryKey")
            val draft = if (args.has("draft") && !args.isNull("draft")) args.getString("draft") else null
            require(app in APPS && TYPE.matches(type) && HANDLE.matches(pk) && (draft == null || (draft.length <= 4096 && org.json.JSONObject(draft).length() <= 32)))
            val pkg = "network.awai.$app"
            val explicit = Intent(OPEN_OBJECT).setPackage(pkg).putExtra("objectType", type).putExtra("primaryKey", pk).putExtra("draft", draft)
            val target = if (explicit.resolveActivity(owner.packageManager) != null) explicit
            else owner.packageManager.getLaunchIntentForPackage(pkg)?.putExtra("objectType", type)?.putExtra("primaryKey", pk)?.putExtra("draft", draft)?.setAction(OPEN_OBJECT)
            if (target == null) {
                invoke.reject("not-installed")
                return
            }
            owner.startActivity(target.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            invoke.resolve()
        } catch (e: Exception) {
            invoke.reject("refused")
        }
    }

    @Command
    fun pickPerson(invoke: Invoke) {
        val intent = Intent(PICK_PERSON).setPackage("network.awai.renrakusaki")
        if (intent.resolveActivity(owner.packageManager) == null) {
            invoke.reject("not-installed")
            return
        }
        startActivityForResult(invoke, intent, "personPicked")
    }

    @ActivityCallback
    fun personPicked(invoke: Invoke, result: ActivityResult) {
        val id = result.data?.getStringExtra("personId")
        val label = result.data?.getStringExtra("label") ?: ""
        if (result.resultCode != Activity.RESULT_OK || id == null || !HANDLE.matches(id)) {
            invoke.reject("cancelled")
            return
        }
        invoke.resolve(JSObject().put("personId", id).put("label", label.take(120)))
    }

    @Command
    fun incomingObject(invoke: Invoke) {
        val r = incoming
        incoming = null
        invoke.resolve(if (r == null) JSObject() else JSObject().put("objectType", r.first).put("primaryKey", r.second).put("draft", r.third))
    }
}
