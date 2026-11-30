import type { CapacitorConfig } from "@capacitor/cli";

// The Adara app is a native Android/iPhone shell around the live website, so every feature of
// the website is in the app and every website update reaches the app immediately.
// Set to "1" by the build only when the Firebase file was provided. The website only asks the phone for
// notification registration when this is present — asking an app built without Firebase would make it close.
const withPush = process.env.ADARA_PUSH === "1";

// The website the app opens. Default: the current address. When the website moves to adara.et, set the GitHub variable
// ADARA_SITE_URL to https://adara.et and build again — nothing else needs to change.
const SITE_URL = (process.env.ADARA_SITE_URL || "https://adaraa.com.et").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+$/i.test(SITE_URL)) throw new Error(`ADARA_SITE_URL must look like https://adara.et (got "${SITE_URL}")`);

const config: CapacitorConfig = {
  appId: "et.adara.app",              // permanent once the app is on Google Play / the App Store (matches adara.et)
  appName: "Adara",
  webDir: "www",
  server: {
    url: SITE_URL,
    cleartext: false,
    // Pages the app may show inside itself (anything else opens in the phone's browser). Chapa's payment pages must stay inside.
    allowNavigation: ["adaraa.com.et", "*.adaraa.com.et", "adara.et", "*.adara.et", "checkout.chapa.co", "*.chapa.co"],
    errorPath: "offline.html",         // no internet: the saved, read-only copy of the member's data (www/offline.html), or a plain message if nothing is saved yet
  },
  appendUserAgent: `AdaraApp/2.0${withPush ? " AdaraPush" : ""}`,   // lets the website know it is inside the app (and whether notifications are built in)
  backgroundColor: "#070b14",
  plugins: {
    SplashScreen: { launchShowDuration: 1200, launchAutoHide: true, backgroundColor: "#070b14", showSpinner: false, androidScaleType: "CENTER_INSIDE" },
    SystemBars: { insetsHandling: "native", style: "DARK", initialViewportFitValueHint: "cover" },
    PushNotifications: { presentationOptions: ["badge", "sound", "alert"] },
  },
};
export default config;
