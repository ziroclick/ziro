package com.ziro.mobile.accessibility

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise

class ZiroAccessibilityModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ZiroAccessibility")

    Function("isEnabled") {
      return@Function ZiroAccessibilityService.isServiceConnected
    }

    Function("tap") { x: Int, y: Int ->
      val service = ZiroAccessibilityService.sharedInstance
      if (service != null && ZiroAccessibilityService.isServiceConnected) {
        service.dispatchTap(x, y)
        return@Function true
      } else {
        return@Function false
      }
    }

    AsyncFunction("captureScreen") { promise: Promise ->
      val service = ZiroAccessibilityService.sharedInstance
      if (service != null && ZiroAccessibilityService.isServiceConnected) {
        service.captureScreen { base64 ->
          if (base64 != null) {
            promise.resolve(base64)
          } else {
            promise.reject("SCREENSHOT_ERROR", "Failed to capture screen", null)
          }
        }
      } else {
        promise.reject("SERVICE_NOT_CONNECTED", "Accessibility Service not connected", null)
      }
    }
  }
}
