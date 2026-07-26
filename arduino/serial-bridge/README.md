# Arduino USB Serial Bridge

This example connects a classic Arduino without network hardware to DataNet.
The Arduino sends newline-delimited JSON over its USB cable. A small bridge on
your computer reads that serial data and publishes it to the hosted DataNet
service.

```text
Arduino + SerialSensor sketch -> USB serial -> Node.js or Python bridge -> DataNet cloud
```

Use **one** bridge implementation: Node.js or Python. You do not need both.

## What you need

- An Arduino-compatible board and USB data cable
- Arduino IDE
- A DataNet API key and channel from <https://app.datanet.art>
- Either Node.js 20+ or Python 3.11+

The included sketch simulates temperature and humidity, so no sensor or other
electronic components are required for the first test.

## 1. Upload the Arduino sketch

Open [`../SerialSensor/SerialSensor.ino`](../SerialSensor/SerialSensor.ino) in
Arduino IDE, select your board and serial port, and click **Upload**.

Open Serial Monitor at **115200 baud**. Every two seconds you should see JSON
lines similar to:

```json
{"sensor":"temperature","value":22.40,"unit":"C","n":1}
{"sensor":"humidity","value":63.20,"unit":"%","n":1}
```

Close Serial Monitor before starting the bridge. Only one application can
normally use the serial port at a time.

## 2A. Run the Node.js bridge

```bash
cd arduino/serial-bridge/node
cp .env.example .env
npm install
npm run list-ports
```

Edit `.env` and set:

- `DATANET_API_KEY` to your project API key
- `DATANET_CHANNEL` to the channel you want to publish to
- `SERIAL_PORT` to the listed Arduino port, or leave it blank for auto-detection

Then run:

```bash
npm start
```

## 2B. Run the Python bridge

```bash
cd arduino/serial-bridge/python
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
python -m serial.tools.list_ports
```

On Windows PowerShell, activate the environment with:

```powershell
.venv\Scripts\Activate.ps1
```

Edit `.env` with your DataNet API key, channel, and optional serial port. Then
run:

```bash
python bridge.py
```

## 3. Confirm the messages

The bridge prints every message it hands to the connected SDK. Open a DataNet
subscriber on the same channel—such as the browser basic-subscribe example—to
confirm the values were accepted and arrived through the cloud.

By default, both readings publish to `DATANET_CHANNEL`. Set
`ROUTE_BY_SENSOR=1` to publish to two suffixes instead:

```text
<DATANET_CHANNEL>.temperature
<DATANET_CHANNEL>.humidity
```

## Common issues

- **Serial port busy:** close Arduino Serial Monitor and any other serial tool.
- **No port detected:** set `SERIAL_PORT` explicitly using the port-list command.
- **macOS:** ports normally look like `/dev/cu.usbmodem...` or
  `/dev/cu.usbserial...`.
- **Linux permission denied:** add your user to the serial-port group (commonly
  `dialout`), then sign out and back in.
- **Garbled serial text:** make sure both the sketch and bridge use 115200 baud.
- **No DataNet messages:** verify the API key and channel belong to the same
  project and that the key has publish access.

Stop either bridge with **Ctrl-C**.
