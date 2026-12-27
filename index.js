const express = require('express');
const fs = require('fs');
const pino = require('pino');
const axios = require('axios');
const { default: makeWASocket, useMultiFileAuthState, delay, makeCacheableSignalKeyStore, Browsers, fetchLatestBaileysVersion, downloadMediaMessage } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const OWNER_SIGN = 'شـاٺ فـࢪاهـے جـانـان ❤️';
const SITE_PASS = 'KINGFARAHI@2026';
if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

const store = {}, warns = {}, spamMap = {}, notes = {};
const settings = { antilink: true, antibad: true, antispam: true, antitag: true, autoview: false, anticall: false, welcome: true, promoteAlert: true, pmreply: false };
const bads = new Array('کص', 'کیر', 'کون', 'جنده', 'مادرجنده', 'خارکصه', 'بی ناموس', 'پدرسگ', 'گوه', 'فاک', 'fuck', 'bitch');
const dares = new Array('یک ویس ۵ ثانیه‌ای بفرست و بگو من سلطان این گروهم!', 'عکس آخرین چیزی که خوردی را همین الان بفرست.', 'به نفر قبلی بگو چرا اینقدر جذابی؟');
const truths = new Array('بزرگ‌ترین رازی که تا حالا به کسی نگفتی چیه؟', 'آخرین باری که گریه کردی کی بود و چرا؟', 'از بین اعضای این گروه از کی بیشتر خوشت میاد؟');
const poems = new Array('بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک گوهرند', 'الا یا ایها الساقی ادر کاسا و ناولها / که عشق آسان نمود اول ولی افتاد مشکل‌ها');

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma;background:#0b1120;color:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:#1e293b;padding:28px 22px;border-radius:18px;width:100%;max-width:390px;text-align:center;border:1px solid #334155;box-shadow:0 10px 25px rgba(0,0,0,0.5)}.sub{color:#eab308;font-size:13px;letter-spacing:1.5px;margin-top:-8px;margin-bottom:18px}.desc{color:#cbd5e1;font-size:13.5px;margin-bottom:12px}input{width:90%;padding:13px;margin:8px 0;border-radius:10px;border:2px solid #eab308;background:#0f172a;color:#fff;font-size:16px;text-align:center;direction:ltr}input:focus{outline:none;border-color:#38bdf8}.btn{width:97%;padding:14px;margin-top:12px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold;cursor:pointer}#result{margin-top:20px;font-size:22px;font-weight:bold;color:#38bdf8;letter-spacing:3px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer}.footer{margin-top:24px;border-top:1px solid #334155;padding-top:15px}.sign{color:#38bdf8;font-size:15px;font-weight:bold;margin:5px 0}.king{color:#eab308;font-size:14px;letter-spacing:1px;margin:4px 0}.quote{color:#f43f5e;font-size:12.5px;margin-top:8px}</style></head><body><div class="box"><h2 style="color:#38bdf8;margin-bottom:12px">🤖 ࢪبـاٺ هـوشـمـنـد شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">𝐒𝐇𝐀𝐓 𝐅𝐀𝐑𝐀𝐇𝐈 𝐉𝐀𝐍𝐀𝐍 • 𝐕𝐈𝐏 𝐁𝐎𝐓</div><p class="desc">📱 شـمـاࢪه واٺـسـاپ ࢪا بـدون + واࢪد کـنـیـد<br><span style="font-size:12px;color:#94a3b8">(مثال افغانستان: 93700839794)</span></p><input id="phone" placeholder="937XXXXXXXX"><input type="password" id="pass" placeholder="🔑 ࢪمـز عـبـوࢪ اخـتـصـاصـے"><button class="btn" onclick="getCode()">⚡ دࢪیـافـٺ کـد اٺـصـال واٺـسـاپ</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کپی کد</button><div class="footer"><div style="color:#94a3b8;font-size:12px">👑 طـࢪاحـے و ٺـوسـعـه ٺـوسـط:</div><div class="sign">${OWNER_SIGN}</div><div class="king">𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈</div><div class="quote">🥀 ࢪسـیـدن بـه مـا کـاࢪ هـࢪ کـس مـادࢪ نـیـسـٺ 💔</div></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),p=document.getElementById('pass').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⚠️ لطفاً شماره واتساپ را وارد کنید';return}if(!p){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='🔑 لطفاً رمز عبور را وارد کنید';return}b.style.display='none';r.style.color='#eab308';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⏳ در حال بررسی و ساخت کد...';try{const q=await fetch('/pair?number='+n+'&pass='+encodeURIComponent(p)),d=await q.json();if(d.code){c=d.code;r.style.color='#38bdf8';r.style.fontSize='24px';r.style.letterSpacing='4px';r.innerText=d.code;b.style.display='inline-block'}else{r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText=d.error}}catch{r.style.color='#f43f5e';r.innerText='❌ خطا در ارتباط با سرور'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کپی شد!'}</script></body></html>`);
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
      if (num) await sock.sendMessage(sock.user.id, { text: `✅ *ربات شات فراهی جانان فعال شد!*\nبرای لیست دستورات بنویسید: *.منو*\n\n✍️ *${OWNER_SIGN}*` });
    } else if (s.connection === 'close') {
      const c = s.lastDisconnect?.error?.output?.statusCode;
      if (c !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (c === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('call', async (calls) => {
    if (!settings.anticall) return;
    for (const call of calls) {
      if (call.status === 'offer') { await sock.rejectCall(call.id, call.from); await sock.sendMessage(call.from, { text: `📵 تماس با ربات ممنوع است!\n✍️ *${OWNER_SIGN}*` }); }
    }
  });

  sock.ev.on('group-participants.update', async (u) => {
    try {
      let gName = 'گروه';
      try { const meta = await sock.groupMetadata(u.id); gName = meta.subject; } catch {}
      for (const p of u.participants) {
        const jid = typeof p === 'string' ? p : (p.id || p.jid || '');
        if (!jid) continue;
        const cleanNum = jid.split('@').shift().split(':').shift();
        if ((u.action === 'add' || u.action === 'invite') && settings.welcome) {
          await sock.sendMessage(u.id, { text: `🌸 *خوش آمدید @${cleanNum} عزیز!*\nبه گروه *${gName}* خوش آمدید.\n\n✍️ *سازنده و مدیریت: ${OWNER_SIGN}*`, mentions: new Array(jid) });
        } else if (u.action === 'promote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: `👑 تبریک! کاربر @${cleanNum} به عنوان *ادمین گروه* انتخاب شد.\n✍️ *${OWNER_SIGN}*`, mentions: new Array(jid) });
        } else if (u.action === 'demote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: `📉 کاربر @${cleanNum} از ادمینی گروه عزل شد.\n✍️ *${OWNER_SIGN}*`, mentions: new Array(jid) });
        }
      }
    } catch {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages.at(0);
      if (!m?.message) return;
      const from = m.key.remoteJid;
      if (from === 'status@broadcast') { if (settings.autoview) await sock.readMessages(new Array(m.key)); return; }
      const isGrp = from.endsWith('@g.us'), sender = m.key.participant || from;
      const senderNum = sender.split('@').shift().split(':').shift();

      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const dt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          return sock.sendMessage(from, { text: `🕵️‍♂️ *ضد-حذف پیام:*\n👤 @${senderNum}\n💬 پیام پاک‌شده: ${dt}\n\n✍️ *${OWNER_SIGN}*`, mentions: new Array(sender) });
        }
        return;
      }

      const myNum = sock.user.id.split(':').shift().split('@').shift(), myLid = (sock.user.lid || '').split(':').shift().split('@').shift();
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '').trim();
      let isAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':').shift().split('@').shift());
        isAdm = m.key.fromMe || adms.includes(senderNum) || adms.includes(myNum) || (myLid && adms.includes(myLid));
      }

      if (isGrp && !m.key.fromMe && !isAdm) {
        if (settings.antispam) {
          const now = Date.now();
          if (!spamMap[sender]) spamMap[sender] = new Array();
          spamMap[sender] = spamMap[sender].filter(t => now - t < 5000);
          spamMap[sender].push(now);
const express = require('express');
const fs = require('fs');
const pino = require('pino');
const axios = require('axios');
const { default: makeWASocket, useMultiFileAuthState, delay, makeCacheableSignalKeyStore, Browsers, fetchLatestBaileysVersion, downloadMediaMessage } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
const CHANNEL_INVITE = '0029Vb6YAnqIXnltGvmZbe0V';
const OWNER_SIGN = 'شـاٺ فـࢪاهـے جـانـان ❤️';
const SITE_PASS = 'KINGFARAHI@2026';
if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

const store = {}, warns = {}, spamMap = {}, notes = {};
const settings = { antilink: true, antibad: true, antispam: true, antitag: true, autoview: false, anticall: false, welcome: true, promoteAlert: true, pmreply: false };
const bads = new Array('کص', 'کیر', 'کون', 'جنده', 'مادرجنده', 'خارکصه', 'بی ناموس', 'پدرسگ', 'گوه', 'فاک', 'fuck', 'bitch');
const dares = new Array('یک ویس ۵ ثانیه‌ای بفرست و بگو من سلطان این گروهم!', 'عکس آخرین چیزی که خوردی را همین الان بفرست.', 'به نفر قبلی بگو چرا اینقدر جذابی؟');
const truths = new Array('بزرگ‌ترین رازی که تا حالا به کسی نگفتی چیه؟', 'آخرین باری که گریه کردی کی بود و چرا؟', 'از بین اعضای این گروه از کی بیشتر خوشت میاد؟');
const poems = new Array('بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک گوهرند', 'الا یا ایها الساقی ادر کاسا و ناولها / که عشق آسان نمود اول ولی افتاد مشکل‌ها');

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma;background:#0b1120;color:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:#1e293b;padding:28px 22px;border-radius:18px;width:100%;max-width:390px;text-align:center;border:1px solid #334155;box-shadow:0 10px 25px rgba(0,0,0,0.5)}.sub{color:#eab308;font-size:13px;letter-spacing:1.5px;margin-top:-8px;margin-bottom:18px}.desc{color:#cbd5e1;font-size:13.5px;margin-bottom:12px}input{width:90%;padding:13px;margin:8px 0;border-radius:10px;border:2px solid #eab308;background:#0f172a;color:#fff;font-size:16px;text-align:center;direction:ltr}input:focus{outline:none;border-color:#38bdf8}.btn{width:97%;padding:14px;margin-top:12px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold;cursor:pointer}#result{margin-top:20px;font-size:22px;font-weight:bold;color:#38bdf8;letter-spacing:3px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer}.footer{margin-top:24px;border-top:1px solid #334155;padding-top:15px}.sign{color:#38bdf8;font-size:15px;font-weight:bold;margin:5px 0}.king{color:#eab308;font-size:14px;letter-spacing:1px;margin:4px 0}.quote{color:#f43f5e;font-size:12.5px;margin-top:8px}</style></head><body><div class="box"><h2 style="color:#38bdf8;margin-bottom:12px">🤖 ࢪبـاٺ هـوشـمـنـد شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">𝐒𝐇𝐀𝐓 𝐅𝐀𝐑𝐀𝐇𝐈 𝐉𝐀𝐍𝐀𝐍 • 𝐕𝐈𝐏 𝐁𝐎𝐓</div><p class="desc">📱 شـمـاࢪه واٺـسـاپ ࢪا بـدون + واࢪد کـنـیـد<br><span style="font-size:12px;color:#94a3b8">(مثال افغانستان: 93700839794)</span></p><input id="phone" placeholder="937XXXXXXXX"><input type="password" id="pass" placeholder="🔑 ࢪمـز عـبـوࢪ اخـتـصـاصـے"><button class="btn" onclick="getCode()">⚡ دࢪیـافـٺ کـد اٺـصـال واٺـسـاپ</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کپی کد</button><div class="footer"><div style="color:#94a3b8;font-size:12px">👑 طـࢪاحـے و ٺـوسـعـه ٺـوسـط:</div><div class="sign">${OWNER_SIGN}</div><div class="king">𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈</div><div class="quote">🥀 ࢪسـیـدن بـه مـا کـاࢪ هـࢪ کـس مـادࢪ نـیـسـٺ 💔</div></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),p=document.getElementById('pass').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⚠️ لطفاً شماره واتساپ را وارد کنید';return}if(!p){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='🔑 لطفاً رمز عبور را وارد کنید';return}b.style.display='none';r.style.color='#eab308';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⏳ در حال بررسی و ساخت کد...';try{const q=await fetch('/pair?number='+n+'&pass='+encodeURIComponent(p)),d=await q.json();if(d.code){c=d.code;r.style.color='#38bdf8';r.style.fontSize='24px';r.style.letterSpacing='4px';r.innerText=d.code;b.style.display='inline-block'}else{r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText=d.error}}catch{r.style.color='#f43f5e';r.innerText='❌ خطا در ارتباط با سرور'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کپی شد!'}</script></body></html>`);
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
      if (num) await sock.sendMessage(sock.user.id, { text: `✅ *ربات شات فراهی جانان فعال شد!*\nبرای لیست دستورات بنویسید: *.منو*\n\n✍️ *${OWNER_SIGN}*` });
    } else if (s.connection === 'close') {
      const c = s.lastDisconnect?.error?.output?.statusCode;
      if (c !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (c === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('call', async (calls) => {
    if (!settings.anticall) return;
    for (const call of calls) {
      if (call.status === 'offer') { await sock.rejectCall(call.id, call.from); await sock.sendMessage(call.from, { text: `📵 تماس با ربات ممنوع است!\n✍️ *${OWNER_SIGN}*` }); }
    }
  });

  sock.ev.on('group-participants.update', async (u) => {
    try {
      let gName = 'گروه';
      try { const meta = await sock.groupMetadata(u.id); gName = meta.subject; } catch {}
      for (const p of u.participants) {
        const jid = typeof p === 'string' ? p : (p.id || p.jid || '');
        if (!jid) continue;
        const cleanNum = jid.split('@').shift().split(':').shift();
        if ((u.action === 'add' || u.action === 'invite') && settings.welcome) {
          await sock.sendMessage(u.id, { text: `🌸 *خوش آمدید @${cleanNum} عزیز!*\nبه گروه *${gName}* خوش آمدید.\n\n✍️ *سازنده و مدیریت: ${OWNER_SIGN}*`, mentions: new Array(jid) });
        } else if (u.action === 'promote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: `👑 تبریک! کاربر @${cleanNum} به عنوان *ادمین گروه* انتخاب شد.\n✍️ *${OWNER_SIGN}*`, mentions: new Array(jid) });
        } else if (u.action === 'demote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: `📉 کاربر @${cleanNum} از ادمینی گروه عزل شد.\n✍️ *${OWNER_SIGN}*`, mentions: new Array(jid) });
        }
      }
    } catch {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages.at(0);
      if (!m?.message) return;
      const from = m.key.remoteJid;
      if (from === 'status@broadcast') { if (settings.autoview) await sock.readMessages(new Array(m.key)); return; }
      const isGrp = from.endsWith('@g.us'), sender = m.key.participant || from;
      const senderNum = sender.split('@').shift().split(':').shift();

      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const dt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          return sock.sendMessage(from, { text: `🕵️‍♂️ *ضد-حذف پیام:*\n👤 @${senderNum}\n💬 پیام پاک‌شده: ${dt}\n\n✍️ *${OWNER_SIGN}*`, mentions: new Array(sender) });
        }
        return;
      }

      const myNum = sock.user.id.split(':').shift().split('@').shift(), myLid = (sock.user.lid || '').split(':').shift().split('@').shift();
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '').trim();
      let isAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':').shift().split('@').shift());
        isAdm = m.key.fromMe || adms.includes(senderNum) || adms.includes(myNum) || (myLid && adms.includes(myLid));
      }

      if (isGrp && !m.key.fromMe && !isAdm) {
        if (settings.antispam) {
          const now = Date.now();
          if (!spamMap[sender]) spamMap[sender] = new Array();
          spamMap[sender] = spamMap[sender].filter(t => now - t < 5000);
          spamMap[sender].push(now);
