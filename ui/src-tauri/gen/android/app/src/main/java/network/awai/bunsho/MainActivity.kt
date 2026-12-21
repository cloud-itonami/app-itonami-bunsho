package network.awai.bunsho

import android.content.res.Configuration
import android.os.Bundle
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import network.awai.systembars.SystemBars
import kotlin.math.max

// Android 15 draws apps edge to edge (targetSdk 35+) and the WebView reports no
// safe-area inset, so pad the content by the system bars, cutout and keyboard,
// and colour the bars to match the page (AWAI-3440, AWAI-3393; same form as
// awai-os apps/x402).
class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val content = findViewById<View>(android.R.id.content)
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
      val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
      view.setPadding(bars.left, bars.top, bars.right, max(bars.bottom, ime.bottom))
      insets
    }
    SystemBars.applyForUiMode(this, resources.configuration)
    ViewCompat.requestApplyInsets(content)
  }

  // uiMode is in the manifest's configChanges, so a theme switch arrives here
  // instead of recreating the activity.
  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    SystemBars.applyForUiMode(this, newConfig)
  }
}
