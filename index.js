const express = require('express');
const fs = require('fs');
const pino = require('pino');
const axios = require('axios');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  delay,
  makeCacheableSignalKeyStore,
  Browsers,
  fetchLatestBaileysVersion,
  downloadMediaMessage
} = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const CHANNEL_LINK = 'https://whatsapp.com';
const OWNER_SIGN = 'شـاٺ فـࢪاهـے جـانـان ❤️';

if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

const groupSettings = {};
const linkWarns = {};
const msgStore = {};
const badWords = ['کص', 'کیر', 'کون', 'جنده', 'مادرجنده', 'خارکصه', 'بی ناموس', 'پدرسگ', 'گوه', 'فاک', 'fuck', 'bitch'];

function getCfg(jid) {
  if (!groupSettings[jid]) {
    groupSettings[jid] = { welcome: true, antilink: true, antibadword: true, autoreply: true, antidelete: true };
  }
  return groupSettings[jid];
}

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma,sans-serif;background:#0b1120;color:white;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:#1e293b;padding:25px 20px;border-radius:16px;width:100%;max-width:390px;text-align:center;border:1px solid #334155}h2{margin:0 0 6px;color:#38bdf8;font-size:21px}.sub{color:#eab308;font-weight:bold;font-size:14px;margin-bottom:15px}input{width:90%;padding:13px;margin:15px 0;border-radius:10px;border:2px solid #eab308;background:#0f172a;color:#fff;font-size:17px;text-align:center;direction:ltr}.btn{width:97%;padding:13px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold;cursor:pointer}#result{margin-top:20px;font-size:24px;font-weight:bold;color:#38bdf8;letter-spacing:4px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:bold}.ch{display:inline-block;margin-top:18px;padding:10px 22px;background:#25d366;color:#0b1120;text-decoration:none;border-radius:10px;font-size:14px;font-weight:bold}.ft{margin-top:22px;padding-top:15px;border-top:1px solid #334155;font-size:14px;color:#94a3b8;line-height:1.8}</style></head><body><div class="box"><h2>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">SHOT FARAHI JANAN BOT</div><p>شماره واتساپ را با کد کشور بدون + وارد کنید</p><input type="text" id="phone" placeholder="937XXXXXXXX"><button class="btn" onclick="getCode()">دریافت کد اتصال</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کپی کردن کد</button><br><a href="${CHANNEL_LINK}" target="_blank" class="ch">📢 عضویت در کانال واتساپ ما</a><div class="ft">ساخته شده توسط:<br><b style="color:#38bdf8">${OWNER_SIGN}</b><br><b style="color:#eab308">ᏚᎻᎾᎢ ᎰᎪᎡᎪᎻᏆ</b></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n)return;b.style.display='none';r.style.fontSize='16px';r.innerText='در حال دریافت کد...';try{const q=await fetch('/pair?number='+n),d=await q.json();if(d.code){c=d.code;r.style.fontSize='25px';r.innerText=d.code;b.style.display='inline-block'}else r.innerText=d.error}catch(e){r.innerText='خطا در سرور'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کد کپی شد!'}</script></body></html>`);
});

async function startBot(dir, num, res) {
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) },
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
      const formatted = code?.match(/.{1,4}/g)?.join('-') || code;
      if (!res.headersSent) res.json({ code: formatted });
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
        await sock.sendMessage(sock.user.id, { text: `✅ *ربات حرفه‌ای شات فراهی جانان فعال شد!*\nبرای دیدن دستورات بنویسید: *.منو*\n\n✍️ *${OWNER_SIGN}*` });
      }
    } else if (s.connection === 'close') {
      const code = s.lastDisconnect?.error?.output?.statusCode;
      if (code !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (code === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('group-participants.update', async (anu) => {
    try {
      if (anu.action !== 'add') return;
      if (!getCfg(anu.id).welcome) return;
      const meta = await sock.groupMetadata(anu.id);
      for (const p of anu.participants) {
        await sock.sendMessage(anu.id, {
          text: `🌸 *خوش آمدید @${p.split('@')[0]} عزیز!*\nبه گروه *${meta.subject}* خوش آمدید.\n\n✍️ *مدیریت: ${OWNER_SIGN}*`,
          mentions: [p]
        });
      }
    } catch (e) {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message) return;
      const from = m.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const sender = m.key.participant || m.key.remoteJid;
      const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';

      if (m.key.id && !m.key.fromMe) {
        msgStore[m.key.id] = m;
        setTimeout(() => delete msgStore[m.key.id], 3600000);
      }

      if (m.message.protocolMessage?.type === 0 && getCfg(from).antidelete) {
        const old = msgStore[m.message.protocolMessage.key.id];
        if (old) {
          const dTxt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          await sock.sendMessage(from, { text: `🕵️‍♂️ *پیام حذف‌شده:*\n👤 @${sender.split('@')[0]}\n💬 ${dTxt}\n\n✍️ *${OWNER_SIGN}*`, mentions: [sender] });
        }
        return;
      }

      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '').trim();
      let isAdmin = false, isBotAdmin = false, meta = null;
      if (isGroup) {
        meta = await sock.groupMetadata(from);
        const admins = meta.participants.filter(p => p.admin).map(p => p.id);
        isAdmin = admins.includes(sender) || m.key.fromMe;
        isBotAdmin = admins.includes(botId);
      }

      if (isGroup && isBotAdmin && !isAdmin) {
        const cfg = getCfg(from);
        if (cfg.antilink && /(https?:\/\/|www\.|chat\.whatsapp\.com|t\.me\/|instagram\.com)/i.test(txt)) {
          await sock.sendMessage(from, { delete: m.key });
          const wk = `${from}_${sender}`;
          linkWarns[wk] = (linkWarns[wk] || 0) + 1;
          if (linkWarns[wk] >= 3) {
            await sock.sendMessage(from, { text: `🚫 @${sender.split('@')[0]} به دلیل ارسال لینک اخراج شد!`, mentions: [sender] });
            await sock.groupParticipantsUpdate(from, [sender], 'remove');
            delete linkWarns[wk];
          } else {
            await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} لینک ممنوع است! (اخطار ${linkWarns[wk]}/3)`, mentions: [sender] });
          }
          return;
        }
        if (cfg.antibadword && badWords.some(w => txt.toLowerCase().includes(w))) {
          await sock.sendMessage(from, { delete: m.key });
          await sock.sendMessage(from, { text: `🤬 @${sender.split('@')[0]} رعایت ادب الزامی است!`, mentions: [sender] });
          return;
        }
      }

      if (getCfg(from).autoreply && !m.key.fromMe) {
        const low = txt.toLowerCase();
        if (low === 'سلام' || low === 'سلام علیکم' || low === 'salam') {
          return sock.sendMessage(from, { text: `وعلیکم سلام عزیز 🌹 خوش آمدید!\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
        }
        if (low === 'خوبی' || low === 'چطوری' || low === 'خوبی؟') {
          return sock.sendMessage(from, { text: `ممنون عالی‌ام، شما چطورید؟ ❤️` }, { quoted: m });
        }
      }

      const cmd = txt.split(' ')[0].toLowerCase();
      const arg = txt.slice(cmd.length).trim();
      const quoted = m.message.extendedTextMessage?.contextInfo;
      const qUser = quoted?.participant;
      const qMsg = quoted?.quotedMessage;

      if (cmd === '.منو' || cmd === '.menu') {
        const menu = `👑 *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان* 👑\n\n` +
          `🛡️ *مدیریت گروه:*\n` +
          `▫️ .خوشامد روشن/خاموش\n` +
          `▫️ .ضدلینک روشن/خاموش\n` +
          `▫️ .ضدفحش روشن/خاموش\n` +
          `▫️ .ضدحذف روشن/خاموش\n` +
          `▫️ .پاسخ روشن/خاموش\n` +
          `▫️ .قفل | .باز | .لینک | .لینکجدید\n` +
          `▫️ .نام [اسم] | .توضیحات [قوانین]\n` +
          `▫️ .عکسگروه | .سنجاق | .تگ [پیام]\n` +
          `▫️ .اخراج | .ادمین | .عزل (ریپلای)\n` +
          `▫️ .اطلاعاتگروه\n\n` +
          `🤖 *هوش مصنوعی و رسانه:*\n` +
          `▫️ .سوال [پرسش شما]\n` +
          `▫️ .ترجمه [متن]\n` +
          `▫️ .ویس [متن به صدا]\n` +
          `▫️ .کیوآر [لینک یا متن]\n` +
          `▫️ .ذخیره (باز کردن عکس یک‌بار مصرف)\n` +
          `▫️ .پروفایل (دانلود عکس پروفایل)\n` +
