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
const PROTO = 'https://';
if (!fs.existsSync('./sessions')) fs.mkdirSync('./sessions');

const store = {}, warns = {}, spamMap = {}, notes = {};
const settings = { antilink: true, antibad: true, antispam: true, antitag: true, antistory: true, autoview: false, anticall: false, welcome: true, promoteAlert: true, pmreply: false };
const bads = new Array('بی‌ادب', 'توهین', 'فحش');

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

let activeSock = null;
async function startBot(dir, num, res) {
  if (activeSock && num) { try { activeSock.end(); } catch {} activeSock = null; }
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) },
    printQRInTerminal: false,
    logger: pino({ level: 'fatal' }),
    browser: Browsers.macOS('Safari'),
    syncFullHistory: false,
    markOnlineOnConnect: false
  });
  activeSock = sock;

  if (!sock.authState.creds.registered && num && res) {
    await delay(5000);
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
        const cleanNum = jid.split('@').at(0).split(':').at(0);
        if ((u.action === 'add' || u.action === 'invite') && settings.welcome) {
          await sock.sendMessage(u.id, { text: '🌸 *خوش آمدید @' + cleanNum + ' عزیز!*\nبه گروه *' + gName + '* خوش آمدید.\n\n✍️ *سازنده و مدیریت: ' + OWNER_SIGN + '*', mentions: new Array(jid) });
        } else if (u.action === 'promote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: '👑 تبریک! کاربر @' + cleanNum + ' به عنوان *ادمین گروه* انتخاب شد.\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(jid) });
        } else if (u.action === 'demote' && settings.promoteAlert) {
          await sock.sendMessage(u.id, { text: '📉 کاربر @' + cleanNum + ' از ادمینی گروه عزل شد.\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(jid) });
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
      const isGrp = from.endsWith('@g.us'), sender = m.key.participant || from, senderNum = sender.split('@').at(0).split(':').at(0);

      if (m.key.id && !m.key.fromMe) { store[m.key.id] = m; setTimeout(() => delete store[m.key.id], 3600000); }
      if (m.message.protocolMessage?.type === 0) {
        const old = store[m.message.protocolMessage.key.id];
        if (old) {
          const delText = old.message?.conversation || old.message?.extendedTextMessage?.text || '📎 پیام رسانه‌ای یا غیرمتنی';
          const delSender = (old.key.participant || old.key.remoteJid).split('@').at(0).split(':').at(0);
          await sock.sendMessage(from, { text: '🚫 *پیام حذف‌شده شناسایی شد!*\n👤 فرستنده: @' + delSender + '\n💬 متن پیام: ' + delText + '\n\n✍️ *' + OWNER_SIGN + '*', mentions: [old.key.participant || old.key.remoteJid] });
        }
        return;
      }

      const body = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '';
      const q = m.message.extendedTextMessage?.contextInfo;
      const qMsg = q?.quotedMessage;
      const qUser = q?.participant;
      const args = body.trim().split(/ +/);
      const cmd = args.shift().toLowerCase();
      const arg = args.join(' ');

      let meta = null, isBotAdmin = false, isSenderAdmin = false;
      if (isGrp) {
        try {
          meta = await sock.groupMetadata(from);
          const myNum = sock.user.id.split(':').at(0).split('@').at(0);
          const myLid = (sock.user.lid || '').split(':').at(0).split('@').at(0);
          const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':').at(0).split('@').at(0));
          isSenderAdmin = m.key.fromMe || adms.includes(senderNum);
          isBotAdmin = adms.includes(myNum) || (myLid && adms.includes(myLid));
        } catch {}
      }

      if (isGrp && !m.key.fromMe && !isSenderAdmin && isBotAdmin) {
        if (settings.antilink && (body.includes('whatsapp.com') || body.includes('wa.me') || body.includes('t.me') || body.includes('http'))) {
          await sock.sendMessage(from, { delete: m.key });
          return sock.sendMessage(from, { text: '🚫 @' + senderNum + ' ارسال لینک در گروه ممنوع است!', mentions: [sender] });
        }
        if (settings.antibad && bads.some(w => body.toLowerCase().includes(w))) {
          await sock.sendMessage(from, { delete: m.key });
          return sock.sendMessage(from, { text: '⚠️ @' + senderNum + ' لطفاً ادب را رعایت کنید!', mentions: [sender] });
        }
      }

      if (!isGrp && !m.key.fromMe && settings.pmreply && !body.startsWith('.')) {
        return sock.sendMessage(from, { text: '🤖 سلام! این شماره متصل به *ربات شات فراهی جانان* است.\nبرای مشاهده دستورات بنویسید: *.منو*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      }
            if (!isGrp || !isBotAdmin) return;


      if (cmd === '.منو') {
        return sock.sendMessage(from, { text: '🤖 *منوی دستورات ربات شات فراهی جانان*\n\n📌 *عمومی:*\n.پینگ | .من | .تاریخ | .اوقات | .هوا | .درصد\n\n🛡️ *مدیریت گروه:*\n.قفل | .باز | .نام | .توضیحات | .عکسگروه | .سنجاق | .حذف | .ادمین | .عزل | .اخراج | .اخطار | .تگ | .لینک | .لینکجدید | .ادمینها | .گروه | .کلمهممنوع | .خروج\n\n⚙️ *تنظیمات:*\n.ضدلینک | .ضدفحش | .ضداسپم | .ضدتگ | .استوری | .ضدتماس | .خوشامد | .اعلانادمین | .منشی\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      }

      if (cmd === '.درصد' && isGrp) {
        const men = q?.mentionedJid || new Array();
        if (men.length >= 2) return sock.sendMessage(from, { text: '💞 *درصد رفاقت:*\n@' + men.at(0).split('@').at(0) + ' ❤️ @' + men.at(1).split('@').at(0) + '\n📊 نتیجه: *' + Math.floor(Math.random() * 101) + '%*\n✍️ *' + OWNER_SIGN + '*', mentions: men }, { quoted: m });
        return sock.sendMessage(from, { text: 'دو نفر را تگ کنید! مثال: .درصد @نفر۱ @نفر۲' }, { quoted: m });
      }

      if (cmd === '.پینگ') return sock.sendMessage(from, { text: '⚡ *ربات آنلاین است!*\n⏱️ روشنی: *' + Math.floor(process.uptime() / 60) + ' دقیقه*\n💾 رم: *' + Math.round(process.memoryUsage().rss / 1024 / 1024) + ' MB*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.من') { const t = qUser || sender; return sock.sendMessage(from, { text: '👤 *مشخصات:* @' + t.split('@').at(0) + '\n🛡️ مقام: ' + (isSenderAdmin ? 'ادمین' : 'عضو') + '\n✍️ *' + OWNER_SIGN + '*', mentions: new Array(t) }, { quoted: m }); }
      if (cmd === '.تاریخ') return sock.sendMessage(from, { text: '📅 *تاریخ و ساعت (افغانستان):*\n' + new Date().toLocaleString('fa-AF', { timeZone: 'Asia/Kabul', dateStyle: 'full', timeStyle: 'short' }) + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      if (cmd === '.اوقات') { const c = arg || 'Farah'; const { data } = await axios.get(PROTO + ['api', 'aladhan', 'com'].join('.') + '/v1/timingsByCity?city=' + encodeURIComponent(c) + '&country=Afghanistan&method=1'); const t = data.data.timings; return sock.sendMessage(from, { text: '🕌 *اوقات شرعی (' + c + '):*\n🌅 صبح: *' + t.Fajr + '* | ☀️ طلوع: *' + t.Sunrise + '*\n🌞 ظهر: *' + t.Dhuhr + '* | 🌇 مغرب: *' + t.Maghrib + '* | 🌃 عشا: *' + t.Isha + '*\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }
      if (cmd === '.هوا') { const c = arg || 'Farah'; const { data } = await axios.get(PROTO + ['wttr', 'in'].join('.') + '/' + encodeURIComponent(c) + '?format=%t+%C'); return sock.sendMessage(from, { text: '🌤️ *آب‌وهوای ' + c + ':* ' + data + '\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m }); }

      const toggles = { '.ضدلینک': 'antilink', '.ضدفحش': 'antibad', '.ضداسپم': 'antispam', '.ضدتگ': 'antitag', '.استوری': 'autoview', '.ضدتماس': 'anticall', '.خوشامد': 'welcome', '.اعلانادمین': 'promoteAlert', '.منشی': 'pmreply' };
      if (toggles[cmd]) { const k = toggles[cmd]; settings[k] = !settings[k]; return sock.sendMessage(from, { text: '⚙️ وضعیت *' + cmd + '*: *' + (settings[k] ? 'روشن ✅' : 'خاموش ❌') + '*' }, { quoted: m }); }

      if (isGrp && meta) {
        const adminCmds = new Array('.قفل', '.باز', '.نام', '.توضیحات', '.عکسگروه', '.سنجاق', '.حذف', '.ادمین', '.عزل', '.اخراج', '.اخطار', '.تگ', '.همه', '.لینک', '.لینکجدید', '.ادمینها', '.گروه', '.کلمهممنوع');
        if (adminCmds.includes(cmd) && !isBotAdmin) return sock.sendMessage(from, { text: '❌ ربات در این گروه *ادمین* نیست! لطفاً ابتدا ربات را ادمین کنید.' }, { quoted: m });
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
              if (cmd === '.شماره') {
        const t = qUser || q?.mentionedJid?.at(0) || sender;
        return sock.sendMessage(from, { text: '📱 شماره: `' + t.split('@').at(0) + '`' }, { quoted: m });
      }
      if (cmd === '.لینکواتساپ') {
        const t = (qUser || q?.mentionedJid?.at(0) || sender).split('@').at(0);
        return sock.sendMessage(from, { text: '🔗 لینک مستقیم چت:\nhttps://wa.me' + t }, { quoted: m });
      }
      if (cmd === '.تگادمین') {
        const adms = meta.participants.filter(p => p.admin).map(p => p.id);
        return sock.sendMessage(from, { text: '🚨 *فراخوان فوری ادمین‌ها:*\n' + (arg || 'لطفاً بررسی کنید!') + '\n' + adms.map(id => '@' + id.split('@').at(0)).join(' '), mentions: adms });
      }
      if (cmd === '.مخفی' && arg) {
        const allIds = meta.participants.map(p => p.id);
        return sock.sendMessage(from, { text: arg, mentions: allIds });
      }
      if (cmd === '.تگاعضا') {
        const members = meta.participants.filter(p => !p.admin).map(p => p.id);
        return sock.sendMessage(from, { text: '📢 *اعلان به اعضای عادی:*\n' + members.map(id => '@' + id.split('@').at(0)).join(' '), mentions: members });
      }
      if (cmd === '.قوانین') {
        return sock.sendMessage(from, { text: '📜 *قوانین گروه ' + meta.subject + ':*\n' + (meta.desc || 'قانونی ثبت نشده است.') }, { quoted: m });
      }
      if (cmd === '.آمار') {
        const admsCount = meta.participants.filter(p => p.admin).length;
        const memCount = meta.participants.length - admsCount;
        return sock.sendMessage(from, { text: '📊 *آمار دقیق گروه:*\n👥 کل اعضا: *' + meta.participants.length + '*\n👮‍♂️ ادمین‌ها: *' + admsCount + '*\n👤 اعضای عادی: *' + memCount + '*' }, { quoted: m });
      }
      if (cmd === '.مالک') {
        const owner = meta.owner || meta.participants.find(p => p.admin === 'superadmin')?.id;
        return sock.sendMessage(from, { text: owner ? '👑 *مالک اصلی گروه:* @' + owner.split('@').at(0) : '❌ مالک شناسایی نشد.', mentions: owner ? [owner] : [] }, { quoted: m });
      }
      if (cmd === '.اخطارها') {
        const t = qUser || q?.mentionedJid?.at(0) || sender;
        return sock.sendMessage(from, { text: '⚠️ اخطارهای @' + t.split('@').at(0) + ': *' + (warns[t] || 0) + '/3*', mentions: [t] }, { quoted: m });
      }
      if (cmd === '.حذفاخطار') {
        const t = qUser || q?.mentionedJid?.at(0);
        if (t) { warns[t] = 0; return sock.sendMessage(from, { text: '✅ اخطارهای @' + t.split('@').at(0) + ' پاک شد.', mentions: [t] }, { quoted: m }); }
      }
      if (cmd === '.پاکسازی') {
        Object.keys(warns).forEach(k => delete warns[k]);
        return sock.sendMessage(from, { text: '🧹 تمام اخطارهای گروه صفر شد.' }, { quoted: m });
      }
      if (cmd === '.لیستسیاه') {
        return sock.sendMessage(from, { text: '🚫 *کلمات ممنوعه:*\n' + bads.join(' | ') }, { quoted: m });
      }
      if (cmd === '.حذفکلمه' && arg) {
        const idx = bads.indexOf(arg.toLowerCase());
        if (idx > -1) { bads.splice(idx, 1); return sock.sendMessage(from, { text: '✅ کلمه *' + arg + '* حذف شد.' }, { quoted: m }); }
        return sock.sendMessage(from, { text: '❌ در لیست نبود.' }, { quoted: m });
      }
      if (cmd === '.وضعیت') {
        return sock.sendMessage(from, { text: '⚙️ *وضعیت قفل‌ها:*\n🔗 ضدلینک: ' + (settings.antilink ? '✅' : '❌') + '\n🤬 ضدفحش: ' + (settings.antibad ? '✅' : '❌') + '\n⚡ ضداسپم: ' + (settings.antispam ? '✅' : '❌') + '\n🏷️ ضدتگ: ' + (settings.antitag ? '✅' : '❌') + '\n👋 خوشامد: ' + (settings.welcome ? '✅' : '❌') }, { quoted: m });
      }
      if (cmd === '.ذخیره' && arg) {
        const [k, ...v] = arg.split(' ');
        if (!v.length) return sock.sendMessage(from, { text: 'مثال: .ذخیره قوانین ارسال تبلیغ ممنوع' }, { quoted: m });
        notes[k] = v.join(' ');
        return sock.sendMessage(from, { text: '💾 یادداشت *' + k + '* ذخیره شد.' }, { quoted: m });
      }
      if (cmd === '.یادداشت' && arg) {
        return sock.sendMessage(from, { text: notes[arg] ? '📝 *' + arg + ':*\n' + notes[arg] : '❌ پیدا نشد.' }, { quoted: m });
      }
      if (cmd === '.یادداشتها') {
        const keys = Object.keys(notes);
        return sock.sendMessage(from, { text: keys.length ? '📚 *یادداشت‌ها:*\n' + keys.join(' | ') : '📭 خالی است.' }, { quoted: m });
      }
      if (cmd === '.حذفیادداشت' && arg) {
        delete notes[arg];
        return sock.sendMessage(from, { text: '🗑️ یادداشت *' + arg + '* حذف شد.' }, { quoted: m });
      }
      if (cmd === '.افزودن' && arg) {
        const num = arg.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        await sock.groupParticipantsUpdate(from, [num], 'add');
        return sock.sendMessage(from, { text: '➕ درخواست افزودن عضو ارسال شد.' }, { quoted: m });
      }
      if (cmd === '.حذفعکس') {
        await sock.removeProfilePicture(from);
        return sock.sendMessage(from, { text: '🗑️ عکس پروفایل گروه حذف شد.' }, { quoted: m });
      }
      if (cmd === '.محدود') {
        await sock.groupMemberAddMode(from, 'admin_add');
        return sock.sendMessage(from, { text: '🔒 افزودن عضو جدید به گروه فقط برای *ادمین‌ها* مجاز شد.' }, { quoted: m });
      }
      if (cmd === '.آزاد') {
        await sock.groupMemberAddMode(from, 'all_member_add');
        return sock.sendMessage(from, { text: '🔓 افزودن عضو جدید برای *همه اعضا* آزاد شد.' }, { quoted: m });
      }
      if (cmd === '.قفلویرایش') {
        await sock.groupSettingUpdate(from, 'locked');
        return sock.sendMessage(from, { text: '🔐 تغییر نام و عکس گروه فقط برای ادمین‌ها قفل شد.' }, { quoted: m });
      }
      if (cmd === '.بازویرایش') {
        await sock.groupSettingUpdate(from, 'unlocked');
        return sock.sendMessage(from, { text: '🔓 تغییر مشخصات گروه برای همه باز شد.' }, { quoted: m });
      }
      if (cmd === '.ساعت') {
        return sock.sendMessage(from, { text: '🕰️ ساعت دقیق افغانستان: *' + new Date().toLocaleTimeString('fa-AF', { timeZone: 'Asia/Kabul' }) + '*' }, { quoted: m });
      }
      if (cmd === '.حساب' && arg) {
        try {
          const cleanMath = arg.replace(/[^0-9+\-*/().]/g, '');
          return sock.sendMessage(from, { text: '🧮 نتیجه: *' + eval(cleanMath) + '*' }, { quoted: m });
        } catch { return sock.sendMessage(from, { text: '❌ فرمول نامعتبر' }, { quoted: m }); }
      }
      if (cmd === '.منو۲') {
        return sock.sendMessage(from, { text: '🛡️ *منوی دستورات پیشرفته (بخش ۲):*\n.شماره | .لینکواتساپ | .تگادمین | .مخفی | .تگاعضا | .قوانین | .آمار | .مالک | .اخطارها | .حذفاخطار | .پاکسازی | .لیستسیاه | .حذفکلمه | .وضعیت | .ذخیره | .یادداشت | .یادداشتها | .حذفیادداشت | .افزودن | .حذفعکس | .محدود | .آزاد | .قفلویرایش | .بازویرایش | .ساعت | .حساب | .منو۲\n\n✍️ *' + OWNER_SIGN + '*' }, { quoted: m });
      }

      }
    } catch {}
  });
}

fs.readdirSync('./sessions').forEach(f => {
  const dir = './sessions/' + f;
  if (fs.statSync(dir).isDirectory()) startBot(dir, null, null);
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
