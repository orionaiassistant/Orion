/*
  Arc Deck — ESP32-S3 I/O controller (Phase 1)

  Role: the only device the host computer sees. Native USB on the S3 enumerates
  as a keyboard + mouse, so the deck works on any Mac/PC with no driver.

    Pi 5 (kiosk + bridge.py) --UART 921600, JSON lines--> ESP32-S3 --USB HID--> host
                                                          |-- I2C --> TCA9548A --> 4x DRV2605L --> LRAs
                                                          |-- ADC <-- NTC thermistors (2 coils, 2 surfaces, ambient)
                                                          |-- GPIO --> load switches on the two Qi2 transmitters (pod L 25 W, pod R 15 W)
                                                          '-- GPIO <-- hall sensor (magnet in keyboard foot)

  Board: ESP32-S3-DevKitC-1. Arduino core esp32 >= 3.0.
  Tools menu: USB Mode = "USB-OTG (TinyUSB)", USB CDC On Boot = Disabled.
  Libraries: ArduinoJson (v7), Adafruit DRV2605.

  Safety: the hard thermal cutoff below runs here, independent of the Pi.
  If the Pi hangs, the Qi2 coil still shuts off at HARD_CUTOFF_C.
*/
#include <USB.h>
#include <USBHIDKeyboard.h>
#include <USBHIDMouse.h>
#include <USBHIDConsumerControl.h>
#include <Wire.h>
#include <Adafruit_DRV2605.h>
#include <ArduinoJson.h>

// ---------- pins (DevKitC-1) ----------
constexpr int PIN_UART_RX = 18;   // from Pi TX (GPIO14)
constexpr int PIN_UART_TX = 17;   // to Pi RX (GPIO15)
constexpr int PIN_SDA = 8, PIN_SCL = 9;
// ADC1 pins only (GPIO1-10 on the S3; ADC2 is unreliable with radios)
constexpr int PIN_NTC_AMB = 1;
constexpr int PIN_HALL = 11;      // DRV5032 outputs wired-OR, LOW = magnet present

struct PodPins { const char *name; int ntcCoil, ntcSurf, en; };
constexpr PodPins POD_PINS[2] = {
  {"L", 4, 5, 12},                // 25 W pod
  {"R", 6, 7, 13},                // 15 W pod
};

// ---------- thermal ----------
constexpr float HARD_CUTOFF_C = 50.0;  // firmware-only limit, above the Pi's 47 C pause
constexpr float HARD_RESUME_C = 40.0;
// 10k NTC, B=3950, as the low side of a divider with a 10k resistor to 3.3 V.
constexpr float R_FIXED = 10000, R0 = 10000, T0 = 298.15, BETA = 3950, VCC_MV = 3300;

constexpr uint8_t MUX_ADDR = 0x70;     // TCA9548A; every DRV2605L is fixed at 0x5A, so each sits on its own channel
constexpr int N_LRA = 4;

USBHIDKeyboard Keyboard;
USBHIDMouse Mouse;
USBHIDConsumerControl Consumer;
Adafruit_DRV2605 drv;
bool drvOk[N_LRA] = {false};

struct PodState { bool piWants = true; bool tripped = false; };  // piWants: from bridge "q"; tripped: latched here
PodState pod[2];
bool lastHall = false;

void muxSelect(uint8_t ch) {
  Wire.beginTransmission(MUX_ADDR);
  Wire.write(1 << ch);
  Wire.endTransmission();
}

float readNtcC(int pin) {
  uint32_t mv = 0;
  for (int i = 0; i < 8; i++) mv += analogReadMilliVolts(pin);
  mv /= 8;
  if (mv < 5 || mv > VCC_MV - 5) return NAN;   // open or shorted sensor
  float r = R_FIXED * mv / (VCC_MV - mv);
  return 1.0f / (1.0f / T0 + logf(r / R0) / BETA) - 273.15f;
}

void applyQi() {
  for (int i = 0; i < 2; i++) digitalWrite(POD_PINS[i].en, (pod[i].piWants && !pod[i].tripped) ? HIGH : LOW);
}
int podIndex(const char *n) { return (n && n[0] == 'R') ? 1 : 0; }

void releaseAll() {
  Keyboard.releaseAll();
  Mouse.release(MOUSE_LEFT); Mouse.release(MOUSE_RIGHT); Mouse.release(MOUSE_MIDDLE);
  Consumer.release();
}

void playHaptic(int zone, int effect) {
  if (zone < 0 || zone >= N_LRA || !drvOk[zone]) return;
  muxSelect(zone);
  drv.setWaveform(0, effect);
  drv.setWaveform(1, 0);
  drv.go();
}

void handle(JsonDocument &m) {
  const char *t = m["t"] | "";
  switch (t[0]) {
    case 'k': {                                   // {"t":"k","h":4,"d":1}  HID usage id, down/up
      uint8_t h = m["h"];
      if (m["d"].as<int>()) Keyboard.pressRaw(h); else Keyboard.releaseRaw(h);
      break;
    }
    case 'm':                                     // {"t":"m","dx":3,"dy":-2}
      Mouse.move(m["dx"].as<int>(), m["dy"].as<int>());
      break;
    case 'b': {                                   // {"t":"b","b":1,"d":1}  1 left, 2 right, 3 middle
      int b = m["b"]; uint8_t btn = b == 2 ? MOUSE_RIGHT : b == 3 ? MOUSE_MIDDLE : MOUSE_LEFT;
      if (m["d"].as<int>()) Mouse.press(btn); else Mouse.release(btn);
      break;
    }
    case 'w':                                     // {"t":"w","v":-1}
      Mouse.move(0, 0, m["v"].as<int>());
      break;
    case 'h':                                     // {"t":"h","z":2,"e":1}
      playHaptic(m["z"], m["e"]);
      break;
    case 'c':                                     // {"t":"cc","u":205}  consumer usage: play/pause, volume...
      Consumer.press(m["u"].as<uint16_t>());
      Consumer.release();
      break;
    case 'q':                                     // {"t":"q","pod":"L","on":1}
      pod[podIndex(m["pod"])].piWants = m["on"].as<int>();
      applyQi();
      break;
    case 'r':                                     // {"t":"rel"}
      releaseAll();
      break;
  }
}

void setup() {
  Serial1.begin(921600, SERIAL_8N1, PIN_UART_RX, PIN_UART_TX);
  Serial1.setRxBufferSize(4096);

  for (auto &p : POD_PINS) { pinMode(p.en, OUTPUT); digitalWrite(p.en, LOW); }   // off until the first reading
  pinMode(PIN_HALL, INPUT_PULLUP);
  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);

  Wire.begin(PIN_SDA, PIN_SCL, 400000);
  for (int z = 0; z < N_LRA; z++) {
    muxSelect(z);
    if (drv.begin()) {
      drv.useLRA();
      drv.selectLibrary(6);                 // library 6 = LRA effects
      drv.setMode(DRV2605_MODE_INTTRIG);
      drvOk[z] = true;
    }
  }

  Keyboard.begin();
  Mouse.begin();
  Consumer.begin();
  USB.productName("Arc Deck");
  USB.manufacturerName("Arc");
  USB.begin();
}

String line;

void loop() {
  // 1) Commands from the Pi
  while (Serial1.available()) {
    char c = Serial1.read();
    if (c == '\n') {
      JsonDocument m;
      if (!deserializeJson(m, line)) handle(m);
      line = "";
    } else if (line.length() < 256) {
      line += c;
    }
  }

  // 2) Thermal: read, enforce hard cutoff, report every 500 ms
  static uint32_t lastTh = 0;
  if (millis() - lastTh >= 500) {
    lastTh = millis();
    JsonDocument r;
    r["t"] = "th";
    float amb = readNtcC(PIN_NTC_AMB);
    if (!isnan(amb)) r["amb"] = amb;
    for (int i = 0; i < 2; i++) {
      float coil = readNtcC(POD_PINS[i].ntcCoil), surf = readNtcC(POD_PINS[i].ntcSurf);
      // A missing coil sensor counts as hot: never charge blind.
      if (isnan(coil) || coil >= HARD_CUTOFF_C) pod[i].tripped = true;
      else if (pod[i].tripped && coil <= HARD_RESUME_C) pod[i].tripped = false;
      JsonObject o = r["pods"][POD_PINS[i].name].to<JsonObject>();
      o["coil"] = isnan(coil) ? 99.0 : coil;
      if (!isnan(surf)) o["surf"] = surf;
      o["trip"] = pod[i].tripped ? 1 : 0;
    }
    applyQi();
    serializeJson(r, Serial1); Serial1.write('\n');
  }

  // 3) Static object: hall sensor under the glass sees the magnet in the keyboard's foot
  static uint32_t since = 0;
  bool hall = digitalRead(PIN_HALL) == LOW;
  if (hall == lastHall) {
    since = 0;                              // bounce ended without a change
  } else {
    if (!since) since = millis();
    if (millis() - since > 150) {           // debounce
      lastHall = hall; since = 0;
      if (hall) releaseAll();               // the object may have pressed keys on its way down
      JsonDocument o; o["t"] = "obj"; o["on"] = hall ? 1 : 0;
      serializeJson(o, Serial1); Serial1.write('\n');
    }
  }
}
