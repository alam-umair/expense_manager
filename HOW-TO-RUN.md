# Run Pocket Expense Manager

## Requirements

- Node.js 22.13 or later
- npm
- Expo Go on a physical device, or an Android emulator

## Install and start

Open PowerShell in the project directory:

```powershell
cd C:\Users\umair\OneDrive\Desktop\workspace\calculator-app
npm install
npm start
```

When Expo starts, scan its QR code inside Expo Go. You can also press `a` to
open a running Android emulator. To run on iOS, use `npm run ios` on macOS
with an iOS simulator installed.

If the phone cannot load the project, stop the server with `Ctrl+C`, then run:

```powershell
npx expo start --tunnel --clear
```

Scan the newly generated QR code.

## Other commands

```powershell
npm run android
npm run ios
npm run web
```
