# DataNet React Basic

A beginner-friendly React example showing the smallest useful DataNet flow:

1. create and connect a `DataNet` client
2. subscribe to one channel
3. publish a JSON message
4. render received messages with React state

For shared drawing, presence, reconnect status, persistence, and a larger app
structure, continue to the [advanced React Live Room](../react).

## Run

```bash
npm install
npm run dev
```

Open the displayed local URL and enter:

- a DataNet API key
- a channel belonging to the same project, such as `project.<pid>.react-basic`

Connect and publish a message. To see realtime delivery clearly, open the app in
a second browser tab using the same channel.

The API key is held only in component state and is not persisted by this demo.

## Optional endpoint overrides

Production endpoints are used by default. To target another DataNet deployment:

```bash
cp .env.example .env
```

Then edit the two endpoint values in `.env` before starting Vite.
