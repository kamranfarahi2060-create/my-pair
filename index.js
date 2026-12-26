const express = require('express');
const fs = require('fs');
const pino = require('pino');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  delay,
  makeCacheableSignalKeyStore,
  Browsers,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const CHANNEL_LINK = 'https://whatsapp.com';

if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma,sans-serif;background:#0b1120;color:white;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:#1e293b;padding:25px 20px;border-radius:16px;width:100%;max-width:390px;text-align:center;border:1px solid #334155}h2{margin:0 0 6px;color:#38bdf8;font-size:21px}.sub{color:#eab308;font-weight:bold;font-size:14px;margin-bottom:15px}input{width:90%;padding:13px;margin:15px 0;border-radius:10px;border:2px solid #eab308;background:#0f172a;color:#fff;font-size:17px;text-align:center;direction:ltr}.btn{width:97%;padding:13px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold;cursor:pointer}#result{margin-top:20px;font-size:24px;font-weight:bold;color:#38bdf8;letter-spacing:4px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:bold}.ch{display:inline-block;margin-top:18px;padding:10px 22px;background:#25d366;color:#0b1120;text-decoration:none;border-radius:10px;font-size:14px;font-weight:bold}.ft{margin-top:22px;padding-top:15px;border-top:1px solid #334155;font-size:14px;color:#94a3b8;line-height:1.8}</style></head><body><div class="box"><h2>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">SHOT FARAHI JANAN BOT</div><p>شماره واتساپ را با کد کشور بدون + وارد کنید</p><input type="text" id="phone" placeholder="937XXXXXXXX"><button class="btn" onclick="getCode()">دریافت کد اتصال</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کپی کردن کد</button><br><a href="${CHANNEL_LINK}" target="_blank" class="ch">📢 عضویت در کانال واتساپ ما</a><div class="ft">ساخته شده توسط:<br><b style="color:#38bdf8">شـاٺ فـࢪاهـے جـانـان ❤️</b><br><b style="color:#eab308">ᏚᎻᎾᎢ ᎰᎪᎡᎪᎻᏆ</b></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n)return;b.style.display='none';r.style.fontSize='16px';r.innerText='در حال دریافت کد...';try{const q=await fetch('/pair?number='+n),d=await q.json();if(d.code){c=d.code;r.style.fontSize='25px';r.innerText=d.code;b.style.display='inline-block'}else r.innerText=d.error}catch(e){r.innerText='خطا در سرور'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کد کپی شد!'}</script></body></html>`);
});

async function startBot(dir, num, res) {
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }))
    },
    printQRInTerminal: false,
    logger: pino({ level: 'fatal' }),
    browser: Browsers.ubuntu('Chrome'),
    syncFullHistory: false,
    markOnlineOnConnect: true
  });

  if (!sock.authState.creds.registered && num && res) {
    await delay(3000);
    try {
      const code = await sock.requestPairingCode(num);
      const formattedCode = code?.match(/.{1,4}/g)?.join('-') || code;
      if (!res.headersSent) res.json({ code: formattedCode });
    } catch (err) {
      if (!res.headersSent) res.json({ error: 'خطا در ساخت کد، دوباره بزنید' });
    }
  }

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (s) => {
    if (s.connection === 'open') {
      await delay(2500);
      try {
        const meta = await sock.newsletterMetadata('invite', CHANNEL_INVITE);
        if (meta?.id) await sock.newsletterFollow(meta.id);
      } catch (e) {}
      if (num) {
        await sock.sendMessage(sock.user.id, {
          text: `✅ *ربات شات فراهی جانان فعال شد!*\nبرای دیدن دستورات بنویسید: *.منو*\n\n📢 کانال ما:\n${CHANNEL_LINK}`
        });
      }
    } else if (s.connection === 'close') {
      const code = s.lastDisconnect?.error?.output?.statusCode;
      if (code !== 401 && fs.existsSync(dir)) {
        startBot(dir, null, null);
      } else if (code === 401 && fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message) return;
      const from = m.key.remoteJid;
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || '').trim();
      const cmd = txt.split(' ')[0].toLowerCase();
      const arg = txt.slice(cmd.length).trim();

      if (cmd === '.منو' || cmd === '.menu') {
        await sock.sendMessage(from, { text: `👑 *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان* 👑\n\n▫️ *.منو* — لیست دستورات\n▫️ *.پینگ* — سرعت ربات\n▫️ *.حساب* [عبارت] — ماشین حساب\n▫️ *.همه* — تگ اعضای گروه\n▫️ *.تاس* — تاس ۱ تا ۶\n▫️ *.جوک* — جوک خنده‌دار\n▫️ *.کانال* — لینک کانال ما` }, { quoted: m });
      } else if (cmd === '.پینگ') {
        await sock.sendMessage(from, { text: '🚀 ربات آنلاین و پرسرعت است!' }, { quoted: m });
      } else if (cmd === '.کانال') {
        await sock.sendMessage(from, { text: `📢 کانال رسمی ما:\n${CHANNEL_LINK}` }, { quoted: m });
      } else if (cmd === '.تاس') {
        await sock.sendMessage(from, { text: `🎲 عدد تاس: *${Math.floor(Math.random() * 6) + 1}*` }, { quoted: m });
      } else if (cmd === '.جوک') {
        await sock.sendMessage(from, { text: '😂 استاد پرسید: فرق پول و عقل چیه؟ شاگرد گفت: هر کسی اونی که نداره رو بیشتر دوست داره!' }, { quoted: m });
      } else if (cmd === '.حساب' && arg) {
        const resCalc = Function('"use strict";return (' + arg.replace(/[^0-9+\-*/().]/g, '') + ')')();
        await sock.sendMessage(from, { text: `🧮 نتیجه: *${resCalc}*` }, { quoted: m });
      } else if (cmd === '.همه' && from.endsWith('@g.us')) {
        const g = await sock.groupMetadata(from);
        const ids = g.participants.map(p => p.id);
        await sock.sendMessage(from, { text: '📢 اعلان همگانی:\n' + ids.map(i => `@${i.split('@')[0]}`).join(' '), mentions: ids }, { quoted: m });
      }
    } catch (e) {}
  });
}

app.get('/pair', async (req, res) => {
  const num = (req.query.number || '').replace(/[^0-9]/g, '');
  if (!num || num.length < 10) return res.json({ error: 'شماره را با کد کشور درست وارد کنید' });
  const dir = './sessions/u_' + num;
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  try {
    await startBot(dir, num, res);
  } catch (e) {
    if (!res.headersSent) res.json({ error: 'خطا، دوباره تلاش کنید' });
  }
});

if (fs.existsSync('./sessions')) {
  fs.readdirSync('./sessions').forEach(f => startBot('./sessions/' + f, null, null));
}

app.listen(PORT, () => console.log('Server running on port ' + PORT));
