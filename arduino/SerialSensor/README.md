# Arduino Serial Sensor

`SerialSensor.ino` is the board-side half of the Arduino USB serial bridge. It
runs on boards such as Uno, Mega, Nano, Leonardo, and other compatible boards;
it does not use Wi-Fi or connect to DataNet directly.

The sketch emits simulated temperature and humidity readings as one JSON object
per line at 115200 baud. A Node.js or Python process on the USB-connected
computer forwards those lines to DataNet.

For installation, upload, bridge setup, and testing instructions, see the
[`serial-bridge` README](../serial-bridge/README.md).
