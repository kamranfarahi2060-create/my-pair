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

const store = {};
const bads = ['کص', 'کیر', 'کون', 'جنده', 'مادرجنده', 'خارکصه', 'بی ناموس', 'پدرسگ', 'گوه', 'فاک', 'fuck', 'bitch'];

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
      if (num) await sock.sendMessage(sock.user.id, { text: `✅ *ربات ۱۵ قابلیتی شات فراهی جانان فعال شد!*\n\n✍️ *${OWNER_SIGN}*` });
    } else if (s.connection === 'close') {
      const c = s.lastDisconnect?.error?.output?.statusCode;
      if (c !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (c === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('group-participants.update', async (u) => {
    try {
      if (u.action === 'add' || u.action === 'invite') {
        let gName = 'گروه';
        try { const meta = await sock.groupMetadata(u.id); gName = meta.subject; } catch {}
        for (const p of u.participants) {
          const jid = typeof p === 'string' ? p : (p.id || p.jid || '');
          if (!jid) continue;
          await sock.sendMessage(u.id, { text: `🌸 *خوش آمدید @${jid.split('@')[0].split(':')[0]} عزیز!*\nبه گروه *${gName}* خوش آمدید.\n\n✍️ *مدیریت: ${OWNER_SIGN}*`, mentions: [jid] });
        }
      }
    } catch {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message) return;
      const from = m.key.remoteJid, isGrp = from.endsWith('@g.us'), sender = m.key.participant || from;
      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const dt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          return sock.sendMessage(from, { text: `🕵️‍♂️ *ضد-حذف پیام:*\n👤 @${sender.split('@')[0]}\n💬 پیام پاک‌شده: ${dt}\n\n✍️ *${OWNER_SIGN}*`, mentions: [sender] });
        }
        return;
      }

      const myNum = sock.user.id.split(':')[0].split('@')[0], myLid = (sock.user.lid || '').split(':')[0].split('@')[0];
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '').trim();
      let isAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':')[0].split('@')[0]);
        isAdm = m.key.fromMe || adms.includes(sender.split(':')[0].split('@')[0]) || adms.includes(myNum) || (myLid && adms.includes(myLid));
      }

      if (isGrp && !m.key.fromMe && !isAdm) {
        if (/(https?:\/\/|www\.|chat\.whatsapp\.com|t\.me\/|instagram\.com)/i.test(txt)) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} ارسال لینک ممنوع است!`, mentions: [sender] }); } catch {}
          return;
        }
        if (bads.some(w => txt.toLowerCase().includes(w))) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: `🤬 @${sender.split('@')[0]} ادب را رعایت کنید!`, mentions: [sender] }); } catch {}
          return;
        }
      }

      if (!m.key.fromMe) {
        const l = txt.toLowerCase();
        if (['سلام', 'سلام علیکم', 'salam'].includes(l)) return sock.sendMessage(from, { text: `وعلیکم سلام عزیز 🌹 خوش آمدید!\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
        if (['خوبی', 'چطوری', 'خوبی؟'].includes(l)) return sock.sendMessage(from, { text: `ممنون عالی‌ام، شما چطورید؟ ❤️` }, { quoted: m });
      }

      const cmd = txt.split(' ')[0].toLowerCase(), arg = txt.slice(cmd.length).trim(), q = m.message.extendedTextMessage?.contextInfo, qUser = q?.participant, qMsg = q?.quotedMessage;
      if (cmd === '.دانلود' && arg) { const { data } = await axios.get('https://api.' + 'tiklydown.eu.org/api/download?url=' + encodeURIComponent(arg)); const vUrl = data?.video?.noWatermark || data?.url; if (vUrl) return sock.sendMessage(from, { video: { url: vUrl }, caption: `✅ دانلود شد توسط *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.سوال' && arg) { const { data } = await axios.get('https://text.' + 'pollinations.ai/' + encodeURIComponent(arg + ' (پاسخ کوتاه فارسی)'), { headers: { 'User-Agent': 'Mozilla/5.0' } }); return sock.sendMessage(from, { text: `🤖 ${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.ذخیره' && qMsg) { const vo = qMsg.viewOnceMessageV2?.message || qMsg.viewOnceMessageV2Extension?.message || qMsg.viewOnceMessage?.message || qMsg; if (vo?.imageMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!' }, { quoted: m }); if (vo?.videoMessage) return sock.sendMessage(from, { video: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!' }, { quoted: m }); }
      if (cmd === '.پروفایل') return sock.sendMessage(from, { image: { url: await sock.profilePictureUrl(qUser || from, 'image') }, caption: '🖼️ عکس پروفایل' }, { quoted: m });

      if (isGrp && isAdm) {
        if (cmd === '.قفل') { await sock.groupSettingUpdate(from, 'announcement'); return sock.sendMessage(from, { text: '🔒 گروه قفل شد' }, { quoted: m }); }
        if (cmd === '.باز') { await sock.groupSettingUpdate(from, 'not_announcement'); return sock.sendMessage(from, { text: '🔓 گروه باز شد' }, { quoted: m }); }
        if (cmd === '.نام' && arg) { await sock.groupUpdateSubject(from, arg); return sock.sendMessage(from, { text: `✅ نام گروه: *${arg}*` }, { quoted: m }); }
        if (cmd === '.عکسگروه' && qMsg?.imageMessage) { await sock.updateProfilePicture(from, await downloadMediaMessage({ message: qMsg }, 'buffer', {})); return sock.sendMessage(from, { text: '✅ عکس گروه تغییر کرد' }, { quoted: m }); }
        if (cmd === '.سنجاق' && q?.stanzaId) { await sock.sendMessage(from, { pin: { remoteJid: from, fromMe: false, id: q.stanzaId, participant: qUser }, type: 1, time: 86400 }); return sock.sendMessage(from, { text: '📌 سنجاق شد' }, { quoted: m }); }
        if (cmd === '.حذف' && q?.stanzaId) { await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: q.stanzaId, participant: qUser } }); return; }
        if (cmd === '.ادمین' && qUser) { await sock.groupParticipantsUpdate(from, [qUser], 'promote'); return sock.sendMessage(from, { text: '✅ کاربر ادمین شد' }, { quoted: m }); }
        if (cmd === '.عزل' && qUser) { await sock.groupParticipantsUpdate(from, [qUser], 'demote'); return sock.sendMessage(from, { text: '✅ کاربر عزل شد' }, { quoted: m }); }
        if (cmd === '.اخراج' && qUser) { await sock.groupParticipantsUpdate(from, [qUser], 'remove'); return sock.sendMessage(from, { text: '✅ اخراج شد' }, { quoted: m }); }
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
app.listen(PORT, () => console.log('Live on ' + PORT));
