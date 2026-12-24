const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins");

// The QR scanner's ML Kit logs usage to Google through this service and has no opt-out. Without
// it the transport finds no backend and drops the events; scanning does not use it.
const TRANSPORT_SERVICE =
  "com.google.android.datatransport.runtime.backends.TransportBackendDiscovery";

module.exports = function withoutAndroidGoogleTelemetry(config) {
  return withAndroidManifest(config, (nextConfig) => {
    AndroidConfig.Manifest.ensureToolsAvailable(nextConfig.modResults);
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(nextConfig.modResults);
    application.service = [
      ...(application.service ?? []).filter(
        (service) => service.$["android:name"] !== TRANSPORT_SERVICE,
      ),
      { $: { "android:name": TRANSPORT_SERVICE, "tools:node": "remove" } },
    ];
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      "android.webkit.WebView.MetricsOptOut",
      "true",
    );
    return nextConfig;
  });
};
