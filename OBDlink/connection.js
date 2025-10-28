// obd_check.js
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const fs = require('fs');

const PORT = process.env.OBD_PORT || '/dev/rfcomm0';
const BAUD = 115200;

// open with lock disabled and manual open
const port = new SerialPort({ path: PORT, baudRate: BAUD, autoOpen: false, lock: false });

// Split on CR; we’ll also detect the '>' prompt in buffers
const parser = port.pipe(new ReadlineParser({ delimiter: '\r' }));

// DEBUG: log everything coming from adapter
parser.on('data', line => console.log('[IN]', line));

function openPort() {
  return new Promise((resolve, reject) => {
    port.open(err => (err ? reject(err) : resolve()));
  });
}

function send(cmd, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    let buf = '';
    const onData = (line) => {
      buf += line + '\n';
      // ELM prompt means command finished
      if (line.includes('>') || buf.includes('>')) {
        parser.off('data', onData);
        console.log(`> ${cmd}\n${buf}`);
        resolve(buf);
      }
    };
    const to = setTimeout(() => {
      parser.off('data', onData);
      console.warn(`Timeout waiting for response to "${cmd}"`);
      resolve(buf); // resolve partial so we don’t hang
    }, timeoutMs);

    parser.on('data', onData);
    port.write(cmd + '\r', (err) => {
      if (err) {
        clearTimeout(to);
        parser.off('data', onData);
        return reject(err);
      }
    });
  });
}

// helpers to parse PIDs
const hex2int = (h) => parseInt(h, 16);
const parse_010C = (s) => { const m = /41 0C ([0-9A-F]{2}) ([0-9A-F]{2})/i.exec(s); return m ? (((hex2int(m[1]) * 256) + hex2int(m[2])) / 4 | 0) : null; };
const parse_010D = (s) => { const m = /41 0D ([0-9A-F]{2})/i.exec(s); return m ? hex2int(m[1]) : null; };
const parse_0105 = (s) => { const m = /41 05 ([0-9A-F]{2})/i.exec(s); return m ? (hex2int(m[1]) - 40) : null; };

async function initElm() {
  // wake adapter
  port.write('\r\r');
  await new Promise(r => setTimeout(r, 250));

  await send('ATZ', 4000);   // reset
  await send('ATE0');        // echo off
  await send('ATL0');        // no linefeeds
  await send('ATS0');        // no spaces
  await send('ATH0');        // headers off (cleaner)
  await send('ATAT2');       // adaptive timing on
  await send('ATST 96');     // longer timeout (~600ms)
}

async function tryProtocol(p) {
  console.log('Trying protocol:', p === '0' ? 'AUTO' : p);
  await send(`ATSP${p}`);                // select protocol
  // Optional: print detected protocol string for debug
  await send('ATDP');                    // describe current protocol
  const r = await send('0100', 6000);    // supported PIDs (wakes ECU on many cars)
  return /41 00/i.test(r);               // success if we saw a valid response
}

(async () => {
  try {
    console.log('Opening', PORT, 'at', BAUD);
    await openPort();

    // graceful shutdown on Ctrl+C
    process.on('SIGINT', () => {
      try { port.close(); } catch {}
      process.exit(0);
    });

    await initElm();

    // First try auto protocol; if that fails, sweep common ones
    let ok = await tryProtocol('0');
    if (!ok) {
      const order = [
        '6', // ISO15765-4 CAN (11 bit, 500k) – most common
        '7', // ISO15765-4 CAN (29 bit, 500k)
        '1', // SAE J1850 PWM
        '2', // SAE J1850 VPW
        '3', // ISO9141-2
        '4', // ISO14230-4 KWP (5 baud init)
        '5', // ISO14230-4 KWP (fast init)
        '8', // ISO15765-4 CAN (11 bit, 250k)
        '9', // ISO15765-4 CAN (29 bit, 250k)
        'A', // SAE J1939 (250k)
      ];
      for (const p of order) {
        ok = await tryProtocol(p);
        if (ok) break;
      }
    }

    if (!ok) {
      console.error('No ECU response after protocol sweep.');
      console.error('Tips: start the engine; ensure phone BT/apps are OFF; press MX+ button to wake; reseat dongle; check OBD fuse.');
      process.exit(2);
    }

    // Once protocol is locked, query live data with generous timeouts
    const rpm_raw = await send('010C', 5000);
    const spd_raw = await send('010D', 5000);
    const clt_raw = await send('0105', 5000);

    console.log('RPM:', parse_010C(rpm_raw) ?? 'N/A');
    console.log('Speed (km/h):', parse_010D(spd_raw) ?? 'N/A');
    console.log('Coolant (°C):', parse_0105(clt_raw) ?? 'N/A');

    const dtc_raw = await send('03', 6000);
    console.log('DTC Raw:', dtc_raw);

    port.close();
  } catch (e) {
    console.error('Failed:', e.message);
    console.error('Checklist: ignition/engine ON; rfcomm bound (sudo rfcomm); phone BT OFF; MX+ awake (press button).');
    process.exit(1);
  }
})();

/* 

OBD_PORT=/dev/rfcomm1 node obd_check.js


*/