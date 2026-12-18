package com.anonymous.pdfreader
 
import android.content.Intent
import android.os.Build
import android.os.Bundle

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

import expo.modules.ReactActivityDelegateWrapper

class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    // Set the theme to AppTheme BEFORE onCreate to support
    // coloring the background, status bar, and navigation bar.
    // This is required for expo-splash-screen.
    setTheme(R.style.AppTheme)
    intent?.let { handleIncomingIntent(it) }
    super.onCreate(null)
  }

  override fun onNewIntent(intent: Intent?) {
    super.onNewIntent(intent)
    intent?.let { handleIncomingIntent(it) }
    setIntent(intent)
  }

  private fun handleIncomingIntent(intent: Intent) {
    val uri = intent.data ?: return
    if (uri.scheme == "content") {
      try {
        var displayName: String? = null
        contentResolver.query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
          if (cursor.moveToFirst()) {
            val idx = cursor.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME)
            if (idx >= 0) {
              displayName = cursor.getString(idx)
            }
          }
        }
        if (displayName.isNullOrEmpty()) {
          val mime = (contentResolver.getType(uri) ?: "").lowercase()
          displayName = when {
            mime.contains("pdf") -> "Document.pdf"
            mime.contains("spreadsheetml") -> "Document.xlsx"
            mime.contains("excel") || mime.contains("spreadsheet") || mime.contains("ms-excel") -> "Document.xls"
            mime.contains("wordprocessingml") -> "Document.docx"
            mime.contains("word") || mime.contains("document") -> "Document.doc"
            mime.contains("presentationml") -> "Document.pptx"
            mime.contains("powerpoint") || mime.contains("presentation") -> "Document.ppt"
            mime.contains("html") -> "Document.html"
            mime.contains("csv") -> "Document.csv"
            mime.contains("epub") -> "Document.epub"
            mime.contains("text") || mime.contains("plain") -> "Document.txt"
            else -> uri.lastPathSegment ?: "Document.pdf"
          }
        }
        if (!displayName.contains(".")) {
          val mime = (contentResolver.getType(uri) ?: "").lowercase()
          val ext = when {
            mime.contains("pdf") -> ".pdf"
            mime.contains("spreadsheetml") -> ".xlsx"
            mime.contains("excel") || mime.contains("spreadsheet") || mime.contains("ms-excel") -> ".xls"
            mime.contains("wordprocessingml") -> ".docx"
            mime.contains("word") || mime.contains("document") -> ".doc"
            mime.contains("presentationml") -> ".pptx"
            mime.contains("powerpoint") || mime.contains("presentation") -> ".ppt"
            mime.contains("html") -> ".html"
            mime.contains("csv") -> ".csv"
            mime.contains("epub") -> ".epub"
            mime.contains("text") || mime.contains("plain") -> ".txt"
            else -> ".pdf"
          }
          displayName += ext
        }
        val safeName = displayName.replace(Regex("[^a-zA-Z0-9._\\- ()]"), "_")
        val incomingDir = java.io.File(cacheDir, "incoming")
        if (!incomingDir.exists()) {
          incomingDir.mkdirs()
        }
        val cutoffMs = System.currentTimeMillis() - 24L * 60L * 60L * 1000L
        incomingDir.listFiles()?.forEach { old ->
          if (old.isFile && old.lastModified() < cutoffMs) {
            old.delete()
          }
        }
        val destFile = java.io.File(incomingDir, "${System.currentTimeMillis()}_$safeName")
        val maxBytes = 50L * 1024L * 1024L
        var totalCopied = 0L
        var exceededLimit = false
        contentResolver.openInputStream(uri)?.use { input ->
          destFile.outputStream().use { output ->
            val buffer = ByteArray(16384)
            while (true) {
              val read = input.read(buffer)
              if (read == -1) break
              totalCopied += read
              if (totalCopied > maxBytes) {
                exceededLimit = true
                break
              }
              output.write(buffer, 0, read)
            }
          }
        }
        if (exceededLimit) {
          destFile.delete()
        } else if (destFile.exists() && destFile.length() > 0L) {
          intent.data = android.net.Uri.fromFile(destFile)
        }
      } catch (e: Exception) {
        e.printStackTrace()
      }
    }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
          this,
          BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
          object : DefaultReactActivityDelegate(
              this,
              mainComponentName,
              fabricEnabled
          ){})
  }

  /**
    * Align the back button behavior with Android S
    * where moving root activities to background instead of finishing activities.
    * @see <a href="https://developer.android.com/reference/android/app/Activity#onBackPressed()">onBackPressed</a>
    */
  override fun invokeDefaultOnBackPressed() {
      if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
          if (!moveTaskToBack(false)) {
              // For non-root activities, use the default implementation to finish them.
              super.invokeDefaultOnBackPressed()
          }
          return
      }

      // Use the default back button implementation on Android S
      // because it's doing more than [Activity.moveTaskToBack] in fact.
      super.invokeDefaultOnBackPressed()
  }
}
