package com.ziro.mobile.accessibility

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.graphics.Bitmap
import android.graphics.Path
import android.hardware.HardwareBuffer
import android.util.Base64
import android.util.Log
import android.view.Display
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors

class ZiroAccessibilityService : AccessibilityService() {
  companion object {
    var sharedInstance: ZiroAccessibilityService? = null
    var isServiceConnected = false
    const val TAG = "ZiroAccessibility"
  }

  private val executor = Executors.newSingleThreadExecutor()

  override fun onServiceConnected() {
    super.onServiceConnected()
    sharedInstance = this
    isServiceConnected = true
    Log.d(TAG, "Service Connected")
  }

  override fun onAccessibilityEvent(event: android.view.accessibility.AccessibilityEvent?) {}
  override fun onInterrupt() {}
  
  override fun onDestroy() {
    super.onDestroy()
    isServiceConnected = false
    sharedInstance = null
  }

  fun dispatchTap(x: Int, y: Int) {
    val path = Path()
    path.moveTo(x.toFloat(), y.toFloat())
    val gesture = GestureDescription.Builder()
      .addStroke(GestureDescription.StrokeDescription(path, 0, 100))
      .build()
    dispatchGesture(gesture, null, null)
  }

  fun captureScreen(callback: (String?) -> Unit) {
    // API 30+ check should be done in Module or here
    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
      takeScreenshot(Display.DEFAULT_DISPLAY, executor, object : AccessibilityService.TakeScreenshotCallback {
        override fun onSuccess(screenshotResult: AccessibilityService.ScreenshotResult) {
          try {
            val hardwareBuffer = screenshotResult.hardwareBuffer
            val colorSpace = screenshotResult.colorSpace
            val bitmap = Bitmap.wrapHardwareBuffer(hardwareBuffer, colorSpace)
            
            if (bitmap != null) {
              val outputStream = ByteArrayOutputStream()
              // Copy to software bitmap if needed, but compress might handle it
              // Hardware bitmaps are immutable and strict. 
              // Safe bet: copy to software
              val softwareBitmap = bitmap.copy(Bitmap.Config.ARGB_8888, false)
              softwareBitmap.compress(Bitmap.CompressFormat.JPEG, 50, outputStream)
              val byteArray = outputStream.toByteArray()
              val base64 = Base64.encodeToString(byteArray, Base64.NO_WRAP)
              
              hardwareBuffer.close()
              softwareBitmap.recycle()
              bitmap.recycle()
              
              callback(base64)
            } else {
              hardwareBuffer.close()
              callback(null)
            }
          } catch (e: Exception) {
            Log.e(TAG, "Screenshot conversion failed", e)
            callback(null)
          }
        }

        override fun onFailure(errorCode: Int) {
          Log.e(TAG, "Screenshot failed with error code: $errorCode")
          callback(null)
        }
      })
    } else {
      Log.e(TAG, "Screenshot requires Android 11+")
      callback(null)
    }
  }
}
