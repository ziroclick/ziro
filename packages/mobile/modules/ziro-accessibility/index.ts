import { requireNativeModule } from 'expo-modules-core';

interface ZiroAccessibilityModule {
    isEnabled(): boolean;
    tap(x: number, y: number): void;
    captureScreen(): Promise<string>; // Returns Base64
}

export default requireNativeModule('ZiroAccessibility') as ZiroAccessibilityModule;
