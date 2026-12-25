const express = require('express');
const fs = require('fs');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, delay, makeCacheableSignalKeyStore } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>اتصال ربات واتساپ</title>
      <style>
        body { font-family: Tahoma, sans-serif; background: #0f172a; color: white; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
        .box { background: #1e293b; padding: 25px; border-radius: 12px; width: 90%; max-width: 380px; text-align: center; box-shadow: 0 4px 15px rgba(0,0,0,0.4); }
        input { width: 90%; padding: 12px; margin: 15px 0; border-radius: 8px; border: none; font-size: 16px; text-align: center; direction: ltr; }
        button { width: 96%; padding: 12px; background: #22c55e; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: bold; cursor: pointer; }
        #result { margin-top: 20px; font-size: 22px; font-weight: bold; color: #38bdf8; letter-spacing: 3px; }
      </style>
    </head>
    <body>
      <div class="box">
        <h2>اتصال به ربات واتساپ</h2>
        <p>شماره واتساپ را با کد کشور بدون + وارد کنید<br>(مثال افغانستان: 93791234567)</p>
        <input type="text" id="phone" placeholder="9379xxxxxxx">
        <button onclick="getCode()">دریافت کد اتصال</button>
        <div id="result"></div>
      </div>
      <script>
        async function getCode() {
          const num = document.getElementById('phone').value.trim();
          const resDiv = document.getElementById('result');
          if (!num) return alert('لطفاً شماره را وارد کنید');
          resDiv.innerText = 'در حال دریافت کد...';
          try {
            const req = await fetch('/pair?number=' + num);
            const data = await req.json();
            resDiv.innerText = data.code || data.error;
          } catch (e) {
            resDiv.innerText = 'خطا در ارتباط با سرور';
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.get('/pair', async (req, res) => {
  let num = (req.query.number || '').replace(/[^0-9]/g, '');
  if (!num) return res.json({ error: 'شماره نامعتبر است' });

  const sessionDir = './session_' + Date.now();
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  try {
    const sock = makeWASocket({
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }))
      },
      printQRInTerminal: false,
      logger: pino({ level: 'fatal' }),
      browser: ['Ubuntu', 'Chrome', '20.0.04']
    });

    if (!sock.authState.creds.registered) {
      await delay(1500);
      const code = await sock.requestPairingCode(num);
      res.json({ code: code });
    }

    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', async (s) => {
      const { connection } = s;
      if (connection === 'open') {
        await delay(2000);
        const credsData = fs.readFileSync(sessionDir + '/creds.json');
        const sessionID = Buffer.from(credsData).toString('base64');
        await sock.sendMessage(sock.user.id, { text: '*اتصال موفقیت‌آمیز بود!*\n\nکد Session ID شما:\n```' + sessionID + '```' });
        await delay(1000);
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }
    });
  } catch (err) {
    fs.rmSync(sessionDir, { recursive: true, force: true });
    res.json({ error: 'خطا در ساخت کد، دوباره تلاش کنید' });
  }
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
