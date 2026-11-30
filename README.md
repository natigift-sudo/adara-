# Adara — Android app, version 2 (with offline copy)

A native Android app around the live Adara website, plus a **read-only offline copy** of the member's own data.

## What members get
- Every website feature, exactly as online (the app opens the live website, so website updates reach the app immediately).
- With **no internet**, the app opens a saved copy with five tabs: **Overview · Sender · Traveler / Receiver · Profile · Services**.
  - Profile = basic details only (name, member code, verification status, rating, wallet balance). No phone, e-mail, ID numbers or ID photos.
  - Services = current fees and plans, "How Adara works", "What can be carried" (English / አማርኛ / Afaan Oromo).
  - Posting, paying and chat need internet. Offline is read only.
- The copy refreshes every few minutes while the member is online, is erased on sign-out and expires after 7 days.
  (The website side of this is **Update 17**. Install it first.)

## This is a NEW app — members must reinstall
It is signed with a new key, so Android will not update the old app over it. Members uninstall the old Adara app, then install this one.
Tell them first: nothing is lost, because everything is stored in their account on the website.

## One-time setup (about 15 minutes)
1. Create a **private** repository on GitHub (private, because the signing key lives in it). Upload everything in this folder
   (drag the whole folder contents, including the hidden `.github` folder).
2. **Actions → Create signing key (one time only) → Run workflow.** Download **Adara-signing-key**, add the 4 secrets listed in
   `SECRETS-TO-ADD.txt` (Settings → Secrets and variables → Actions → New repository secret), then delete the download.
   Keep a safe copy of `adara.keystore` and the password: without them the app can never be updated.
3. (Optional) Notifications while the app is closed: add the secret `GOOGLE_SERVICES_JSON` (Firebase).
4. **Actions → Build Android app → Run workflow.** After ~10 minutes download **Adara-Android → Adara.apk**.
5. Upload `Adara.apk` in Adara's **Admin → Integrations → Android app file**. Members install it from the website's app page.

## When the website moves to adara.et
Settings → Secrets and variables → Actions → **Variables** → new variable `ADARA_SITE_URL` = `https://adara.et`, then run **Build Android app** again.
Until the variable exists, the app uses https://adaraa.com.et.

## Test before giving it to members
Install the APK on one phone, sign in, wait one minute online, then switch on airplane mode and reopen the app:
you should see the five tabs with your own data. Sign out → the saved data disappears.

## If a build fails
Open the failed run, open the red step and copy the red error text.

## For developers
- `capacitor.config.ts` — address (env `ADARA_SITE_URL`), allowed pages (Chapa payment pages stay inside), `errorPath: offline.html`.
- `www/offline.html` — the offline viewer. It is the same file as the website's `public/offline.html`; keep them identical.
  It reads the copy from the app's own storage (`@capacitor/preferences`, key `adara_snapshot`) that the website writes while online.
- `scripts/prepare-android.mjs` — Android permissions, App Links for the site host, notification icons, versioning and signing.
