const express = require('express');
const fs = require('fs');
const pino = require('pino');
const axios = require('axios');
const { default: makeWASocket, useMultiFileAuthState, delay, makeCacheableSignalKeyStore, Browsers, fetchLatestBaileysVersion, downloadMediaMessage } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const OWNER_SIGN = 'شـاٺ فـࢪاهـے جـانـان ❤️';
if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma;background:#0b1120;color:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:#1e293b;padding:25px 20px;border-radius:16px;width:100%;max-width:380px;text-align:center;border:1px solid #334155}input{width:90%;padding:13px;margin:15px 0;border-radius:10px;border:2px solid #eab308;background:#0f172a;color:#fff;font-size:17px;text-align:center;direction:ltr}.btn{width:97%;padding:13px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold}#result{margin-top:20px;font-size:24px;font-weight:bold;color:#38bdf8;letter-spacing:4px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px}</style></head><body><div class="box"><h2 style="color:#38bdf8">ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</h2><p>شماره را با کد کشور بدون + وارد کنید</p><input id="phone" placeholder="937XXXXXXXX"><button class="btn" onclick="getCode()">دریافت کد اتصال</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کپی کد</button><p style="margin-top:20px;color:#eab308">${OWNER_SIGN}</p></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n)return;b.style.display='none';r.innerText='در حال ساخت کد...';try{const q=await fetch('/pair?number='+n),d=await q.json();if(d.code){c=d.code;r.innerText=d.code;b.style.display='inline-block'}else r.innerText=d.error}catch{r.innerText='خطا'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کپی شد!'}</script></body></html>`);
});

async function startBot(dir, num, res) {
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) }, printQRInTerminal: false, logger: pino({ level: 'fatal' }), browser: Browsers.ubuntu('Chrome'), syncFullHistory: false });

  if (!sock.authState.creds.registered && num && res) {
    await delay(3000);
    try { const code = await sock.requestPairingCode(num); if (!res.headersSent) res.json({ code: code?.match(/.{1,4}/g)?.join('-') || code }); } catch { if (!res.headersSent) res.json({ error: 'خطا، دوباره بزنید' }); }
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
      if (u.action !== 'add') return;
      const meta = await sock.groupMetadata(u.id);
      for (const p of u.participants) await sock.sendMessage(u.id, { text: `🌸 *خوش آمدید @${p.split('@')[0]} عزیز!*\nبه گروه *${meta.subject}* خوش آمدید.\n\n✍️ *مدیریت: ${OWNER_SIGN}*`, mentions: [p] });
    } catch {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message) return;
      const from = m.key.remoteJid, isGrp = from.endsWith('@g.us'), sender = m.key.participant || from, botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '').trim();
      let isAdm = false, isBotAdm = false, meta = null;
      if (isGrp) { meta = await sock.groupMetadata(from); const adms = meta.participants.filter(p => p.admin).map(p => p.id); isAdm = adms.includes(sender) || m.key.fromMe; isBotAdm = adms.includes(botId); }

      if (isGrp && isBotAdm && !isAdm && /(https?:\/\/|www\.|chat\.whatsapp\.com|t\.me\/|instagram\.com)/i.test(txt)) {
        await sock.sendMessage(from, { delete: m.key });
        return sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} ارسال لینک در گروه ممنوع است!`, mentions: [sender] });
      }

      if (!m.key.fromMe) {
        const l = txt.toLowerCase();
        if (['سلام', 'سلام علیکم', 'salam'].includes(l)) return sock.sendMessage(from, { text: `وعلیکم سلام عزیز 🌹 خوش آمدید!\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
        if (['خوبی', 'چطوری', 'خوبی؟'].includes(l)) return sock.sendMessage(from, { text: `ممنون عالی‌ام، شما چطورید؟ ❤️` }, { quoted: m });
      }

      const cmd = txt.split(' ')[0].toLowerCase(), arg = txt.slice(cmd.length).trim(), q = m.message.extendedTextMessage?.contextInfo, qUser = q?.participant, qMsg = q?.quotedMessage;
      if (cmd === '.منو') return sock.sendMessage(from, { text: `👑 *ࢪبـاٺ ۱۵ قـابـلـیـتـے شـاٺ فـࢪاهـے جـانـان* 👑\n\n▫️ *.سوال* [پرسش] — هوش مصنوعی\n▫️ *.ترجمه* [متن] — مترجم هوشمند\n▫️ *.ویس* [متن] — تبدیل متن به صدا\n▫️ *.کیوآر* [متن/لینک] — ساخت بارکد\n▫️ *.ذخیره* (ریپلای عکس یک‌بار مصرف)\n▫️ *.بهعکس* (ریپلای استیکر)\n▫️ *.پروفایل* (ریپلای کاربر)\n▫️ *.قفل* | *.باز* — بستن و باز کردن گروه\n▫️ *.نام* [اسم جدید گروه]\n▫️ *.عکسگروه* (ریپلای عکس)\n▫️ *.سنجاق* (ریپلای پیام)\n▫️ *.تگ* [پیام] | *.اخراج* (ریپلای)\n\n✍️ *مدیریت: ${OWNER_SIGN}*` }, { quoted: m });
      if (cmd === '.سوال' && arg) { const { data } = await axios.get('https://pollinations.ai' + encodeURIComponent(arg + ' (پاسخ کوتاه و دقیق به فارسی)')); return sock.sendMessage(from, { text: `🤖 *پاسخ:*\n${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.ترجمه' && arg) { const { data } = await axios.get('https://pollinations.ai' + encodeURIComponent('فقط ترجمه فارسی روان این متن را بنویس: ' + arg)); return sock.sendMessage(from, { text: `🌐 ${data}` }, { quoted: m }); }
      if (cmd === '.ویس' && arg) return sock.sendMessage(from, { audio: { url: 'https://google.com' + encodeURIComponent(arg) + '&tl=fa&client=tw-ob' }, mimetype: 'audio/mp4', ptt: true }, { quoted: m });
      if (cmd === '.کیوآر' && arg) return sock.sendMessage(from, { image: { url: 'https://qrserver.com' + encodeURIComponent(arg) }, caption: '✅ بارکد QR' }, { quoted: m });
      if (cmd === '.بهعکس' && qMsg?.stickerMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: qMsg }, 'buffer', {}) }, { quoted: m });
      if (cmd === '.ذخیره') { const vo = qMsg?.viewOnceMessageV2?.message || qMsg?.viewOnceMessage?.message || qMsg; if (vo?.imageMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!' }, { quoted: m }); }
      if (cmd === '.پروفایل') return sock.sendMessage(from, { image: { url: await sock.profilePictureUrl(qUser || from, 'image') } }, { quoted: m });

      if (isGrp && isAdm) {
        if (cmd === '.قفل' && isBotAdm) { await sock.groupSettingUpdate(from, 'announcement'); return sock.sendMessage(from, { text: '🔒 گروه قفل شد' }, { quoted: m }); }
        if (cmd === '.باز' && isBotAdm) { await sock.groupSettingUpdate(from, 'not_announcement'); return sock.sendMessage(from, { text: '🔓 گروه باز شد' }, { quoted: m }); }
        if (cmd === '.نام' && arg && isBotAdm) { await sock.groupUpdateSubject(from, arg); return sock.sendMessage(from, { text: `✅ نام گروه: *${arg}*` }, { quoted: m }); }
        if (cmd === '.عکسگروه' && isBotAdm && qMsg?.imageMessage) { await sock.updateProfilePicture(from, await downloadMediaMessage({ message: qMsg }, 'buffer', {})); return sock.sendMessage(from, { text: '✅ عکس گروه تغییر کرد' }, { quoted: m }); }
        if (cmd === '.سنجاق' && q?.stanzaId) { await sock.sendMessage(from, { pin: { remoteJid: from, fromMe: qUser === botId, id: q.stanzaId, participant: qUser }, type: 1, time: 86400 }); return sock.sendMessage(from, { text: '📌 سنجاق شد' }, { quoted: m }); }
        if (cmd === '.اخراج' && isBotAdm && qUser) { await sock.groupParticipantsUpdate(from, [qUser], 'remove'); return sock.sendMessage(from, { text: '✅ اخراج شد' }, { quoted: m }); }
        if (cmd === '.تگ') return sock.sendMessage(from, { text: arg || '📢 توجه!', mentions: meta.participants.map(p => p.id) }, { quoted: m });
      }
    } catch {}
  });
}

app.get('/pair', async (req, res) => {
  const num = (req.query.number || '').replace(/[^0-9]/g, '');
  if (!num || num.length < 10) return res.json({ error: 'شماره نامعتبر' });
  const dir = './sessions/u_' + num;
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  try { await startBot(dir, num, res); } catch { if (!res.headersSent) res.json({ error: 'خطا' }); }
});

if (fs.existsSync('./sessions')) fs.readdirSync('./sessions').forEach(f => startBot('./sessions/' + f, null, null));
