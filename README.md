# LEGO Set Tracker

A simple mobile app to keep a wishlist of LEGO sets: name, number, theme,
price, piece count, picture, stores, retirement date and notes.

Built with Expo SDK 58, Expo Router, React Native 0.88 and TypeScript.
Runs in **Expo Go**.

## Run it on a Mac

You need:

- **Node.js 20+** and npm (`node --version`)
- **Expo Go** on your phone (App Store / Play Store), on the same Wi-Fi as the Mac

Then:

```bash
npm install
cp .env.example .env.local   # add your free Brickset key for set lookup
npx expo start
```

Scan the QR code with the iPhone camera (or the Expo Go app on Android).
If the phone cannot reach the Mac (work VPN, guest Wi-Fi), use
`npx expo start --tunnel`.

Optional, to run on the Mac itself:

- **iOS Simulator:** install Xcode from the App Store, run
  `sudo xcode-select -s /Applications/Xcode.app`, open Xcode once, then press `i`
  in the Expo terminal.
- **Android emulator:** install Android Studio with an emulator, then press `a`.
- **Web:** press `w` (quick look only; the date picker is native-only).

## Checks

```bash
npx tsc --noEmit   # type check
npm run lint       # lint
npx expo-doctor    # Expo version / config check
```

## Project docs

- `CONTEXT.md` — current state of the app
- `.kiro/steering/project-standards.md` — coding rules
- Tasks: [GitHub Issues](https://github.com/tmannion/lego-set-tracker/issues)
