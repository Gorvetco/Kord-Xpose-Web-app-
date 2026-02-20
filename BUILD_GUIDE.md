
# Kord Xpose Android Build Guide

This guide explains how to turn this web project into a signed, installable Android APK for Android 16.

## 1. Prerequisites
- **Node.js**: [https://nodejs.org/](https://nodejs.org/)
- **Android Studio**: [https://developer.android.com/studio](https://developer.android.com/studio)

## 2. Project Setup
1. Unzip this project into a folder named `KordXpose`.
2. Open your terminal/command prompt in that folder.
3. Run: `npm install`

## 3. Native Integration
1. Initialize the Android platform:
   ```bash
   npx cap add android
   ```
2. Sync the code to the Android project:
   ```bash
   npx cap sync android
   ```
3. Open the project in Android Studio:
   ```bash
   npx cap open android
   ```

## 4. Building the Signed APK
1. In **Android Studio**, wait for Gradle to finish syncing.
2. Go to **Build > Generate Signed Bundle / APK...**
3. Select **APK** and click **Next**.
4. **Key Store**: Click "Create new" if you don't have one. Save the `.jks` file and remember the password.
5. Set Alias to `kordxpose`.
6. Click **Next**, select **Release** build variant.
7. Ensure **V1** and **V2** signatures are checked.
8. Click **Finish**.

## 5. Installation
1. Once built, click the "Locate" link in the Android Studio notification.
2. Copy `app-release.apk` to your Android device.
3. Open the file on your device to install.

---
*Note: Ensure you have your Google Gemini API Key available as an environment variable or injected during the build process if needed.*
