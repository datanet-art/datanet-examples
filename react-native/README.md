# DataNet Live Room — React Native

A bare React Native example of a shared DataNet room. Participants on the same
channel can draw together, clear the shared canvas, send pulses, inspect the raw message stream, and see
both a live device roster and authoritative server occupancy.

This project uses React Native CLI rather than Expo. It shares the same message
protocol and `@datanet/core` client as the Vite and Next.js examples.

## Prerequisites

- A supported Node.js release (see `engines` in `package.json`)
- A DataNet API key with presence access
- iOS: macOS, Xcode, Xcode Command Line Tools, and CocoaPods
- Android: Android Studio, an Android SDK/emulator, and the JDK version required
  by the installed React Native toolchain

Follow React Native's official
[environment setup guide](https://reactnative.dev/docs/set-up-your-environment)
for the native platform prerequisites.

## Install

```bash
npm install
```

Install iOS pods after the JavaScript dependencies:

```bash
cd ios
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 pod install
cd ..
```

The locale variables avoid a common CocoaPods UTF-8 error and are harmless when
your shell is already configured for UTF-8.

## Run

Start Metro in one terminal:

```bash
npm start
```

Then launch a platform from another terminal:

```bash
npm run ios
# or
npm run android
```

You can also open `ios/DataNetLiveRoom.xcworkspace` in Xcode or the `android`
directory in Android Studio.

## Connect to a room

The first screen asks for:

- **Display Name** — the human-readable name shown in the active-device roster
- **Channel** — use a canonical project channel such as
  `project.<pid>.live-room`
- **API Key** — a DataNet key for the same project, with presence access

The configuration and a stable generated device ID are stored with
AsyncStorage. Selecting **Leave** clears the saved room configuration so the
connect screen appears again. AsyncStorage is application storage, not an
encrypted secrets vault; use an appropriate secure-storage strategy before
adapting this example for production credentials.

Everyone using the same channel sees the same drawing strokes, canvas clears,
and pulses. The
active-device panel combines a fast `hello`/`ping`/`bye` roster with
`getPresence()` polling every ten seconds. The server endpoint defaults live in
`src/lib/datanet.ts`; set the exported overrides there when working against a
local or self-hosted DataNet gateway.

## Bundled fonts

Space Grotesk and IBM Plex Sans are included under `assets/fonts` and linked to
both native projects by `react-native.config.js`. After adding or replacing
fonts, rerun:

```bash
npx react-native-asset
cd ios && LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 pod install && cd ..
```

## Verification commands

```bash
npx tsc --noEmit
npm run lint
npm test -- --runInBand --no-watchman
```

The `--no-watchman` flag is useful in restricted CI or sandbox environments; it
is optional on a normal development machine.
