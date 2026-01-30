const { withAndroidManifest, withAndroidManifestCategories } = require('@expo/config-plugins');

const withAccessibilityService = (config) => {
    return withAndroidManifest(config, async (config) => {
        const androidManifest = config.modResults;
        const mainApplication = androidManifest.manifest.application[0];

        // Add the service if not present
        if (!mainApplication.service) {
            mainApplication.service = [];
        }

        const serviceName = 'com.ziro.mobile.accessibility.ZiroAccessibilityService';
        const hasService = mainApplication.service.some(
            (s) => s['$']['android:name'] === serviceName
        );

        if (!hasService) {
            mainApplication.service.push({
                $: {
                    'android:name': serviceName,
                    'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
                    'android:exported': 'true',
                    'android:label': 'Ziro Automation',
                    'android:description': '@string/accessibility_service_description'
                },
                'intent-filter': [
                    {
                        action: [
                            {
                                $: {
                                    'android:name': 'android.accessibilityservice.AccessibilityService',
                                },
                            },
                        ],
                    },
                ],
                'meta-data': [
                    {
                        $: {
                            'android:name': 'android.accessibilityservice',
                            'android:resource': '@xml/accessibility_service_config',
                        },
                    },
                ],
            });
        }

        return config;
    });
};

module.exports = withAccessibilityService;
