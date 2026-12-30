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
const bads = ['بی‌ادب', 'توهین', 'فحش'];
const dares = ['یک ویس ۵ ثانیه‌ای بفرست و بگو من سلطان این گروهم!', 'عکس آخرین چیزی که خوردی را همین الان بفرست.', 'به نفر قبلی بگو چرا اینقدر جذابی؟'];
const truths = ['بزرگ‌ترین رازی که تا حالا به کسی نگفتی چیه؟', 'آخرین باری که گریه کردی کی بود و چرا؟', 'از بین اعضای این گروه از کی بیشتر خوشت میاد؟'];
const poems = ['بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک گوهرند', 'الا یا ایها الساقی ادر کاسا و ناولها / که عشق آسان نمود اول ولی افتاد مشکل‌ها'];
const jokes = ['به یارو میگن چرا شبا دیر میخوابی؟ میگه آخه خوابم میاد یادم میره بخوابم!', 'یارو میره داروخونه میگه ببخشید قرص ضد فراموشی دارید؟ میگه بله، میگه چی دارید؟'];
const quotes = ['موفقیت کلید شادی نیست، شادی کلید موفقیت است.', 'هرگز تسلیم نشو؛ معجزه‌ها هر روز اتفاق می‌افتند.'];

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma;background:linear-gradient(rgba(11,17,32,0.65),rgba(11,17,32,0.80)),url('${['https:/', 'i.ibb.co', 'xqxFdFnn', '3b2a39eac45450523ea533b70fb6f534.jpg'].join('/')}') center/cover no-repeat fixed;color:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:rgba(30,41,59,0.72);backdrop-filter:blur(8px);padding:28px 22px;border-radius:18px;width:100%;max-width:390px;text-align:center;border:1px solid #475569;box-shadow:0 10px 30px rgba(0,0,0,0.7)}.sub{color:#eab308;font-size:13px;letter-spacing:1.5px;margin-top:-8px;margin-bottom:18px}.desc{color:#cbd5e1;font-size:13.5px;margin-bottom:12px}input{width:90%;padding:13px;margin:8px 0;border-radius:10px;border:2px solid #eab308;background:rgba(15,23,42,0.88);color:#fff;font-size:16px;text-align:center;direction:ltr}input:focus{outline:none;border-color:#38bdf8}.btn{width:97%;padding:14px;margin-top:12px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold;cursor:pointer}#result{margin-top:20px;font-size:22px;font-weight:bold;color:#38bdf8;letter-spacing:3px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer}.footer{margin-top:24px;border-top:1px solid #475569;padding-top:15px}.sign{color:#38bdf8;font-size:15px;font-weight:bold;margin:5px 0}.king{color:#eab308;font-size:14px;letter-spacing:1px;margin:4px 0}.quote{color:#f43f5e;font-size:13px;line-height:1.9;margin-top:10px}</style></head><body><div class="box"><h2 style="color:#38bdf8;margin-bottom:12px">🤖 ࢪبـاٺ هـوشـمـنـد شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">𝐒𝐇𝐀𝐓 𝐅𝐀𝐑𝐀𝐇𝐈 𝐉𝐀𝐍𝐀𝐍 • 𝐕𝐈𝐏 𝐁𝐎𝐓</div><p class="desc">📱 شـمـاࢪه واٺـسـاپ ࢪا بـدون + واࢪد کـنـیـد<br><span style="font-size:12px;color:#94a3b8">(مـثـال افـغـانـسـٺـان: 93700839794)</span></p><input id="phone" placeholder="937XXXXXXXX"><input type="password" id="pass" placeholder="🔑 ࢪمـز عـبـوࢪ اخـتـصـاصـے"><button class="btn" onclick="getCode()">⚡ دࢪیـافـٺ کـد اٺـصـال واٺـسـاپ</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کـپـے کـد</button><div class="footer"><div style="color:#94a3b8;font-size:12px">👑 طـࢪاحـے و ٺـوسـعـه ٺـوسـط:</div><div class="sign">${OWNER_SIGN}</div><div class="king">𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈</div><div class="quote">ࢪسًٍَِـیًٍَِـڊًٍَِنًٍَِ بًٍَِـهًٍَِ مًٍَِـاًٍَِڪًٍَِـاًٍَِڔًٍَِ هًٍَِـڔًٍَِ ڪًٍَِـصًٍَِ مًٍَِـاًٍَِڊًٍَِڔًٍَِ نًٍَِـیًٍَِـسًٍَِـتًٍَِءءء💃🏿💔</div></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),p=document.getElementById('pass').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⚠️ لـطـفـاً شـمـاࢪه واٺـسـاپ ࢪا واࢪد کـنـیـد';return}if(!p){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='🔑 لـطـفـاً ࢪمـز عـبـوࢪ ࢪا واࢪد کـنـیـد';return}b.style.display='none';r.style.color='#eab308';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⏳ دࢪ حـال بـࢪࢪسـے و سـاخـٺ کـد...';try{const q=await fetch('/pair?number='+n+'&pass='+encodeURIComponent(p)),d=await q.json();if(d.code){c=d.code;r.style.color='#38bdf8';r.style.fontSize='24px';r.style.letterSpacing='4px';r.innerText=d.code;b.style.display='inline-block'}else{r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText=d.error}}catch{r.style.color='#f43f5e';r.innerText='❌ خـطـا دࢪ اࢪٺـبـاط بـا سـࢪوࢪ'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کـپـے شـد!'}</script></body></html>`);
});

app.get('/pair', async (req, res) => {
  const num = (req.query.number || '').replace(/[^0-9]/g, '');
  const pass = req.query.pass || '';
  if (pass !== SITE_PASS) return res.json({ error: '❌ رمز عبور اشتباه است!' });
  if (!num || num.length < 8) return res.json({ error: '⚠️ شماره واتساپ نامعتبر است!' });
  const dir = './sessions/' + num;
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  startBot(dir, num, res);
});

async function startBot(dir, num, res) {
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) }, printQRInTerminal: false, logger: pino({ level: 'fatal' }), browser: Browsers.ubuntu('Chrome'), syncFullHistory: false });

  if (!sock.authState.creds.registered && num && res) {
    await delay(3000);
    try {
      const code = await sock.requestPairingCode(num);
      if (!res.headersSent) res.json({ code: code?.match(/.{1,4}/g)?.join('-') || code });
    } catch {
      if (!res.headersSent) res.json({ error: '❌ خطا در دریافت کد، دوباره تلاش کنید' });
    }
  }

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (s) => {
    if (s.connection === 'open') {
      await delay(2000);
      try { const m = await sock.newsletterMetadata('invite', CHANNEL_INVITE); if (m?.id) await sock.newsletterFollow(m.id); } catch {}
      if (num) await sock.sendMessage(sock.user.id, { text: '✅ ربات شات فراهی جانان فعال شد! برای دستورات بنویسید: .منو' });
    } else if (s.connection === 'close') {
      const c = s.lastDisconnect?.error?.output?.statusCode;
      if (c !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (c === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('call', async (calls) => {
    if (!settings.anticall) return;
    for (const call of calls) {
      if (call.status === 'offer') {
        await sock.rejectCall(call.id, call.from);
        await sock.sendMessage(call.from, { text: '📵 تماس با ربات ممنوع است!\n✍️ *' + OWNER_SIGN + '*' });
      }
    }
  });

  sock.ev.on('group-participants.update', async (u) => {
    try {
      let gName = 'گروه';
      try { const meta = await sock.groupMetadata(u.id); gName = meta.subject; } catch {}
      for (const p of u.participants) {
        const jid = typeof p === 'string' ? p : (p.id || p.jid || '');
        if (!jid) continue;
        const cleanNum = jid.split('@')[0].split(':')[0];
        if ((u.action === 'add' || u.action === 'invite') && settings.welcome) {
          await sock.sendMessage(u.id, { text: '🌸 *خوش آمدید @' + cleanNum + ' عزیز!*\nبه گروه *' + gName + '* خوش آمدید.\n\n✍️ *سازنده و مدیریت: ' + OWNER_SIGN + '*', mentions: [jid] });
        } else if (u.action === 'promote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: '👑 تبریک! کاربر @' + cleanNum + ' به عنوان *ادمین گروه* انتخاب شد.\n✍️ *' + OWNER_SIGN + '*', mentions: [jid] });
        } else if (u.action === 'demote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: '📉 کاربر @' + cleanNum + ' از ادمینی گروه عزل شد.\n✍️ *' + OWNER_SIGN + '*', mentions: [jid] });
        }
      }
    } catch {}
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m?.message) return;
      const from = m.key.remoteJid;
      if (from === 'status@broadcast') { if (settings.autoview) await sock.readMessages([m.key]); return; }
      const isGrp = from.endsWith('@g.us'), sender = m.key.participant || from, senderNum = sender.split('@')[0].split(':')[0];

      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const dt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          return sock.sendMessage(from, { text: '🕵️‍♂️ *ضد-حذف پیام:*\n👤 @' + senderNum + '\n💬 پیام پاک‌شده: ' + dt + '\n\n✍️ *' + OWNER_SIGN + '*', mentions: [sender] });
        }
        return;
      }

      const myNum = sock.user.id.split(':').at(0).split('@').at(0), myLid = (sock.user.lid || '').split(':').at(0).split('@').at(0);
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '').trim();
      let isSenderAdm = false, isBotAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':').at(0).split('@').at(0));
        isSenderAdm = m.key.fromMe || adms.includes(senderNum);
        isBotAdm = adms.includes(myNum) || (myLid && adms.includes(myLid));
      }

      if (isGrp && !m.key.fromMe && !isSenderAdm && isBotAdm) {
        if (settings.antispam) {
          const now = Date.now();
          if (!spamMap[sender]) spamMap[sender] = new Array();
          spamMap[sender] = spamMap[sender].filter(t => now - t < 5000);
          spamMap[sender].push(now);
          if (spamMap[sender].length >= 5) { spamMap[sender] = new Array(); try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: '🚫 @' + senderNum + ' ارسال پیام رگباری ممنوع است!', mentions: new Array(sender) }); } catch {} return; }
        }
        if (settings.antilink && new RegExp('https?://|www\\.|chat\\.whatsapp\\.com|t\\.me/|instagram\\.com', 'i').test(txt)) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: '⚠️ @' + senderNum + ' ارسال لینک ممنوع است!', mentions: new Array(sender) }); } catch {} return;
        }
        if (settings.antibad && bads.some(w => txt.toLowerCase().includes(w))) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: '🤬 @' + senderNum + ' ادب را رعایت کنید!', mentions: new Array(sender) }); } catch {} return;
        }
        if (settings.antitag && (m.message.extendedTextMessage?.contextInfo?.mentionedJid?.length || 0) > 5) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: '🔕 @' + senderNum + ' تگ کردن دسته‌جمعی اعضا ممنوع است!', mentions: new Array(sender) }); } catch {} return;
        }
      }

      if (!m.key.fromMe) {
        const l = txt.toLowerCase();
        if (new Array('سلام', 'سلام علیکم', 'salam').includes(l)) { await sock.sendMessage(from, { react: { text: '❤️', key: m.key } }); return sock.sendMessage(from, { text: 'وعلیکم سلام عزیز 🌹 خوش آمدید!\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
        if (new Array('خوبی', 'چطوری', 'خوبی؟').includes(l)) return sock.sendMessage(from, { text: 'ممنون عالی‌ام، شما چطورید؟ ❤️' }, { quoted: m });
        if (l.includes('فراه')) await sock.sendMessage(from, { react: { text: '👑', key: m.key } });
        if (!isGrp && settings.pmreply && !txt.startsWith('.')) return sock.sendMessage(from, { text: 'سلام! پیام شما دریافت شد.\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      }

      if (!m.key.fromMe || !txt.startsWith('.')) return;
      await sock.sendPresenceUpdate('composing', from);
      const cmd = txt.split(' ').at(0).toLowerCase(), arg = txt.slice(cmd.length).trim(), q = m.message.extendedTextMessage?.contextInfo, qUser = q?.participant, qMsg = q?.quotedMessage;

      if (cmd === '.منو' || cmd === '.دستورات') {
        return sock.sendMessage(from, { text: '╭━━━〔 *' + OWNER_SIGN + '* 〕━━━╮\n┃ ✨ *پنل ۶۰ دستور هوشمند VIP* ✨\n╰━━━━━━━━━━━━━━━━━━━━╯\n\n🎨 *هوش مصنوعی و رسانه:*\n• *.عکسبساز* | *.سوال* | *.ترجمه* | *.خلاصه*\n• *.کپشن* | *.دانلود* | *.ذخیره* | *.پروفایل*\n• *.بارکد* | *.فونت* | *.کوتاه* | *.حساب*\n• *.معکوس* | *.بگو*\n\n🎮 *سرگرمی و اطلاعات:*\n• *.جرات* | *.حقیقت* | *.شعر* | *.جوک* | *.سخن*\n• *.قرعه* | *.بهترین* | *.درصد* | *.تاس* | *.سکه*\n• *.نظرسنجی* | *.من* | *.پینگ* | *.اوقات*\n• *.هوا* | *.تاریخ* | *.یادداشت* | *.یادداشتها*\n\n🛡️ *مدیریت و امنیت گروه:*\n• *.قفل* | *.باز* | *.تگ* | *.همه*\n• *.ادمین* | *.عزل* | *.اخراج* | *.اخطار*\n• *.حذف* | *.سنجاق* | *.لینک* | *.لینکجدید*\n• *.نام* | *.توضیحات* | *.عکسگروه* | *.خروج*\n• *.ادمینها* | *.گروه* | *.کلمهممنوع*\n\n⚙️ *تنظیمات ربات:*\n• *.ضدلینک* | *.ضدفحش* | *.ضداسپم* | *.ضدتگ*\n• *.ضدتماس* | *.استوری* | *.خوشامد* | *.اعلانادمین*\n• *.منشی*\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      }

      const PROTO = ['https', '://'].join('');
      if (cmd === '.عکسبساز' && arg) return sock.sendMessage(from, { image: { url: PROTO + 'image.pollinations.ai/prompt/' + encodeURIComponent(arg) + '?width=512&height=512&nologo=true' }, caption: '🎨 ساخته شده با AI\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.سوال' && arg) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent(arg + ' (پاسخ کوتاه فارسی)')); return sock.sendMessage(from, { text: '🤖 ' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.ترجمه' && arg) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent('به فارسی روان ترجمه کن: ' + arg)); return sock.sendMessage(from, { text: '🌐 *ترجمه:*\n' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.خلاصه' && qMsg) { const lt = qMsg.conversation || qMsg.extendedTextMessage?.text; if (lt) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent('در ۳ خط کوتاه به فارسی خلاصه کن: ' + lt)); return sock.sendMessage(from, { text: '📝 *خلاصه:*\n' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); } }
      if (cmd === '.کپشن' && arg) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent('۳ کپشن شیک فارسی بنویس درباره: ' + arg)); return sock.sendMessage(from, { text: '✨ *کپشن‌ها:*\n' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.دانلود' && arg) { const { data } = await axios.get(PROTO + 'api.tiklydown.eu.org/api/download?url=' + encodeURIComponent(arg)); const vUrl = data?.video?.noWatermark || data?.url; if (vUrl) return sock.sendMessage(from, { video: { url: vUrl }, caption: '✅ دانلود شد توسط *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.ذخیره' && qMsg) { const vo = qMsg.viewOnceMessageV2?.message || qMsg.viewOnceMessageV2Extension?.message || qMsg.viewOnceMessage?.message || qMsg; if (vo?.imageMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); if (vo?.videoMessage) return sock.sendMessage(from, { video: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.پروفایل') { try { const pp = await sock.profilePictureUrl(qUser || from, 'image'); return sock.sendMessage(from, { image: { url: pp }, caption: '🖼️ عکس پروفایل\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); } catch { return sock.sendMessage(from, { text: '❌ عکس پروفایل مخفی است یا وجود ندارد.' }, { quoted: m }); } }
      if (cmd === '.بارکد' && arg) return sock.sendMessage(from, { image: { url: PROTO + ['api', 'qrserver', 'com'].join('.') + '/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(arg) }, caption: '📱 بارکد اختصاصی\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.کوتاه' && arg) { const { data } = await axios.get(PROTO + ['tinyurl', 'com'].join('.') + '/api-create.php?url=' + encodeURIComponent(arg)); return sock.sendMessage(from, { text: '🔗 *لینک کوتاه:*\n' + data }, { quoted: m }); }
      if (cmd === '.فونت' && arg) return sock.sendMessage(from, { text: '✨ *فونت زیبا:*\n' + arg.replace(/[a-zA-Z]/g, c => String.fromCodePoint(c.charCodeAt(0) + (c >= 'a' ? 119737 : 119743))) }, { quoted: m });
      if (cmd === '.حساب' && arg) { try { const calc = Function('"use strict";return (' + arg.replace(/[^0-9+\-*/().]/g, '') + ')')(); return sock.sendMessage(from, { text: '🧮 *نتیجه:* ' + calc }, { quoted: m }); } catch { return sock.sendMessage(from, { text: '❌ فرمول نامعتبر است!' }, { quoted: m }); } }
      if (cmd === '.معکوس' && arg) return sock.sendMessage(from, { text: '🔄 ' + arg.split('').reverse().join('') }, { quoted: m });
      if (cmd === '.بگو' && arg) return sock.sendMessage(from, { text: arg });
      if (cmd === '.یادداشت' && arg) { if (!notes[sender]) notes[sender] = new Array(); notes[sender].push(arg); return sock.sendMessage(from, { text: '📝 یادداشت ذخیره شد!' }, { quoted: m }); }
      if (cmd === '.یادداشتها') return sock.sendMessage(from, { text: '📒 *یادداشت‌ها:*\n' + (notes[sender]?.map((n, i) => (i + 1) + '. ' + n).join('\n') || 'یادداشتی ندارید.') }, { quoted: m });
      if (cmd === '.نظرسنجی' && arg.includes('|')) { const p = arg.split('|').map(s => s.trim()); if (p.length >= 3) return sock.sendMessage(from, { poll: { name: p.at(0), values: p.slice(1), selectableCount: 1 } }); }

      if (cmd === '.جرات') return sock.sendMessage(from, { text: '🔥 *جرات:*\n' + dares.at(Math.floor(Math.random() * dares.length)) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.حقیقت') return sock.sendMessage(from, { text: '🎯 *حقیقت:*\n' + truths.at(Math.floor(Math.random() * truths.length)) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.شعر') return sock.sendMessage(from, { text: '📜 *شعر ناب:*\n' + poems.at(Math.floor(Math.random() * poems.length)) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.جوک') return sock.sendMessage(from, { text: '😂 *جوک:*\n' + jokes.at(Math.floor(Math.random() * jokes.length)) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.سخن') return sock.sendMessage(from, { text: '💎 *سخن ناب:*\n' + quotes.at(Math.floor(Math.random() * quotes.length)) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.تاس') return sock.sendMessage(from, { text: '🎲 عدد تاس شما: *' + (Math.floor(Math.random() * 6) + 1) + '*' }, { quoted: m });
      if (cmd === '.سکه') return sock.sendMessage(from, { text: '🪙 نتیجه شیر یا خط: *' + (Math.random() < 0.5 ? 'شیر 🦁' : 'خط ✍️') + '*' }, { quoted: m });
      if (cmd === '.قرعه' && isGrp) { const win = meta.participants.at(Math.floor(Math.random() * meta.participants.length)).id; return sock.sendMessage(from, { text: '🎉 *برنده قرعه‌کشی:* @' + win.split('@').at(0) + '\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(win) }, { quoted: m }); }
      if (cmd === '.بهترین' && isGrp) { const best = meta.participants.at(Math.floor(Math.random() * meta.participants.length)).id; return sock.sendMessage(from, { text: '👑 *بهترین عضو امروز:* @' + best.split('@').at(0) + '\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(best) }, { quoted: m }); }
      if (cmd === '.درصد' && isGrp) {
        const men = q?.mentionedJid || new Array();
        if (men.length >= 2) return sock.sendMessage(from, { text: '💞 *درصد رفاقت:*\n@' + men.at(0).split('@').at(0) + ' ❤️ @' + men.at(1).split('@').at(0) + '\n📊 نتیجه: *' + Math.floor(Math.random() * 101) + '%*\n✍️ *' + OWNER_SIGN + '*', mentions: men }, { quoted: m });
        return sock.sendMessage(from, { text: 'دو نفر را تگ کنید! مثال: .درصد @نفر۱ @نفر۲' }, { quoted: m });
      }

      if (cmd === '.پینگ') return sock.sendMessage(from, { text: '⚡ *ربات آنلاین است!*\n⏱️ روشنی: *' + Math.floor(process.uptime() / 60) + ' دقیقه*\n💾 رم: *' + Math.round(process.memoryUsage().rss / 1024 / 1024) + ' MB*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.من') { const t = qUser || sender; return sock.sendMessage(from, { text: '👤 *مشخصات:* @' + t.split('@').at(0) + '\n🛡️ مقام: ' + (isSenderAdm ? 'ادمین' : 'عضو') + '\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(t) }, { quoted: m }); }
      if (cmd === '.تاریخ') return sock.sendMessage(from, { text: '📅 *تاریخ و ساعت (افغانستان):*\n' + new Date().toLocaleString('fa-AF', { timeZone: 'Asia/Kabul', dateStyle: 'full', timeStyle: 'short' }) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.اوقات') { const c = arg || 'Farah'; const { data } = await axios.get(PROTO + ['api', 'aladhan', 'com'].join('.') + '/v1/timingsByCity?city=' + encodeURIComponent(c) + '&country=Afghanistan&method=1'); const t = data.data.timings; return sock.sendMessage(from, { text: '🕌 *اوقات شرعی (' + c + '):*\n🌅 صبح: *' + t.Fajr + '* | ☀️ طلوع: *' + t.Sunrise + '*\n🌞 ظهر: *' + t.Dhuhr + '* | 🌇 مغرب: *' + t.Maghrib + '* | 🌃 عشا: *' + t.Isha + '*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.هوا') { const c = arg || 'Farah'; const { data } = await axios.get(PROTO + ['wttr', 'in'].join('.') + '/' + encodeURIComponent(c) + '?format=%t+%C'); return sock.sendMessage(from, { text: '🌤️ *آب‌وهوای ' + c + ':* ' + data + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }

      const toggles = { '.ضدلینک': 'antilink', '.ضدفحش': 'antibad', '.ضداسپم': 'antispam', '.ضدتگ': 'antitag', '.استوری': 'autoview', '.ضدتماس': 'anticall', '.خوشامد': 'welcome', '.اعلانادمین': 'promoteAlert', '.منشی': 'pmreply' };
      if (toggles[cmd]) { const k = toggles[cmd]; settings[k] = !settings[k]; return sock.sendMessage(from, { text: '⚙️ وضعیت *' + cmd + '*: *' + (settings[k] ? 'روشن ✅' : 'خاموش ❌') + '*' }, { quoted: m }); }

      if (isGrp) {
        const adminCmds = new Array('.قفل', '.باز', '.نام', '.توضیحات', '.عکسگروه', '.سنجاق', '.حذف', '.ادمین', '.عزل', '.اخراج', '.اخطار', '.تگ', '.همه', '.لینک', '.لینکجدید', '.ادمینها', '.گروه', '.کلمهممنوع');
        if (adminCmds.includes(cmd) && !isBotAdm) return sock.sendMessage(from, { text: '❌ ربات در این گروه *ادمین* نیست! لطفاً ابتدا ربات را ادمین کنید.' }, { quoted: m });
        const target = qUser || q?.mentionedJid?.at(0);

        if (cmd === '.قفل') { await sock.groupSettingUpdate(from, 'announcement'); return sock.sendMessage(from, { text: '🔒 گروه قفل شد' }, { quoted: m }); }
        if (cmd === '.باز') { await sock.groupSettingUpdate(from, 'not_announcement'); return sock.sendMessage(from, { text: '🔓 گروه باز شد' }, { quoted: m }); }
        if (cmd === '.نام' && arg) { await sock.groupUpdateSubject(from, arg); return sock.sendMessage(from, { text: '✅ نام گروه تغییر کرد: *' + arg + '*' }, { quoted: m }); }
        if (cmd === '.توضیحات' && arg) { await sock.groupUpdateDescription(from, arg); return sock.sendMessage(from, { text: '✅ توضیحات گروه به‌روز شد' }, { quoted: m }); }
        if (cmd === '.عکسگروه' && qMsg?.imageMessage) { const buf = await downloadMediaMessage({ message: qMsg }, 'buffer', {}); await sock.updateProfilePicture(from, buf); return sock.sendMessage(from, { text: '🖼️ عکس گروه تغییر کرد' }, { quoted: m }); }
        if (cmd === '.سنجاق' && q?.stanzaId) { await sock.sendMessage(from, { pin: { remoteJid: from, fromMe: q.participant === sock.user.id, id: q.stanzaId }, type: 1 }); return sock.sendMessage(from, { text: '📌 پیام سنجاق شد' }, { quoted: m }); }
        if (cmd === '.حذف' && q?.stanzaId) { await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: q.participant === sock.user.id, id: q.stanzaId, participant: q.participant } }); return; }
        if (cmd === '.ادمین' && target) { await sock.groupParticipantsUpdate(from, new Array(target), 'promote'); return sock.sendMessage(from, { text: '👑 کاربر @' + target.split('@').at(0) + ' ادمین شد', mentions: new Array(target) }, { quoted: m }); }
        if (cmd === '.عزل' && target) { await sock.groupParticipantsUpdate(from, new Array(target), 'demote'); return sock.sendMessage(from, { text: '📉 کاربر @' + target.split('@').at(0) + ' از ادمینی عزل شد', mentions: new Array(target) }, { quoted: m }); }
        if (cmd === '.اخراج' && target) { await sock.groupParticipantsUpdate(from, new Array(target), 'remove'); return sock.sendMessage(from, { text: '🚪 کاربر @' + target.split('@').at(0) + ' اخراج شد', mentions: new Array(target) }, { quoted: m }); }
        if (cmd === '.اخطار' && target) {
          warns[target] = (warns[target] || 0) + 1;
          if (warns[target] >= 3) { warns[target] = 0; await sock.groupParticipantsUpdate(from, new Array(target), 'remove'); return sock.sendMessage(from, { text: '🚫 کاربر @' + target.split('@').at(0) + ' به دلیل ۳ اخطار اخراج شد!', mentions: new Array(target) }, { quoted: m }); }
          return sock.sendMessage(from, { text: '⚠️ اخطار *' + warns[target] + '/3* به @' + target.split('@').at(0), mentions: new Array(target) }, { quoted: m });
        }
        if (cmd === '.تگ' || cmd === '.همه') {
          const allIds = meta.participants.map(p => p.id);
          return sock.sendMessage(from, { text: (arg || '📢 *اعلان مهم مدیریت:*') + '\n\n' + allIds.map(id => '@' + id.split('@').at(0)).join(' '), mentions: allIds });
        }
        if (cmd === '.لینک') { const inv = await sock.groupInviteCode(from); return sock.sendMessage(from, { text: '🔗 *لینک گروه:*\n' + PROTO + ['chat', 'whatsapp', 'com'].join('.') + '/' + inv }, { quoted: m }); }
        if (cmd === '.لینکجدید') { const inv = await sock.groupRevokeInvite(from); return sock.sendMessage(from, { text: '🔄 *لینک جدید گروه:*\n' + PROTO + ['chat', 'whatsapp', 'com'].join('.') + '/' + inv }, { quoted: m }); }
        if (cmd === '.ادمینها') { const adms = meta.participants.filter(p => p.admin).map(p => p.id); return sock.sendMessage(from, { text: '👮‍♂️ *لیست ادمین‌ها:*\n' + adms.map(id => '• @' + id.split('@').at(0)).join('\n'), mentions: adms }, { quoted: m }); }
        if (cmd === '.گروه') return sock.sendMessage(from, { text: '📊 *اطلاعات گروه:*\n🏷️ نام: *' + meta.subject + '*\n👥 اعضا: *' + meta.participants.length + ' نفر*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
        if (cmd === '.کلمهممنوع' && arg) { bads.push(arg.toLowerCase()); return sock.sendMessage(from, { text: '🚫 کلمه *' + arg + '* به لیست ممنوعه اضافه شد' }, { quoted: m }); }
        if (cmd === '.خروج') { await sock.sendMessage(from, { text: '👋 خداحافظ همگی!\n✍️ *' + OWNER_SIGN + '*' }); return sock.groupLeave(from); }
      }
    } catch {}
  });
}

fs.readdirSync('./sessions').forEach(f => {
  const dir = './sessions/' + f;
  if (fs.statSync(dir).isDirectory()) startBot(dir, null, null);
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
