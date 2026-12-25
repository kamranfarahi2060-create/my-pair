const express = require('express');
const fs = require('fs');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, delay, makeCacheableSignalKeyStore, Browsers, downloadContentFromMessage } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const CHANNEL_LINK = 'https://whatsapp.com';

if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان | SHOT FARAHI JANAN BOT</title>
      <style>
        body { font-family: Tahoma, sans-serif; background: #0b1120; color: white; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; padding: 15px; box-sizing: border-box; }
        .box { background: #1e293b; padding: 26px 20px; border-radius: 16px; width: 100%; max-width: 390px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 1px solid #334155; }
        h2 { margin-top: 0; margin-bottom: 6px; color: #38bdf8; font-size: 21px; }
        .sub-title { color: #eab308; font-weight: bold; font-size: 14px; margin-bottom: 15px; direction: ltr; }
        p { color: #cbd5e1; font-size: 14px; line-height: 1.6; }
        input { width: 90%; padding: 13px; margin: 15px 0; border-radius: 10px; border: 2px solid #eab308; background: #0f172a; color: #f8fafc; font-size: 17px; text-align: center; direction: ltr; outline: none; }
        .btn-main { width: 97%; padding: 13px; background: #16a34a; color: white; border: none; border-radius: 10px; font-size: 16px; font-weight: bold; cursor: pointer; }
        #result { margin-top: 20px; font-size: 24px; font-weight: bold; color: #38bdf8; letter-spacing: 4px; direction: ltr; }
        #copyBtn { display: none; margin: 12px auto 0; padding: 9px 20px; background: #0284c7; color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: bold; cursor: pointer; }
        .channel-btn { display: inline-block; margin-top: 18px; padding: 10px 22px; background: #25d366; color: #0b1120; text-decoration: none; border-radius: 10px; font-size: 14px; font-weight: bold; }
        .footer { margin-top: 22px; padding-top: 15px; border-top: 1px solid #334155; font-size: 14px; color: #94a3b8; line-height: 1.8; }
        .name-fa { color: #38bdf8; font-weight: bold; font-size: 15px; }
        .name-en { color: #eab308; font-weight: bold; font-size: 15px; margin-top: 3px; }
        .bio { color: #f43f5e; font-size: 13px; margin-top: 10px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="box">
        <h2>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</h2>
        <div class="sub-title">SHOT FARAHI JANAN BOT</div>
        <p>شماره واتساپ را با کد کشور بدون + وارد کنید<br>(مثال افغانستان: 93700839794)</p>
        <input type="text" id="phone" value="93700839794" placeholder="93700839794">
        <button class="btn-main" onclick="getCode()">دریافت کد اتصال</button>
        <div id="result"></div>
        <button id="copyBtn" onclick="copyCode()">📋 کپی کردن کد</button>
        <br>
        <a href="${CHANNEL_LINK}" target="_blank" class="channel-btn">📢 عضویت در کانال واتساپ ما</a>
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

async function startBotSession(sessionDir, num, res) {
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const sock = makeWASocket({
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }))
    },
    printQRInTerminal: false,
    logger: pino({ level: 'fatal' }),
    browser: Browsers.macOS('Safari')
  });

  if (!sock.authState.creds.registered && num && res) {
    await delay(2000);
    const code = await sock.requestPairingCode(num);
    if (!res.headersSent) res.json({ code: code });
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (s) => {
    const { connection, lastDisconnect } = s;
    if (connection === 'open') {
      await delay(2500);
      try {
        const metadata = await sock.newsletterMetadata('invite', CHANNEL_INVITE);
        if (metadata && metadata.id) await sock.newsletterFollow(metadata.id);
      } catch (e) {}

      if (num) {
        await sock.sendMessage(sock.user.id, {
          text: `✅ *ربات با موفقیت فعال شد!*\n\nبه *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان* خوش آمدید.\nبرای دیدن لیست دستورات فارسی، کلمه *.منو* را ارسال کنید.\n\n📢 کانال رسمی ما:\n${CHANNEL_LINK}`
        });
      }
    } else if (connection === 'close') {
      const reason = lastDisconnect?.error?.output?.statusCode;
      if (reason !== 401 && fs.existsSync(sessionDir)) {
        startBotSession(sessionDir, null, null);
      } else if (reason === 401 && fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const msg = messages[0];
      if (!msg.message) return;
      const from = msg.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || '';
      const body = text.trim();
      const cmd = body.split(' ')[0].toLowerCase();
      const args = body.slice(cmd.length).trim();

      if (cmd === '.منو' || cmd === '.menu' || cmd === 'منو') {
        const menuText = `╭━━━〔 *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان* 〕━━━╮
┃ ✨ *SHOT FARAHI JANAN BOT*
┃
┃ 📌 *دستورات عمومی:*
┃ ▫️ *.منو* — نمایش لیست دستورات
┃ ▫️ *.پینگ* — تست سرعت ربات
┃ ▫️ *.باز* — باز کردن عکس یک‌بارمصرف
┃ ▫️ *.حساب* [عبارت] — ماشین‌حساب
┃ ▫️ *.کانال* — دریافت لینک کانال رسمی
┃
┃ 🛡️ *مدیریت گروه:*
┃ ▫️ *.همه* — تگ کردن کل اعضای گروه
┃ ▫️ *.بستن* — بستن چت گروه
┃ ▫️ *.بازکردن* — باز کردن چت گروه
┃
┃ 🎭 *سرگرمی و بازی:*
┃ ▫️ *.جوک* — ارسال جوک خنده‌دار
┃ ▫️ *.سخن* — ارسال جمله انگیزشی
┃ ▫️ *.تاس* — انداختن تاس (۱ تا ۶)
┃ ▫️ *.شیریاخط* — پرتاب سکه
┃
┃ 👑 سازنده: *شـاٺ فـࢪاهـے جـانـان*
╰━━━━━━━━━━━━━━━━━━━━╯`;
        await sock.sendMessage(from, { text: menuText }, { quoted: msg });
      }

      else if (cmd === '.پینگ' || cmd === '.ping') {
        const start = Date.now();
        await sock.sendMessage(from, { text: `🚀 *سرعت ربات:* ${Date.now() - start} میلی‌ثانیه\n👑 *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان*` }, { quoted: msg });
      }

      else if (cmd === '.کانال' || cmd === '.channel') {
        await sock.sendMessage(from, { text: `📢 *کانال رسمی ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان:*\n\n${CHANNEL_LINK}` }, { quoted: msg });
      }

      else if (cmd === '.باز' || cmd === '.vv' || cmd === '.viewonce') {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        const voImg = quoted?.viewOnceMessageV2?.message?.imageMessage || quoted?.viewOnceMessage?.message?.imageMessage;
        if (!voImg) return await sock.sendMessage(from, { text: '⚠️ لطفاً روی یک **عکس یک‌بارمصرف** ریپلای کنید و بنویسید *.باز*' }, { quoted: msg });
        const stream = await downloadContentFromMessage(voImg, 'image');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
        await sock.sendMessage(from, { image: buffer, caption: '🔓 باز شده توسط *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان*' }, { quoted: msg });
      }

      else if (cmd === '.حساب' || cmd === '.calc') {
        if (!args) return await sock.sendMessage(from, { text: '⚠️ مثال: *.حساب 25*4*' }, { quoted: msg });
        try {
          const cleanMath = args.replace(/[^0-9+\-*/().]/g, '');
          const result = Function('"use strict";return (' + cleanMath + ')')();
          await sock.sendMessage(from, { text: `🧮 نتیجه: *${result}*` }, { quoted: msg });
        } catch (e) {
          await sock.sendMessage(from, { text: '⚠️ عبارت ریاضی اشتباه است.' }, { quoted: msg });
        }
      }

      else if (cmd === '.همه' || cmd === '.tagall') {
        if (!isGroup) return await sock.sendMessage(from, { text: '⚠️ این دستور فقط داخل گروه‌ها کار می‌کند.' }, { quoted: msg });

