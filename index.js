const express = require('express');
const fs = require('fs');
const pino = require('pino');
const axios = require('axios');
const { default: makeWASocket, useMultiFileAuthState, delay, makeCacheableSignalKeyStore, Browsers, fetchLatestBaileysVersion, downloadMediaMessage } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const CHANNEL_LINK = 'https://whatsapp.com';
const OWNER_SIGN = 'شـاٺ فـࢪاهـے جـانـان ❤️';

if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

const cfgMap = {};
const warns = {};
const store = {};
const bads = ['کص', 'کیر', 'کون', 'جنده', 'مادرجنده', 'خارکصه', 'بی ناموس', 'پدرسگ', 'گوه', 'فاک', 'fuck', 'bitch'];
const getCfg = (id) => cfgMap[id] || (cfgMap[id] = { w: true, l: true, b: true, r: true, d: true });

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma;background:#0b1120;color:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:#1e293b;padding:25px 20px;border-radius:16px;width:100%;max-width:390px;text-align:center;border:1px solid #334155}h2{margin:0 0 6px;color:#38bdf8;font-size:21px}.sub{color:#eab308;font-weight:bold;font-size:14px;margin-bottom:15px}input{width:90%;padding:13px;margin:15px 0;border-radius:10px;border:2px solid #eab308;background:#0f172a;color:#fff;font-size:17px;text-align:center;direction:ltr}.btn{width:97%;padding:13px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold}#result{margin-top:20px;font-size:24px;font-weight:bold;color:#38bdf8;letter-spacing:4px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px}.ch{display:inline-block;margin-top:18px;padding:10px 22px;background:#25d366;color:#0b1120;text-decoration:none;border-radius:10px;font-size:14px;font-weight:bold}.ft{margin-top:22px;padding-top:15px;border-top:1px solid #334155;font-size:14px;color:#94a3b8}</style></head><body><div class="box"><h2>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">SHOT FARAHI JANAN BOT</div><p>شماره واتساپ را با کد کشور بدون + وارد کنید</p><input id="phone" placeholder="937XXXXXXXX"><button class="btn" onclick="getCode()">دریافت کد اتصال</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کپی کد</button><br><a href="${CHANNEL_LINK}" target="_blank" class="ch">📢 عضویت در کانال</a><div class="ft">مدیریت:<br><b style="color:#38bdf8">${OWNER_SIGN}</b></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n)return;b.style.display='none';r.innerText='در حال ساخت کد...';try{const q=await fetch('/pair?number='+n),d=await q.json();if(d.code){c=d.code;r.innerText=d.code;b.style.display='inline-block'}else r.innerText=d.error}catch(e){r.innerText='خطا در سرور'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کپی شد!'}</script></body></html>`);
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
    syncFullHistory: false
  });

  if (!sock.authState.creds.registered && num && res) {
    await delay(3000);
    try {
      const code = await sock.requestPairingCode(num);
      if (!res.headersSent) res.json({ code: code?.match(/.{1,4}/g)?.join('-') || code });
    } catch { if (!res.headersSent) res.json({ error: 'خطا، دوباره بزنید' }); }
  }

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (s) => {
    if (s.connection === 'open') {
      await delay(2000);
      try { const m = await sock.newsletterMetadata('invite', CHANNEL_INVITE); if (m?.id) await sock.newsletterFollow(m.id); } catch {}
      if (num) await sock.sendMessage(sock.user.id, { text: `✅ *ربات شات فراهی جانان فعال شد!*\nدستورات: *.منو*\n\n✍️ *${OWNER_SIGN}*` });
    } else if (s.connection === 'close') {
      const c = s.lastDisconnect?.error?.output?.statusCode;
      if (c !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (c === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('group-participants.update', async (u) => {
    try {
      if (u.action !== 'add' || !getCfg(u.id).w) return;
      const meta = await sock.groupMetadata(u.id);
      for (const p of u.participants) {
        await sock.sendMessage(u.id, { text: `🌸 *خوش آمدید @${p.split('@')} عزیز!*\nبه گروه *${meta.subject}* خوش آمدید.\n\n✍️ *مدیریت: ${OWNER_SIGN}*`, mentions: [p] });
      }
    } catch {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages;
      if (!m.message) return;
      const from = m.key.remoteJid;
      const isGrp = from.endsWith('@g.us');
      const sender = m.key.participant || from;
      const botId = sock.user.id.split(':') + '@s.whatsapp.net';

      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0 && getCfg(from).d) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const dt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          return sock.sendMessage(from, { text: `🕵️‍♂️ *پیام حذف‌شده:*\n👤 @${sender.split('@')}\n💬 ${dt}\n\n✍️ *${OWNER_SIGN}*`, mentions: [sender] });
        }
        return;
      }

      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '').trim();
      let isAdm = false, isBotAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id);
        isAdm = adms.includes(sender) || m.key.fromMe;
        isBotAdm = adms.includes(botId);
      }

      if (isGrp && isBotAdm && !isAdm) {
        const c = getCfg(from);
        if (c.l && /(https?:\/\/|www\.|chat\.whatsapp\.com|t\.me\/|instagram\.com)/i.test(txt)) {
          await sock.sendMessage(from, { delete: m.key });
          const wk = `${from}_${sender}`;
          warns[wk] = (warns[wk] || 0) + 1;
          if (warns[wk] >= 3) {
            await sock.sendMessage(from, { text: `🚫 @${sender.split('@')} به دلیل ارسال لینک اخراج شد!`, mentions: [sender] });
            await sock.groupParticipantsUpdate(from, [sender], 'remove');
            delete warns[wk];
          } else await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')} ارسال لینک ممنوع است! (${warns[wk]}/3)`, mentions: [sender] });
          return;
        }
        if (c.b && bads.some(w => txt.toLowerCase().includes(w))) {
          await sock.sendMessage(from, { delete: m.key });
          return sock.sendMessage(from, { text: `🤬 @${sender.split('@')} رعایت ادب الزامی است!`, mentions: [sender] });
        }
      }

      if (getCfg(from).r && !m.key.fromMe) {
        const l = txt.toLowerCase();
        if (l === 'سلام' || l === 'سلام علیکم' || l === 'salam') return sock.sendMessage(from, { text: `وعلیکم سلام عزیز 🌹 خوش آمدید!\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
        if (l === 'خوبی' || l === 'چطوری' || l === 'خوبی؟') return sock.sendMessage(from, { text: `ممنون عالی‌ام، شما چطورید؟ ❤️` }, { quoted: m });
      }

      const cmd = txt.split(' ').toLowerCase();
      const arg = txt.slice(cmd.length).trim();
      const q = m.message.extendedTextMessage?.contextInfo;
      const qUser = q?.participant;
      const qMsg = q?.quotedMessage;

      if (cmd === '.منو' || cmd === '.menu') {
        return sock.sendMessage(from, { text: `👑 *ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان* 👑\n\n🛡️ *گروه:* .خوشامد | .ضدلینک | .ضدفحش | .ضدحذف | .پاسخ (روشن/خاموش)\n▫️ .قفل | .باز | .لینک | .لینکجدید | .اطلاعاتگروه\n▫️ .نام [اسم] | .توضیحات [قوانین] | .عکسگروه | .سنجاق | .تگ [پیام]\n▫️ .اخراج | .ادمین | .عزل (ریپلای)\n\n🤖 *ابزار:* .سوال [پرسش] | .ترجمه [متن] | .ویس [متن]\n▫️ .کیوآر [لینک] | .ذخیره | .پروفایل | .بهعکس | .حساب | .پینگ | .مالک\n\n✍️ *مدیریت: ${OWNER_SIGN}*` }, { quoted: m });
      }
      if (cmd === '.پینگ') return sock.sendMessage(from, { text: '🚀 ربات آنلاین است!' }, { quoted: m });
      if (cmd === '.مالک') return sock.sendMessage(from, { text: `👑 مالک: *${OWNER_SIGN}*` }, { quoted: m });
      if (cmd === '.حساب' && arg) return sock.sendMessage(from, { text: `🧮 *${Function('"use strict";return (' + arg.replace(/[^0-9+\-*/().]/g, '') + ')')()}*` }, { quoted: m });
      if (cmd === '.سوال' && arg) {
        await sock.sendMessage(from, { text: '⏳ در حال پاسخ...' }, { quoted: m });
        const { data } = await axios.get('https://pollinations.ai' + encodeURIComponent(arg + ' (پاسخ کوتاه به فارسی)'));
        return sock.sendMessage(from, { text: `🤖 *پاسخ:*\n\n${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
      }
      if (cmd === '.ترجمه' && arg) {
        const { data } = await axios.get('https://pollinations.ai' + encodeURIComponent('فقط ترجمه فارسی روان این متن را بنویس: ' + arg));
        return sock.sendMessage(from, { text: `🌐 *ترجمه:*\n${data}` }, { quoted: m });
      }
