// Applies Adara's settings to the Android project that Capacitor generates (run once, after `cap add android`).
// It stops with a clear message if the generated project looks different from what it expects, rather than building a wrong app.
import fs from "node:fs";
import path from "node:path";

const SITE_URL = (process.env.ADARA_SITE_URL || "https://adaraa.com.et").replace(/\/+$/, "");
const SITE_HOST = new URL(SITE_URL).hostname;
// The page the app opens when "/" is requested (the offline page's "Try again" uses it) points at the website.
const idx = path.resolve("www/index.html");
fs.writeFileSync(idx, fs.readFileSync(idx, "utf8").replace("__SITE_URL__", SITE_URL));

const app = path.resolve("android/app");
const read = (f) => fs.readFileSync(path.join(app, f), "utf8");
const write = (f, s) => fs.writeFileSync(path.join(app, f), s);
function replaceOnce(s, from, to, what) {
  if (!s.includes(from)) throw new Error(`Could not find ${what}. Capacitor's template has changed — see README.`);
  return s.replace(from, to);
}

// ---------- AndroidManifest.xml ----------
let m = read("src/main/AndroidManifest.xml");
if (!m.includes("android.permission.CAMERA")) {
  m = replaceOnce(m, '<uses-permission android:name="android.permission.INTERNET" />', `<uses-permission android:name="android.permission.INTERNET" />
    <!-- Scan delivery QR codes and take item / ID photos -->
    <uses-permission android:name="android.permission.CAMERA" />
    <!-- Android 13+: lets Adara show notifications (the member is asked once) -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />`, "the INTERNET permission line");
  m = replaceOnce(m, 'android:allowBackup="true"', 'android:allowBackup="false"\n        android:usesCleartextTraffic="false"', "android:allowBackup");
  m = replaceOnce(m, 'android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:windowSoftInputMode="adjustResize"', "the activity's launchMode");
  // Links that open the app: web links to the website address (ADARA_SITE_URL; Android "App Links", used once the app's signing key is registered on the website)
  // and the app's own adara:// links (always).
  m = replaceOnce(m, "</intent-filter>", `</intent-filter>

            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="${SITE_HOST}" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="adara" />
            </intent-filter>`, "the launcher intent-filter");
  m = replaceOnce(m, "<provider", `<!-- Notification look: white plane icon, Adara teal -->
        <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_stat_adara" />
        <meta-data android:name="com.google.firebase.messaging.default_notification_color" android:resource="@color/adara_notification" />

        <provider`, "the <provider> block");
  write("src/main/AndroidManifest.xml", m);
}

// notification icon (all densities) + its colour
for (const d of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
  const dir = path.join(app, "src/main/res", `drawable-${d}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.resolve("assets/notification", `ic_stat_adara_${d}.png`), path.join(dir, "ic_stat_adara.png"));
}
write("src/main/res/values/adara_colors.xml", `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="adara_notification">#0F8B8D</color>
</resources>
`);

// ---------- app/build.gradle: version numbers + (optional) permanent signing key ----------
let g = read("build.gradle");
if (!g.includes("ADARA_KEYSTORE_PATH")) {
  g = replaceOnce(g, "versionCode 1", 'versionCode Integer.parseInt(System.getenv("ADARA_VERSION_CODE") ?: "1")', "versionCode");
  g = replaceOnce(g, 'versionName "1.0"', 'versionName "1.0." + (System.getenv("ADARA_VERSION_CODE") ?: "0")', "versionName");
  g = replaceOnce(g, "compileSdk = rootProject.ext.compileSdkVersion", `compileSdk = rootProject.ext.compileSdkVersion

    // A permanent signing key (created once with the "Create signing key" action) is used whenever it is provided.
    signingConfigs {
        adaraRelease {
            if (System.getenv("ADARA_KEYSTORE_PATH")) {
                storeFile file(System.getenv("ADARA_KEYSTORE_PATH"))
                storePassword System.getenv("ADARA_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ADARA_KEY_ALIAS")
                keyPassword System.getenv("ADARA_KEY_PASSWORD")
            }
        }
    }
    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }`, "compileSdk");
  g = replaceOnce(g, "release {\n            minifyEnabled false", 'release {\n            if (System.getenv("ADARA_KEYSTORE_PATH")) {\n                signingConfig signingConfigs.adaraRelease\n            }\n            minifyEnabled false', "the release build type");
  write("build.gradle", g);
}
console.log("Adara settings applied to the Android project.");
