# Spec — DataNet React / Next.js / React Native Examples

**Status:** Implemented and verified locally (SDK/package publishing remains a separate release step)
**Scope:** Three self-contained example apps in `datanet-examples`, all running the same
"DataNet Live Room" demo, plus a small `getPresence()` addition to the JS and Python SDKs.

---

## 1. Goal

Demonstrate `@datanet/core` across the React family with one shared collaborative demo.
All three targets use the **same** `@datanet/core` — React DOM is browser JS, and React Native
ships `WebSocket` + `fetch` as globals. There is **no** React-specific or RN-specific SDK.
The only per-target differences are UI primitives (DOM vs RN views) and local storage.

The demo loosely follows the connection pattern from the internal **DataAsMaterialApp** tool,
but is built on the published SDK instead of a hand-rolled WebSocket client.

---

## 2. The shared demo — "DataNet Live Room"

A single room keyed by the **Channel** field. Everyone on the same channel shares four panels:

| Panel | Publishes | Renders |
|---|---|---|
| **Connect screen** (first run) | — | Display Name · Channel · API Key inputs; persisted locally; Connect button + status |
| **Draw tool** | pointer/touch strokes as point batches; a shared `clear` event | remote strokes drawn live in each participant's own color; clear resets every participant's canvas |
| **Pulse button** | a `button` event on press | others' presses flash/ripple + a running count |
| **Console** | — | live raw feed of every channel message, timestamped (mirrors the internal tool's stream view) |
| **Active devices** | `hello` / `ping` / `bye` | live roster of everyone in the room — color swatch + name/device, "you" tag on self, live count + authoritative server occupancy |

Each participant gets a **stable color** derived from a hash of their `deviceId`.

---

## 3. Connection model (maps to DataAsMaterialApp)

The internal tool hand-rolls what core already does. Mapping:

| DataAsMaterialApp | Example (on `@datanet/core`) |
|---|---|
| `DatanetConfig.ts` (static config) | `lib/datanet.ts` — `createClient({apiKey, channel, deviceId, clientId, deviceName})` |
| `DatanetStream.ts` — `fetchToken` → `new WebSocket(WS_URL, ['bearer', jwt])` → `{op:'pub', ch, d}` | **handled internally by `DataNet`** — `client.connect()` / `client.publish()` |
| status machine `idle→authenticating→connecting→open→closed→error` | core's `connect`/`disconnect`/`error` events → a `useDataNet()` hook exposing `status` |
| offline queue (MAX_QUEUE) + reconnect timer | core handles reconnect with exponential backoff; the examples disable publishing while the socket is unavailable |
| `DatanetUserConfig.ts` (RNFS persistence + listeners) | `lib/storage.ts` — localStorage (web) / AsyncStorage (RN) |

### 3a. Connection status (visual + text)

`useDataNet()` derives `status` from core's `connect` / `disconnect` / `error` events plus whether
*we* initiated the close (core handles reconnect+backoff internally but only emits
connect/disconnect/error — so "reconnecting" is an unexpected disconnect while we still want to be
connected). Rendered as a `StatusBadge` at the top of the Room on all three platforms.

| Status | Dot | Text | Color |
|---|---|---|---|
| `idle` | ○ hollow | "Not connected" | muted `#9ea1ae` |
| `connecting` | ◐ pulsing | "Connecting…" | amber `#e0a33e` |
| `connected` | ● solid | "Connected · {channel}" | accent `#3ecf8e` |
| `reconnecting` | ◐ pulsing | "Reconnecting…" | amber `#e0a33e` |
| `disconnected` | ○ hollow | "Disconnected" | muted |
| `error` | ● solid | "Error — {message}" | red `#e0555e` |

`connecting` folds the token fetch and socket open into one user-visible phase.

### 3b. Presence / active devices

**Derived roster (self-contained, works over the channel we already subscribe to):**

Roster mechanics in `useDataNet`:
- On `hello` / `ping` → add/refresh member (keyed by `meta.from` deviceId), stamp `lastSeen`
- On `bye` → remove immediately
- Sweep every few seconds → drop members not seen in **~25s** (covers ungraceful disconnects)
- New joiner sends `hello`; existing members reply `hello` so the newcomer sees everyone (self-healing)

**Authoritative occupancy** via the new `client.getPresence(channel)` SDK helper (see §7), polled
~every 10s. The panel shows both: the derived roster (names/colors, instant) and the server
occupancy count (authoritative).

The `presence` JWT scope is granted by default on seeded dev keys (`presence: true` in the gateway),
so no provisioning change is needed — but any key used with `getPresence()` must have that scope.

---

## 4. Message protocol

Reuses the internal tool's envelope shape so the console reads identically.

```ts
type RoomMessage =
  | { type: 'draw';   strokeId: string; color: string; points: [number, number][]; done?: boolean }
  | { type: 'clear' }
  | { type: 'button'; color: string }
  | { type: 'hello';  name: string; color: string; deviceId: string }   // on connect
  | { type: 'ping';   deviceId: string }                                 // ~every 10s
  | { type: 'bye';    deviceId: string };                                // on disconnect
```

Published via `client.publish(channel, msg)`; `meta.from` (deviceId) distinguishes self vs others.
Draw is throttled (batch points ~60ms, final batch `done:true`). Clear discards committed and
in-progress strokes on every participant. All JSON — binary/DMX stays in the
existing dedicated `browser/binary-dmx` + `node/binary-dmx` examples.

---

## 5. Folder / file structure

All three go in `datanet-examples/`, alongside the existing `browser/`, `node/`, `p5/`.

```
datanet-examples/
├── react/                      # Vite + React + TypeScript
│   ├── package.json            # deps: @datanet/core, react, vite
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   ├── .env.example            # optional VITE_API_URL / VITE_WS_URL overrides
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── theme.css           # datanet.art tokens (see §6)
│       ├── lib/
│       │   ├── datanet.ts      # createClient() around @datanet/core
│       │   ├── useDataNet.ts   # context provider + hook (status, publish, subscribe, roster)
│       │   ├── storage.ts      # localStorage load/save {displayName, channel, apiKey}
│       │   ├── colors.ts       # deviceId → color
│       │   └── protocol.ts     # RoomMessage types  (shared verbatim across all 3)
│       └── components/
│           ├── ConnectForm.tsx # Display Name · Channel · API Key
│           ├── Room.tsx        # 4-panel layout after connect
│           ├── DrawCanvas.tsx  # SVG/Canvas draw, pointer events
│           ├── PulseButton.tsx
│           ├── Console.tsx
│           ├── ActiveDevices.tsx
│           ├── StatusBadge.tsx
│           └── Footer.tsx      # ecosystem links (see §6)
│
├── nextjs/                     # Next.js 14 App Router + TypeScript
│   ├── package.json
│   ├── next.config.mjs
│   ├── tsconfig.json
│   ├── .env.example
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # 'use client' — hosts the Room
│   │   └── globals.css         # datanet.art tokens
│   ├── lib/                    # same 5 files as react/src/lib
│   └── components/             # same components (DOM)
│                               # demonstrates 'use client' + dynamic import to avoid SSR window access
│
└── react-native/              # Bare React Native CLI + TypeScript (no Expo)
    ├── SPEC.md                 # this document
    ├── README.md               # install + run steps (Node, Xcode+CocoaPods, Android Studio, pod install)
    ├── package.json            # deps: @datanet/core, react-native-svg,
    │                           #       react-native-gesture-handler,
    │                           #       @react-native-async-storage/async-storage
    ├── tsconfig.json
    ├── app.json
    ├── index.js
    ├── metro.config.js
    ├── babel.config.js
    ├── ios/                    # generated by RN CLI (Podfile, etc.)
    ├── android/                # generated by RN CLI
    └── src/
        ├── App.tsx
        ├── theme.ts            # tokens as a JS object
        ├── lib/
        │   ├── datanet.ts      # identical logic to web
        │   ├── useDataNet.ts
        │   ├── storage.ts      # AsyncStorage
        │   ├── colors.ts       # identical to web
        │   └── protocol.ts     # identical to web
        ├── screens/
        │   ├── ConnectScreen.tsx
        │   └── RoomScreen.tsx
        └── components/
            ├── DrawCanvas.tsx  # react-native-svg <Polyline> + gesture-handler
            ├── PulseButton.tsx
            ├── Console.tsx
            ├── ActiveDevices.tsx
            ├── StatusBadge.tsx
            └── Footer.tsx      # Linking.openURL to ecosystem links
```

`lib/protocol.ts`, `lib/colors.ts`, and the `useDataNet`/`datanet.ts` logic are near-identical
across the three — only UI files and `storage.ts` diverge. They are copy-duplicated (each example
directory is self-contained for clean copy-paste learning), not a shared package.

Also: update `datanet-examples/README.md` with three new rows and quick-start blocks.

---

## 6. Visual design — match datanet.art

Tokens pulled from the live web app (`apps/web/app/globals.css`):

| Token | Value |
|---|---|
| bg | `#0c0d10` |
| panel | `#13141d` |
| panel-2 | `#1a1b26` |
| text | `#eeecea` |
| muted | `#9ea1ae` |
| **accent** | `#3ecf8e` (green) |
| border | `rgba(255,255,255,0.07)` |
| glow | `rgba(62,207,142,0.18)` |
| Heading font | Space Grotesk |
| Body font | IBM Plex Sans |

RN bundles the two font `.ttf`s and links them (Google Fonts CSS import isn't available in RN);
system fallback otherwise.

> Note: the existing `browser/` and `p5/` examples use a blue-purple palette (`#6060cc`) that does
> not match datanet.art's green. These new examples use the real tokens above; reconciling the older
> examples is a separate, out-of-scope task.

### Ecosystem links (Footer, all three)

- Studio — https://www.jordanshaw.com/
- datanet.art — https://datanet.art/
- DataNet org — https://github.com/datanet-art
- Examples — https://github.com/datanet-art/datanet-examples
- SDK — https://github.com/datanet-art/datanet-js + npm `@datanet/core`

---

## 7. SDK addition — `getPresence()`

The examples' authoritative occupancy needs a helper the SDKs don't yet have. Add it across
**JS, Python, and Arduino/ESP** — all reuse each SDK's existing token/JWT + HTTP path to call
`GET /presence?channel=&projectId=` (JWT already carries the `presence` scope) and return the count
(+ members where practical).

```ts
// JS — @datanet/core
client.getPresence(channel: string): Promise<{ occupancy: number; members: string[] }>
```
```py
# Python — datanet-sdk
client.get_presence(channel: str) -> dict   # { "occupancy": int, "members": list[str] }
```
```cpp
// Arduino/ESP — DataNet
int  DataNet::getPresence(const char* channel);   // returns occupancy count, or -1 on error
```

JS/Python include the full `{ occupancy, members }` shape (typed return + README/docs entry +
changeset (JS) / version bump (Python)).

### Arduino/ESP — creative rationale & constraints

Presence is **not** just a dashboard concern for this platform. In an installation, an ESP32 fixture
reacting to occupancy is a first-class creative input: brightness scaling with how many people are
connected, patterns shifting when someone joins/leaves, a remote controller driving IRL lighting for
people physically present. So it belongs on-device.

Design constraints keep it lean:
- **Occupancy-count first.** Returns just the `int` count — the cheap, primary path. A full member
  roster (`String[]`) is heap-heavy and unbounded on a microcontroller, so it is **not** returned by
  default; a members variant is deferred until a concrete need appears.
- **Reuses existing infrastructure.** The lib already has `HTTPClient` / `WiFiClientSecure`, already
  fetches a JWT via `POST /auth/token`, and bundles ArduinoJson — `getPresence()` adds one HTTPS GET
  + a small parse, not a new subsystem.
- **Deliberate, occasional call — never a frame-loop poll.** It is a blocking HTTPS round-trip.
  Docs/examples must show it called on an event or throttled (e.g. at most every few seconds), not in
  `loop()` every tick. This is the key difference from `publish()`/`subscribe()`, which are cheap and
  frequent.

---

## 8. Locked decisions

- **Targets:** `react/` (Vite), `nextjs/` (App Router), `react-native/` (bare RN CLI) — all in `datanet-examples/`.
- **RN:** bare React Native CLI, no Expo. Config persisted via AsyncStorage. README includes full install/run steps.
- **Presence:** derived roster (hello/ping/bye, ~25s stale-sweep) **plus** `getPresence()` in JS + Python + Arduino/ESP SDKs (Arduino = occupancy count only, called selectively).
- **Status:** `StatusBadge` — idle / connecting / connected / reconnecting / disconnected / error.
- **Visual:** datanet.art tokens; Space Grotesk + IBM Plex Sans.

---

## 9. Out of scope (v1)

- Binary/DMX in these apps (covered by `browser/binary-dmx` + `node/binary-dmx`)
- A published `datanet-react` hooks package (the hook ships as example code; promote later if demand appears)
- Auth/signup flows — API key is pasted, same as the internal tool
- A members-list variant of `getPresence()` on Arduino/ESP (count-only for now; members deferred)
- Reconciling the older browser/p5 examples to the green palette

---

## 10. Build order

1. **`@datanet/core` → `getPresence()`** (datanet-js PR + release) — required by the example apps
2. **`react/`** (Vite) — reference implementation: shared `lib/` + components
3. **`nextjs/`** — port with `'use client'` / SSR-guard specifics
4. **`react-native/`** — bare RN project + native primitives (svg, gesture-handler, async-storage) + README
5. **README** rows + per-example quick-starts; smoke-test each connects / publishes / shows presence

**SDK parity (separate track, not blocking the example apps):**
6. **`datanet-sdk` (Python) → `get_presence()`** — full `{ occupancy, members }` (datanet-python PR + release)
7. **`DataNet` (Arduino/ESP) → `getPresence()`** — occupancy count only + a presence-reactive lighting
   example sketch (datanet-arduino PR + release)
