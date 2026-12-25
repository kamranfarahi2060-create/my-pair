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
      <title>ربات شات فراهی جانان | SHOT FARAHI JANAN BOT</title>
      <style>
        body { font-family: Tahoma, sans-serif; background: #0b1120; color: white; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; padding: 15px; box-sizing: border-box; }
        .box { background: #1e293b; padding: 26px 20px; border-radius: 16px; width: 100%; max-width: 390px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 1px solid #334155; }
        h2 { margin-top: 0; margin-bottom: 5px; color: #f8fafc; font-size: 20px; }
        .sub-title { color: #eab308; font-weight: bold; font-size: 14px; letter-spacing: 1px; margin-bottom: 15px; direction: ltr; }
        p { color: #cbd5e1; font-size: 14px; line-height: 1.6; }
        input { width: 90%; padding: 13px; margin: 15px 0; border-radius: 10px; border: 2px solid #eab308; background: #0f172a; color: #f8fafc; font-size: 17px; text-align: center; direction: ltr; outline: none; }
        .btn-main { width: 97%; padding: 13px; background: #16a34a; color: white; border: none; border-radius: 10px; font-size: 16px; font-weight: bold; cursor: pointer; transition: 0.2s; }
        .btn-main:active { transform: scale(0.98); }
        #result { margin-top: 20px; font-size: 24px; font-weight: bold; color: #38bdf8; letter-spacing: 4px; direction: ltr; }
        #copyBtn { display: none; margin: 12px auto 0; padding: 9px 20px; background: #0284c7; color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: bold; cursor: pointer; }
        .footer { margin-top: 25px; padding-top: 15px; border-top: 1px solid #334155; font-size: 14px; color: #94a3b8; line-height: 1.8; }
        .name-fa { color: #38bdf8; font-weight: bold; font-size: 15px; }
        .name-en { color: #eab308; font-weight: bold; font-size: 15px; letter-spacing: 1px; margin-top: 3px; }
        .bio { color: #f43f5e; font-size: 13px; margin-top: 10px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="box">
        <h2>ربات شات فراهی جانان</h2>
        <div class="sub-title">SHOT FARAHI JANAN BOT</div>
        <p>شماره واتساپ را با کد کشور بدون + وارد کنید<br>(مثال افغانستان: 93700839794)</p>
        <input type="text" id="phone" value="93700839794" placeholder="93700839794">
        <button class="btn-main" onclick="getCode()">دریافت کد اتصال</button>
        <div id="result"></div>
        <button id="copyBtn" onclick="copyCode()">📋 کپی کردن کد</button>
        <div class="footer">
          ساخته شده توسط:<br>
          <div class="name-fa">شـاٺ فـࢪاهـے جـانـان ❤️</div>
          <div class="name-en">ᏚᎻᎾᎢ ᎰᎪᎡᎪᎻᏆ</div>
          <div class="bio">ࢪسًٍَِـیًٍَِـڊًٍَِنًٍَِ بًٍَِـهًٍَِ مًٍَِـاًٍَِڪًٍَِـاًٍَِڔًٍَِ هًٍَِـڔًٍَِ ڪًٍَِـصًٍَِ مًٍَِـاًٍَِڊًٍَِڔًٍَِ نًٍَِـیًٍَِـسًٍَِـتًٍَِءءء💃🏿💔</div>
        </div>
      </div>
      <script>
        let currentCode = '';
        async function getCode() {
          const num = document.getElementById('phone').value.trim();
          const resDiv = document.getElementById('result');
          const copyBtn = document.getElementById('copyBtn');
          if (!num) return alert('لطفاً شماره را وارد کنید');
          copyBtn.style.display = 'none';
          resDiv.style.fontSize = '16px';
          resDiv.style.letterSpacing = '0px';
          resDiv.innerText = 'در حال دریافت کد...';
          try {
            const req = await fetch('/pair?number=' + num);
            const data = await req.json();
            if (data.code) {
              currentCode = data.code;
              resDiv.style.fontSize = '25px';
              resDiv.style.letterSpacing = '4px';
              resDiv.innerText = data.code;
              copyBtn.style.display = 'inline-block';
              copyBtn.innerText = '📋 کپی کردن کد';
            } else {
              resDiv.innerText = data.error;
            }
          } catch (e) {
            resDiv.innerText = 'خطا در ارتباط با سرور';
          }
        }
        function copyCode() {
          navigator.clipboard.writeText(currentCode);
          document.getElementById('copyBtn').innerText = '✅ کد کپی شد!';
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
