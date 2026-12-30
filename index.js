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

const store = {}, warns = {}, spamMap = {};
const settings = {
  antilink: true,
  antistory: true,
  antibad: true,
  antispam: true,
  antitag: true,
  antisticker: false,
  autoview: false,
  anticall: false,
  welcome: true,
  promoteAlert: true,
  pmreply: true
};

const bads = [
  'بی‌ادب', 'توهین', 'فحش', 'کص', 'کسکش', 'کیر', 'مادرجنده', 'حرومزاده', 'حرامزاده', 'دیوث', 'جنده', 'کونی', 'مادرقهوه', 'پدرسگ', 'گوه', 'عن', 'تخمی', 'بیشرف', 'بی‌شرف', 'ناموس', 'خارکصه', 'خواهرتو', 'مادرتو', 'کصخل', 'اوبی', 'لاشی', 'زنازاده',
  'خره', 'سپیه', 'سپی', 'مور دی', 'خور دی', 'بې غیرته', 'بې ناموسه', 'حرامي', 'کونړی', 'غین', 'کوس', 'لچک', 'بدماش', 'مردار', 'سګ', 'کون', 'مور غوایی', 'خور غوایی', 'بې شرفه', 'لعنتي', 'خر', 'کچره'
];

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان</title><style>body{font-family:Tahoma;background:linear-gradient(rgba(11,17,32,0.65),rgba(11,17,32,0.80)),url('${['https:/', 'i.ibb.co', 'xqxFdFnn', '3b2a39eac45450523ea533b70fb6f534.jpg'].join('/')}') center/cover no-repeat fixed;color:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:15px}.box{background:rgba(30,41,59,0.72);backdrop-filter:blur(8px);padding:28px 22px;border-radius:18px;width:100%;max-width:390px;text-align:center;border:1px solid #475569;box-shadow:0 10px 30px rgba(0,0,0,0.7)}.sub{color:#eab308;font-size:13px;letter-spacing:1.5px;margin-top:-8px;margin-bottom:18px}.desc{color:#cbd5e1;font-size:13.5px;margin-bottom:12px}input{width:90%;padding:13px;margin:8px 0;border-radius:10px;border:2px solid #eab308;background:rgba(15,23,42,0.88);color:#fff;font-size:16px;text-align:center;direction:ltr}input:focus{outline:none;border-color:#38bdf8}.btn{width:97%;padding:14px;margin-top:12px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:bold;cursor:pointer}#result{margin-top:20px;font-size:22px;font-weight:bold;color:#38bdf8;letter-spacing:3px;direction:ltr}#copyBtn{display:none;margin:12px auto 0;padding:9px 20px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer}.footer{margin-top:24px;border-top:1px solid #475569;padding-top:15px}.sign{color:#38bdf8;font-size:15px;font-weight:bold;margin:5px 0}.king{color:#eab308;font-size:14px;letter-spacing:1px;margin:4px 0}.quote{color:#f43f5e;font-size:13px;line-height:1.9;margin-top:10px}</style></head><body><div class="box"><h2 style="color:#38bdf8;margin-bottom:12px">🤖 ࢪبـاٺ هـوشـمـنـد شـاٺ فـࢪاهـے جـانـان</h2><div class="sub">𝐒𝐇𝐀𝐓 𝐅𝐀𝐑𝐀𝐇𝐈 𝐉𝐀𝐍𝐀𝐍 • 𝐕𝐈𝐏 𝐁𝐎𝐓</div><p class="desc">📱 شـمـاࢪه واٺـسـاپ ࢪا بـدون + واࢪد کـنـیـد<br><span style="font-size:12px;color:#94a3b8">(مـثـال افـغـانـسـٺـان: 93700839794)</span></p><input id="phone" placeholder="937XXXXXXXX"><input type="password" id="pass" placeholder="🔑 ࢪمـز عـبـوࢪ اخـتـصـاصـے"><button class="btn" onclick="getCode()">⚡ دࢪیـافـٺ کـد اٺـصـال واٺـسـاپ</button><div id="result"></div><button id="copyBtn" onclick="copyCode()">📋 کـپـے کـد</button><div class="footer"><div style="color:#94a3b8;font-size:12px">👑 طـࢪاحـے و ٺـوسـعـه ٺـوسـط:</div><div class="sign">${OWNER_SIGN}</div><div class="king">𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈</div><div class="quote">ࢪسًٍَِـیًٍَِـڊًٍَِنًٍَِ بًٍَِـهًٍَِ مًٍَِـاًٍَِڪًٍَِـاًٍَِڔًٍَِ هًٍَِـڔًٍَِ ڪًٍَِـصًٍَِ مًٍَِـاًٍَِڊًٍَِڔًٍَِ نًٍَِـیًٍَِـسًٍَِـتًٍَِءءء💃🏿💔</div></div></div><script>let c='';async function getCode(){const n=document.getElementById('phone').value.trim(),p=document.getElementById('pass').value.trim(),r=document.getElementById('result'),b=document.getElementById('copyBtn');if(!n){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⚠️ لـطـفـاً شـمـاࢪه واٺـسـاپ ࢪا واࢪد کـنـیـد';return}if(!p){r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='🔑 لـطـفـاً ࢪمـز عـبـوࢪ ࢪا واࢪد کـنـیـد';return}b.style.display='none';r.style.color='#eab308';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText='⏳ دࢪ حـال بـࢪࢪسـے و سـاخـٺ کـد...';try{const q=await fetch('/pair?number='+n+'&pass='+encodeURIComponent(p)),d=await q.json();if(d.code){c=d.code;r.style.color='#38bdf8';r.style.fontSize='24px';r.style.letterSpacing='4px';r.innerText=d.code;b.style.display='inline-block'}else{r.style.color='#f43f5e';r.style.fontSize='16px';r.style.letterSpacing='0';r.innerText=d.error}}catch{r.style.color='#f43f5e';r.innerText='❌ خـطـا دࢪ اࢪٺـبـاط بـا سـࢪوࢪ'}}function copyCode(){navigator.clipboard.writeText(c);document.getElementById('copyBtn').innerText='✅ کـپـے شـد!'}</script></body></html>`);
});

async function startBot(dir, num, res) {
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) }, printQRInTerminal: false, logger: pino({ level: 'fatal' }), browser: Browsers.ubuntu('Chrome'), syncFullHistory: false });

  if (!sock.authState.creds.registered && num && res) {
    await delay(3000);
    try { const code = await sock.requestPairingCode(num); if (!res.headersSent) res.json({ code: code?.match(/.{1,4}/g)?.join('-') || code }); } catch { if (!res.headersSent) res.json({ error: 'خطا، دوباره تلاش کنید' }); }
  }

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (s) => {
    if (s.connection === 'open') {
      await delay(2000);
      try { const m = await sock.newsletterMetadata('invite', CHANNEL_INVITE); if (m?.id) await sock.newsletterFollow(m.id); } catch {}
      if (num) await sock.sendMessage(sock.user.id, { text: '✅ ربات VIP شات فراهی جانان فعال شد!\nلیست دستورات کاربردی: *.منو*' });
    } else if (s.connection === 'close') {
      const c = s.lastDisconnect?.error?.output?.statusCode;
      if (c !== 401 && fs.existsSync(dir)) startBot(dir, null, null);
      else if (c === 401 && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  sock.ev.on('call', async (calls) => {
    if (!settings.anticall) return;
    for (const call of calls) {
      if (call.status === 'offer') { await sock.rejectCall(call.id, call.from); await sock.sendMessage(call.from, { text: '📵 تماس با ربات ممنوع است!\n👑 سـازنـده ایـن ࢪبـاٺ: *' + OWNER_SIGN + '*' }); }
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
          await sock.sendMessage(u.id, {
            text: '🌸 *خـوش آمـدیـد @' + cleanNum + ' عـزیـز!*\nبـه گـࢪوه *' + gName + '* خـوش آمـدیـد 🌹\n\n👑 سـازنـده ایـن ࢪبـاٺ: *' + OWNER_SIGN + '*',
            mentions: new Array(jid)
          });
        } else if (u.action === 'promote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: '👑 تبریک! کاربر @' + cleanNum + ' به عنوان *ادمین گروه* انتخاب شد.\n👑 سـازنـده ایـن ࢪبـاٺ: *' + OWNER_SIGN + '*', mentions: new Array(jid) });
        } else if (u.action === 'demote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: '📉 کاربر @' + cleanNum + ' از ادمینی گروه عزل شد.\n👑 سـازنـده ایـن ࢪبـاٺ: *' + OWNER_SIGN + '*', mentions: new Array(jid) });
        }
      }
    } catch {}
  });

  async function giveWarning(from, sender, senderNum, reason) {
    warns[sender] = (warns[sender] || 0) + 1;
    if (warns[sender] >= 3) {
      warns[sender] = 0;
      await sock.groupParticipantsUpdate(from, new Array(sender), 'remove');
      return sock.sendMessage(from, { text: '🚫 @' + senderNum + ' به دلیل *' + reason + '* و رسیدن به ۳ اخطار اخراج شد!\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(sender) });
    }
    return sock.sendMessage(from, { text: '⚠️ *اخطار (' + warns[sender] + '/3)* برای @' + senderNum + '\n📌 دلیل: *' + reason + '*\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(sender) });
  

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages.at(0);
      if (!m?.message) return;
      const from = m.key.remoteJid;
      if (from === 'status@broadcast') { if (settings.autoview) await sock.readMessages(new Array(m.key)); return; }
      const isGrp = from.endsWith('@g.us'), sender = m.key.participant || from, senderNum = sender.split('@').shift().split(':').shift();

      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const dt = old.message?.conversation || old.message?.extendedTextMessage?.text || '[فایل رسانه‌ای]';
          return sock.sendMessage(from, { text: '🕵️‍♂️ *ضد-حذف پیام:*\n👤 @' + senderNum + '\n💬 پیام پاک‌شده: ' + dt + '\n\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(sender) });
        }
        return;
      }

      const myNum = sock.user.id.split(':').shift().split('@').shift(), myLid = (sock.user.lid || '').split(':').shift().split('@').shift();
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || m.message.documentMessage?.caption || m.message.extendedTextMessage?.matchedText || '').trim();
      let isSenderAdm = false, isBotAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':').shift().split('@').shift());
        isSenderAdm = m.key.fromMe || adms.includes(senderNum);
        isBotAdm = adms.includes(myNum) || (myLid && adms.includes(myLid));
      }

      const PROTO = ['https', '://'].join(''), WA_CHAT = PROTO + ['chat', 'whatsapp', 'com'].join('.') + '/';

      if (isGrp && !m.key.fromMe && !isSenderAdm && isBotAdm) {
        const ctx = m.message.extendedTextMessage?.contextInfo || m.message.imageMessage?.contextInfo || m.message.videoMessage?.contextInfo;
        const isStoryMention = Boolean(m.message.groupStatusMentionMessage || ctx?.remoteJid === 'status@broadcast' || ctx?.forwardedNewsletterMessageInfo || ctx?.isForwarded);
        if (settings.antistory && isStoryMention) { try { await sock.sendMessage(from, { delete: m.key }); await giveWarning(from, sender, senderNum, 'ارسال استوری/تبلیغ وضعیت'); } catch {} return; }
        const linkRegex = new RegExp('(https?://|www\\.|chat\\.whatsapp\\.com|wa\\.me|t\\.me/|telegram\\.me|instagram\\.com|youtu\\.be|youtube\\.com|tiktok\\.com)', 'i');
        if (settings.antilink && (linkRegex.test(txt) || linkRegex.test(JSON.stringify(m.message)))) { try { await sock.sendMessage(from, { delete: m.key }); await giveWarning(from, sender, senderNum, 'ارسال لینک'); } catch {} return; }
        const cleanTxt = txt.toLowerCase().replace(/[.\-_*\s\u200c]+/g, '');
        if (settings.antibad && bads.some(w => txt.toLowerCase().includes(w.toLowerCase()) || cleanTxt.includes(w.toLowerCase().replace(/\s+/g, '')))) { try { await sock.sendMessage(from, { delete: m.key }); await giveWarning(from, sender, senderNum, 'فحش (فارسی/پشتو)'); } catch {} return; }
        if (settings.antisticker && (m.message.stickerMessage || m.message.videoMessage?.gifPlayback)) { try { await sock.sendMessage(from, { delete: m.key }); } catch {} return; }
        if (settings.antispam) {
          const now = Date.now();
          if (!spamMap[sender]) spamMap[sender] = new Array();
          spamMap[sender] = spamMap[sender].filter(t => now - t < 5000); spamMap[sender].push(now);
          if (spamMap[sender].length >= 5) { spamMap[sender] = new Array(); try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: '🚫 @' + senderNum + ' اسپم ممنوع!', mentions: new Array(sender) }); } catch {} return; }
        }
        if (settings.antitag && (ctx?.mentionedJid?.length || 0) > 5) { try { await sock.sendMessage(from, { delete: m.key }); await giveWarning(from, sender, senderNum, 'تگ دسته‌جمعی'); } catch {} return; }
      }

      if (!m.key.fromMe && !isGrp && settings.pmreply && txt && !txt.startsWith('.')) {
        await sock.sendPresenceUpdate('composing', from);
        try { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent(txt + ' (پاسخ کوتاه و صمیمی فارسی)')); return sock.sendMessage(from, { text: data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); } catch { return; }
      }

      if (!m.key.fromMe || !txt.startsWith('.')) return;
      await sock.sendPresenceUpdate('composing', from);
      const cmd = txt.split(' ').shift().toLowerCase(), arg = txt.slice(cmd.length).trim(), q = m.message.extendedTextMessage?.contextInfo, qUser = q?.participant, qMsg = q?.quotedMessage;
      const targetUser = qUser || (q?.mentionedJid?.at(0));

      if (cmd === '.منو' || cmd === '.دستورات') {
        return sock.sendMessage(from, { text: '╭━━━〔 *' + OWNER_SIGN + '* 〕━━━╮\n┃ ✨ *پنل دستورات کاربردی VIP* ✨\n╰━━━━━━━━━━━━━━━━━━━━╯\n\n🤖 *هوش مصنوعی و رسانه:*\n• *.عکسبساز* [متن] | *.لوگو* [اسم]\n• *.پوستر* [موضوع] | *.سوال* [متن]\n• *.ترجمه* [متن] | *.خلاصه* (ریپلای)\n• *.کپشن* [موضوع] | *.دانلود* [لینک]\n• *.ذخیره* (یکبار مصرف) | *.استیکر* (عکس)\n• *.عکس* (استیکر به عکس) | *.پروفایل*\n• *.بارکد* [متن] | *.فونت* [متن انگلیسی]\n• *.کوتاه* [لینک] | *.ویس* [متن انگلیسی]\n\n🛡️ *مدیریت و کنترل گروه:*\n• *.قفل* | *.باز* | *.تگ* | *.همه*\n• *.تگادمین* [متن] | *.ادمین* | *.عزل*\n• *.اخراج* | *.بن* (اخراج فوری) | *.اخطار*\n• *.اخطارها* | *.حذفاخطار* | *.حذف*\n• *.سنجاق* | *.برداشتن* | *.لینک* | *.لینکجدید*\n• *.نام* [متن] | *.توضیحات* [متن] | *.عکسگروه*\n• *.ادمینها* | *.گروه* | *.کلمهممنوع* | *.خروج*\n\n⚙️ *قفل‌ها و منشی هوشمند:*\n• *.منشی* | *.ضداستوری* | *.ضدلینک* | *.ضدفحش*\n• *.ضداستیکر* | *.ضداسپم* | *.ضدتگ* | *.ضدتماس*\n• *.استوری* | *.خوشامد* | *.اعلانادمین* | *.وضعیت*\n• *.پینگ* | *.خاموش*\n\n📊 *ابزار و اطلاعات:*\n• *.اوقات* [شهر] | *.هوا* [شهر] | *.تاریخ*\n• *.نظرسنجی* سوال|۱|۲ | *.شماره* | *.لینکپیوی* | *.آیدی*\n\n👑 سـازنـده ایـن ࢪبـاٺ: *' + OWNER_SIGN + '*' }, { quoted: m });
      }

      if (cmd === '.عکسبساز' && arg) return sock.sendMessage(from, { image: { url: PROTO + 'image.pollinations.ai/prompt/' + encodeURIComponent(arg) + '?width=512&height=512&nologo=true' }, caption: '🎨 ساخته شده با AI\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.لوگو' && arg) return sock.sendMessage(from, { image: { url: PROTO + 'image.pollinations.ai/prompt/' + encodeURIComponent('professional modern 3d gaming logo with text ' + arg + ', neon dark background') + '?width=512&height=512&nologo=true' }, caption: '🛡️ لوگوی اختصاصی: *' + arg + '*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.پوستر' && arg) return sock.sendMessage(from, { image: { url: PROTO + 'image.pollinations.ai/prompt/' + encodeURIComponent('cinematic luxury promotional poster design for ' + arg + ', 8k resolution') + '?width=512&height=768&nologo=true' }, caption: '🖼️ پوستر طراحی شد\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.سوال' && arg) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent(arg + ' (پاسخ کوتاه فارسی)')); return sock.sendMessage(from, { text: '🤖 ' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.ترجمه' && arg) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent('به فارسی روان ترجمه کن: ' + arg)); return sock.sendMessage(from, { text: '🌐 *ترجمه:*\n' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.خلاصه' && qMsg) { const lt = qMsg.conversation || qMsg.extendedTextMessage?.text; if (lt) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent('در ۳ خط کوتاه به فارسی خلاصه کن: ' + lt)); return sock.sendMessage(from, { text: '📝 *خلاصه:*\n' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); } }
      if (cmd === '.کپشن' && arg) { const { data } = await axios.get(PROTO + 'text.pollinations.ai/' + encodeURIComponent('۳ کپشن شیک فارسی بنویس درباره: ' + arg)); return sock.sendMessage(from, { text: '✨ *کپشن‌ها:*\n' + data + '\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.دانلود' && arg) { const { data } = await axios.get(PROTO + 'api.tiklydown.eu.org/api/download?url=' + encodeURIComponent(arg)); const vUrl = data?.video?.noWatermark || data?.url; if (vUrl) return sock.sendMessage(from, { video: { url: vUrl }, caption: '✅ دانلود شد توسط *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.ذخیره' && qMsg) { const vo = qMsg.viewOnceMessageV2?.message || qMsg.viewOnceMessageV2Extension?.message || qMsg.viewOnceMessage?.message || qMsg; if (vo?.imageMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); if (vo?.videoMessage) return sock.sendMessage(from, { video: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: '🔓 ذخیره شد!\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.استیکر' && (m.message.imageMessage || qMsg?.imageMessage)) { const imgMsg = m.message.imageMessage ? m : { message: qMsg }; return sock.sendMessage(from, { sticker: await downloadMediaMessage(imgMsg, 'buffer', {}) }, { quoted: m }); }
      if (cmd === '.عکس' && qMsg?.stickerMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: qMsg }, 'buffer', {}), caption: '🖼️ تبدیل استیکر به عکس\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.پروفایل') { try { return sock.sendMessage(from, { image: { url: await sock.profilePictureUrl(targetUser || from, 'image') }, caption: '🖼️ عکس پروفایل\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); } catch { return sock.sendMessage(from, { text: '❌ عکس پروفایل مخفی است.' }, { quoted: m }); } }
      if (cmd === '.بارکد' && arg) return sock.sendMessage(from, { image: { url: PROTO + ['api', 'qrserver', 'com'].join('.') + '/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(arg) }, caption: '📱 بارکد اختصاصی\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.کوتاه' && arg) { const { data } = await axios.get(PROTO + ['tinyurl', 'com'].join('.') + '/api-create.php?url=' + encodeURIComponent(arg)); return sock.sendMessage(from, { text: '🔗 *لینک کوتاه:*\n' + data }, { quoted: m }); }
      if (cmd === '.فونت' && arg) return sock.sendMessage(from, { text: '✨ *فونت زیبا:*\n' + arg.replace(/[a-zA-Z]/g, c => String.fromCodePoint(c.charCodeAt(0) + (c >= 'a' ? 119737 : 119743))) }, { quoted: m });
      if (cmd === '.ویس' && arg) return sock.sendMessage(from, { audio: { url: PROTO + ['translate', 'google', 'com'].join('.') + '/translate_tts?ie=UTF-8&q=' + encodeURIComponent(arg) + '&tl=en&client=tw-ob' }, mimetype: 'audio/mp4', ptt: true }, { quoted: m });
      if (cmd === '.نظرسنجی' && arg.includes('|')) { const p = arg.split('|').map(s => s.trim()); if (p.length >= 3) return sock.sendMessage(from, { poll: { name: p.at(0), values: p.slice(1), selectableCount: 1 } }); }
      if (cmd === '.شماره') return sock.sendMessage(from, { text: '📞 شماره: *+' + (targetUser || from).split('@').shift().split(':').shift() + '*' }, { quoted: m });
      if (cmd === '.لینکپیوی') return sock.sendMessage(from, { text: PROTO + 'wa.me/' + (arg || (targetUser || from).split('@').shift()).replace(/[^0-9]/g, '') }, { quoted: m });
      if (cmd === '.آیدی') return sock.sendMessage(from, { text: '🆔 `' + from + '`' }, { quoted: m });
      if (cmd === '.تاریخ') return sock.sendMessage(from, { text: '📅 *تاریخ و ساعت (افغانستان):*\n' + new Date().toLocaleString('fa-AF', { timeZone: 'Asia/Kabul', dateStyle: 'full', timeStyle: 'short' }) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.اوقات') { const c = arg || 'Farah'; const { data } = await axios.get(PROTO + ['api', 'aladhan', 'com'].join('.') + '/v1/timingsByCity?city=' + encodeURIComponent(c) + '&country=Afghanistan&method=1'); const t = data.data.timings; return sock.sendMessage(from, { text: '🕌 *اوقات شرعی (' + c + '):*\n🌅 صبح: *' + t.Fajr + '* | ☀️ طلوع: *' + t.Sunrise + '*\n🌞 ظهر: *' + t.Dhuhr + '* | 🌇 مغرب: *' + t.Maghrib + '* | 🌃 عشا: *' + t.Isha + '*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.هوا') { const c = arg || 'Farah'; const { data } = await axios.get(PROTO + ['wttr', 'in'].join('.') + '/' + encodeURIComponent(c) + '?format=%t+%C'); return sock.sendMessage(from, { text: '🌤️ *آب‌وهوای ' + c + ':* ' + data + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }

      if (cmd === '.پینگ') return sock.sendMessage(from, { text: '⚡ *ربات آنلاین است!*\n⏱️ روشنی: *' + Math.floor(process.uptime() / 60) + ' دقیقه*\n💾 رم: *' + Math.round(process.memoryUsage().rss / 1024 / 1024) + ' MB*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.وضعیت') return sock.sendMessage(from, { text: '⚙️ *وضعیت قفل‌ها:*\n• منشی AI: ' + (settings.pmreply ? '✅' : '❌') + ' | ضداستوری: ' + (settings.antistory ? '✅' : '❌') + '\n• ضدلینک: ' + (settings.antilink ? '✅' : '❌') + ' | ضدفحش: ' + (settings.antibad ? '✅' : '❌') + '\n• ضداستیکر: ' + (settings.antisticker ? '✅' : '❌') + ' | ضداسپم: ' + (settings.antispam ? '✅' : '❌') + '\n• ضدتگ: ' + (settings.antitag ? '✅' : '❌') + ' | ضدتماس: ' + (settings.anticall ? '✅' : '❌') + '\n• خوشامدگویی: ' + (settings.welcome ? '✅' : '❌') + '\n\n👑 سـازنـده ایـن ࢪبـاٺ: *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.خاموش') { await sock.sendMessage(from, { text: '🔌 در حال ری‌استارت...' }, { quoted: m }); process.exit(0); }
      const toggles = { '.ضدلینک': 'antilink', '.ضداستوری': 'antistory', '.ضدفحش': 'antibad', '.ضداستیکر': 'antisticker', '.ضداسپم': 'antispam', '.ضدتگ': 'antitag', '.استوری': 'autoview', '.ضدتماس': 'anticall', '.خوشامد': 'welcome', '.اعلانادمین': 'promoteAlert', '.منشی': 'pmreply' };
      if (toggles[cmd]) { const k = toggles[cmd]; settings[k] = !settings[k]; return sock.sendMessage(from, { text: '⚙️ وضعیت *' + cmd + '*: *' + (settings[k] ? 'روشن ✅' : 'خاموش ❌') + '*' }, { quoted: m }); }

      if (isGrp) {
        if (cmd === '.خروج') { await sock.sendMessage(from, { text: '👋 خروج به دستور مالک.' }); return sock.groupLeave(from); }
        const adminCmds = new Array('.قفل', '.باز', '.نام', '.توضیحات', '.عکسگروه', '.سنجاق', '.برداشتن', '.حذف', '.ادمین', '.عزل', '.اخراج', '.بن', '.اخطار', '.اخطارها', '.حذفاخطار', '.تگ', '.همه', '.تگادمین', '.لینک', '.لینکجدید', '.ادمینها', '.گروه', '.کلمهممنوع');
        if (adminCmds.includes(cmd) && !isBotAdm) return sock.sendMessage(from, { text: '❌ ربات *ادمین* نیست!' }, { quoted: m });

        if (cmd === '.قفل') { await sock.groupSettingUpdate(from, 'announcement'); return sock.sendMessage(from, { text: '🔒 گروه قفل شد' }, { quoted: m }); }
        if (cmd === '.باز') { await sock.groupSettingUpdate(from, 'not_announcement'); return sock.sendMessage(from, { text: '🔓 گروه باز شد' }, { quoted: m }); }
        if (cmd === '.نام' && arg) { await sock.groupUpdateSubject(from, arg); return sock.sendMessage(from, { text: '✅ نام گروه: *' + arg + '*' }, { quoted: m }); }
        if (cmd === '.توضیحات' && arg) { await sock.groupUpdateDescription(from, arg); return sock.sendMessage(from, { text: '✅ توضیحات تغییر کرد' }, { quoted: m }); }
        if (cmd === '.عکسگروه' && qMsg?.imageMessage) { await sock.updateProfilePicture(from, await downloadMediaMessage({ message: qMsg }, 'buffer', {})); return sock.sendMessage(from, { text: '✅ عکس گروه تغییر کرد' }, { quoted: m }); }
        if (cmd === '.سنجاق' && q?.stanzaId) { await sock.sendMessage(from, { pin: { remoteJid: from, fromMe: q.participant === sock.user.id, id: q.stanzaId }, type: 1 }); return sock.sendMessage(from, { text: '📌 سنجاق شد' }, { quoted: m }); }
        if (cmd === '.برداشتن' && q?.stanzaId) { await sock.sendMessage(from, { pin: { remoteJid: from, fromMe: q.participant === sock.user.id, id: q.stanzaId }, type: 2 }); return sock.sendMessage(from, { text: '📍 از سنجاق خارج شد' }, { quoted: m }); }
        if (cmd === '.حذف' && q?.stanzaId) return sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: q.stanzaId, participant: qUser } });
        if (cmd === '.ادمین' && targetUser) { await sock.groupParticipantsUpdate(from, new Array(targetUser), 'promote'); return sock.sendMessage(from, { text: '👑 @' + targetUser.split('@').shift() + ' ادمین شد.', mentions: new Array(targetUser) }); }
        if (cmd === '.عزل' && targetUser) { await sock.groupParticipantsUpdate(from, new Array(targetUser), 'demote'); return sock.sendMessage(from, { text: '📉 @' + targetUser.split('@').shift() + ' عزل شد.', mentions: new Array(targetUser) }); }
        if ((cmd === '.اخراج' || cmd === '.بن') && targetUser) { await sock.groupParticipantsUpdate(from, new Array(targetUser), 'remove'); return sock.sendMessage(from, { text: '🚫 @' + targetUser.split('@').shift() + ' اخراج شد.', mentions: new Array(targetUser) }); }
        if (cmd === '.اخطار' && targetUser) return giveWarning(from, targetUser, targetUser.split('@').shift(), 'تخلف از قوانین');
        if (cmd === '.اخطارها' && targetUser) return sock.sendMessage(from, { text: '📊 اخطارهای @' + targetUser.split('@').shift() + ': *' + (warns[targetUser] || 0) + '/3*', mentions: new Array(targetUser) });
        if (cmd === '.حذفاخطار' && targetUser) { warns[targetUser] = 0; return sock.sendMessage(from, { text: '✅ اخطارهای @' + targetUser.split('@').shift() + ' پاک شد.', mentions: new Array(targetUser) }); }
        if (cmd === '.تگ' || cmd === '.همه') return sock.sendMessage(from, { text: '📢 *فراخوان همگانی:*\n' + (arg || 'توجه کنید!') + '\n\n✍️ *' + OWNER_SIGN + '*', mentions: meta.participants.map(p => p.id) });
        if (cmd === '.تگادمین') return sock.sendMessage(from, { text: '🚨 *فراخوان ادمین‌ها:*\n' + (arg || 'ادمین‌ها بررسی کنند!') + '\n\n✍️ *' + OWNER_SIGN + '*', mentions: meta.participants.filter(p => p.admin).map(p => p.id) });
        if (cmd === '.لینک') return sock.sendMessage(from, { text: WA_CHAT + await sock.groupInviteCode(from) }, { quoted: m });
        if (cmd === '.لینکجدید') return sock.sendMessage(from, { text: WA_CHAT + await sock.groupRevokeInvite(from) }, { quoted: m });
        if (cmd === '.ادمینها') return sock.sendMessage(from, { text: '👑 *لیست ادمین‌ها:*\n' + meta.participants.filter(p => p.admin).map(p => '• @' + p.id.split('@').shift()).join('\n'), mentions: meta.participants.filter(p => p.admin).map(p => p.id) });
        if (cmd === '.گروه') return sock.sendMessage(from, { text: '📊 *اطلاعات گروه:*\n🏷️ نام: *' + meta.subject + '*\n👥 اعضا: *' + meta.participants.length + ' نفر*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
        if (cmd === '.کلمهممنوع' && arg) { bads.push(arg.toLowerCase()); return sock.sendMessage(from, { text: '🚫 کلمه *' + arg + '* به لیست فیلتر اضافه شد.' }, { quoted: m }); }
      }
    } catch (e) { console.error(e); }
  });
}

app.get('/pair', async (req, res) => {
  const num = (req.query.number || '').replace(/[^0-9]/g, ''), pass = req.query.pass || '';
  if (pass !== SITE_PASS) return res.json({ error: '❌ رمز عبور اشتباه است!' });
  if (!num || num.length < 10) return res.json({ error: '⚠️ شماره معتبر نیست!' });
  const dir = './sessions/' + num;
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  startBot(dir, num, res);
});

fs.readdirSync('./sessions').forEach(folder => {
  const dir = './sessions/' + folder;
  if (fs.lstatSync(dir).isDirectory()) startBot(dir, null, null);
});

app.listen(PORT, () => console.log('Bot Server Running on Port ' + PORT));

