# Aegis APK Build Guide

This guide explains how to build the Aegis APK using the automated build scripts.

## Prerequisites

Before building, ensure you have the following installed:

### Required Software
- **Node.js** (v18+) and **npm** - [Download](https://nodejs.org/)
- **Java JDK 21** - [Download](https://www.oracle.com/java/technologies/downloads/#java21)
- **Android SDK** (API 36) - Install via Android Studio
- **Git** - [Download](https://git-scm.com/)

### Android SDK Setup
1. Install Android Studio from https://developer.android.com/studio
2. Open Android Studio → Tools → SDK Manager
3. Install:
   - Android SDK Platform 36
   - Android SDK Build-Tools 36.x.x
   - Android Emulator (optional, for testing)

### Environment Variables
Make sure `ANDROID_HOME` is set:

**Linux/Mac:**
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
```

**Windows:**
```cmd
set ANDROID_HOME=C:\Users\<YourUsername>\AppData\Local\Android\sdk
set PATH=%PATH%;%ANDROID_HOME%\tools;%ANDROID_HOME%\platform-tools
```

## Quick Start

### Linux/Mac

1. Make the build script executable:
```bash
chmod +x build.sh
```

2. Run the build script:
```bash
./build.sh
```

3. Choose your build type when prompted:
   - **1**: Debug APK (unsigned) - for testing
   - **2**: Release APK (unsigned) - for distribution
   - **3**: Release APK (signed) - requires keystore

### Windows

1. Run the build script:
```cmd
build.bat
```

2. Choose your build type when prompted:
   - **1**: Debug APK (unsigned) - for testing
   - **2**: Release APK (unsigned) - for distribution
   - **3**: Release APK (signed) - requires keystore

## Manual Build Steps

If you prefer to build manually:

```bash
# 1. Install dependencies
npm install

# 2. Build React application
npm run build

# 3. Sync Capacitor
npx cap sync

# 4. Build Android APK
cd android

# Debug APK
./gradlew assembleDebug

# Release APK (unsigned)
./gradlew assembleRelease

# Release APK (signed) - requires signing configuration
./gradlew assembleRelease
```

## Output Locations

- **Debug APK**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **Release APK**: `android/app/build/outputs/apk/release/app-release-unsigned.apk`
- **Signed Release APK**: `android/app/build/outputs/apk/release/app-release.apk`

## Signing APK for Play Store

### Create a Keystore

If you don't have a keystore:

```bash
keytool -genkey -v -keystore keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias aegis-key
```

You'll be prompted for:
- First and Last Name
- Organizational Unit
- Organization
- City/Locality
- State/Province
- Country Code (2 letters)
- Keystore Password
- Key Password

### Sign Release APK

The build script will handle this automatically when you choose option 3.

Or manually with `jarsigner`:

```bash
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 \
  -keystore keystore.jks \
  android/app/build/outputs/apk/release/app-release-unsigned.apk \
  aegis-key
```

## Troubleshooting

### "gradle: command not found"
The Gradle wrapper should be in the `android` directory. Make sure you're running from the project root or `android` folder.

### "SDK location not found"
Create `android/local.properties`:
```properties
sdk.dir=/path/to/android/sdk
```

### "Could not find Android SDK"
Make sure `ANDROID_HOME` environment variable is set correctly.

### Build fails with "Out of memory"
Increase Gradle memory in `android/gradle.properties`:
```properties
org.gradle.jvmargs=-Xmx4096m
```

### Capacitor sync issues
Try:
```bash
npx cap update
npx cap sync
```

## Next Steps

1. **Test the APK**: Install on an Android device or emulator
   ```bash
   adb install android/app/build/outputs/apk/debug/app-debug.apk
   ```

2. **Publish to Play Store**: Use the signed release APK
   - Go to Google Play Console
   - Create a new application
   - Upload the signed APK

3. **Configure app signing**: For future updates, store your keystore safely

## Additional Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Developer Guide](https://developer.android.com/guide)
- [Gradle Documentation](https://gradle.org/)
- [React Documentation](https://react.dev/)

## Support

For issues, check:
1. Prerequisites are installed
2. Environment variables are set
3. Android SDK is up to date
4. Try running `npm install` again
5. Check error messages in the build output
