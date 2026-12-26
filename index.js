const express = require('express');
const fs = require('fs');
const pino = require('pino');
const axios = require('axios');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');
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

function getGroupConfig(jid) {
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
          text: `✅ *ربات ۳۰ قابلیتی شات فراهی جانان فعال شد!*\nبرای دیدن لیست کامل دستورات بنویسید: *.منو*\n\n✍️ *${OWNER_SIGN}*`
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

  // خوش‌آمدگویی اختصاصی با امضای شما (بدون پیام خداحافظی)
  sock.ev.on('group-participants.update', async (anu) => {
    try {
      if (anu.action !== 'add') return;
      const cfg = getGroupConfig(anu.id);
      if (!cfg.welcome) return;
      const metadata = await sock.groupMetadata(anu.id);
      for (const participant of anu.participants) {
        const userTag = `@${participant.split('@')[0]}`;
        const welcomeText = `🌸 *خوش آمدید ${userTag} عزیز!*\nبه گروه *${metadata.subject}* خوش آمدید. لطفاً قوانین گروه را رعایت کنید.\n\n✍️ *مدیریت: ${OWNER_SIGN}*`;
        await sock.sendMessage(anu.id, { text: welcomeText, mentions: [participant] });
      }  // ذخیره پیام‌ها برای قابلیت ضدحذف
  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message) return;
      if (m.key && m.key.id && !m.key.fromMe) {
        msgStore[m.key.id] = m;
      }

      // تشخیص پیام حذف شده توسط دیگران (Anti-Delete)
      if (m.message.protocolMessage && m.message.protocolMessage.type === 0) {
        const deletedKey = m.message.protocolMessage.key;
        const oldMsg = msgStore[deletedKey.id];
        const cfg = getGroupConfig(m.key.remoteJid);
        if (oldMsg && cfg.antidelete) {
          const senderDel = deletedKey.participant || deletedKey.remoteJid;
          const oldText = oldMsg.message.conversation || oldMsg.message.extendedTextMessage?.text || '[فایل رسانه/عکس/ویس]';
          await sock.sendMessage(m.key.remoteJid, {
            text: `🕵️‍♂️ *پیام حذف‌شده شناسایی شد!*\n👤 فرستنده: @${senderDel.split('@')[0]}\n💬 متن پیام: ${oldText}\n\n✍️ *${OWNER_SIGN}*`,
            mentions: [senderDel]
          });
        }
        return;
      }

      const from = m.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const sender = m.key.participant || m.key.remoteJid;
      const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
      const txt = (
        m.message.conversation ||
        m.message.extendedTextMessage?.text ||
        m.message.imageMessage?.caption ||
        m.message.videoMessage?.caption ||
        ''
      ).trim();

      let isAdmin = false;
      let isBotAdmin = false;
      let groupMetadata = null;
      if (isGroup) {
        groupMetadata = await sock.groupMetadata(from);
        const admins = groupMetadata.participants.filter(p => p.admin).map(p => p.id);
        isAdmin = admins.includes(sender) || m.key.fromMe;
        isBotAdmin = admins.includes(botId);
      }

      // ضدلینک و ضدفحش خودکار
      if (isGroup && isBotAdmin && !isAdmin) {
        const cfg = getGroupConfig(from);
        const linkRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[^\s]+|t\.me\/[^\s]+|instagram\.com\/[^\s]+)/i;
        if (cfg.antilink && linkRegex.test(txt)) {
          await sock.sendMessage(from, { delete: m.key });
          const warnKey = `${from}_${sender}`;
          linkWarns[warnKey] = (linkWarns[warnKey] || 0) + 1;
          if (linkWarns[warnKey] >= 3) {
            await sock.sendMessage(from, { text: `🚫 کاربر @${sender.split('@')[0]} به دلیل ارسال مکرر لینک اخراج شد!`, mentions: [sender] });
            await sock.groupParticipantsUpdate(from, [sender], 'remove');
            delete linkWarns[warnKey];
          } else {
            await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} ارسال لینک ممنوع است! (اخطار ${linkWarns[warnKey]} از 3)`, mentions: [sender] });
          }
          return;
        }
        if (cfg.antibadword && badWords.some(w => txt.toLowerCase().includes(w))) {
          await sock.sendMessage(from, { delete: m.key });
          await sock.sendMessage(from, { text: `🤬 @${sender.split('@')[0]} لطفاً ادب را رعایت کنید!`, mentions: [sender] });
          return;
        }
      }

      // پاسخ خودکار به سلام و احوال‌پرسی
      const cfg = getGroupConfig(from);
      if (cfg.autoreply && !m.key.fromMe) {
        const low = txt.toLowerCase();
        if (low === 'سلام' || low === 'سلام علیکم' || low === 'salam') {
          await sock.sendMessage(from, { text: `وعلیکم سلام و رحمت الله 🌹 در خدمتم!\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
        } else if (low === 'خوبی' || low === 'چطوری' || low === 'خوبی؟') {
          await sock.sendMessage(from, { text: `شکر خدا عالی‌ام، شما چطورید؟ ❤️` }, { quoted: m });
        }
      }

      const cmd = txt.split(' ')[0].toLowerCase();
      const arg = txt.slice(cmd.length).trim();
      const quoted = m.message.extendedTextMessage?.contextInfo;
      const quotedUser = quoted?.participant;
      const qMsg = quoted?.quotedMessage;

      // منوی کامل ۳۰ قابلیت
      if (cmd === '.منو' || cmd === '.menu') {
        const menu = `👑 *ࢪبـاٺ ۳۰ قـابـلـیـتـے شـاٺ فـࢪاهـے جـانـان* 👑\n\n` +
          `🛡️ *مدیریت و امنیت گروه:*\n` +
          `▫️ .خوشامد روشن/خاموش\n` +
          `▫️ .ضدلینک روشن/خاموش\n` +
          `▫️ .ضدفحش روشن/خاموش\n` +
          `▫️ .ضدحذف روشن/خاموش\n` +
          `▫️ .پاسخ روشن/خاموش\n` +
          `▫️ .قفل | .باز\n` +
          `▫️ .نام [اسم جدید]\n` +
          `▫️ .توضیحات [متن]\n` +
          `▫️ .عکسگروه (ریپلای عکس)\n` +
          `▫️ .سنجاق (ریپلای پیام)\n` +
          `▫️ .اخراج | .ادمین | .عزل (ریپلای)\n` +
          `▫️ .تگ [متن] | .لینک | .لینکجدید\n` +
          `▫️ .اطلاعاتگروه\n\n` +
          `🤖 *هوش مصنوعی و ابزارها:*\n` +
          `▫️ .سوال [پرسش شما]\n` +
          `▫️ .ترجمه [متن فارسی/انگلیسی]\n` +
          `▫️ .ویس [متن برای تبدیل به صدا]\n` +
          `▫️ .کیوآر [متن یا لینک]\n` +
          `▫️ .حساب [عبارت ریاضی]\n\n` +
          `🎨 *رسانه و حریم خصوصی:*\n` +
          `▫️ .استیکر (ریپلای عکس)\n` +
          `▫️ .بهعکس (ریپلای استیکر)\n` +
          `▫️ .ذخیره (ریپلای عکس یک‌بار مصرف)\n` +
          `▫️ .پروفایل (ریپلای کاربر)\n` +
          `▫️ .پینگ | .مالک\n\n` +
          `✍️ *مدیریت: ${OWNER_SIGN}*`;
        await sock.sendMessage(from, { text: menu }, { quoted: m });
      }

      // ابزارهای عمومی و هوش مصنوعی
      if (cmd === '.پینگ') {
        await sock.sendMessage(from, { text: '🚀 ربات آنلاین و پرسرعت است!' }, { quoted: m });
      } else if (cmd === '.مالک') {
        await sock.sendMessage(from, { text: `👑 سازنده و مالک ربات:\n*${OWNER_SIGN}*` }, { quoted: m });
      } else if (cmd === '.حساب' && arg) {
        const resCalc = Function('"use strict";return (' + arg.replace(/[^0-9+\-*/().]/g, '') + ')')();
        await sock.sendMessage(from, { text: `🧮 نتیجه: *${resCalc}*` }, { quoted: m });
      } else if (cmd === '.سوال' && arg) {
        await sock.sendMessage(from, { text: '⏳ در حال فکر کردن...' }, { quoted: m });
        const aiRes = await axios.get(`https://pollinations.ai{encodeURIComponent(arg + ' (پاسخ کوتاه و دقیق به فارسی بده)')}`);
        await sock.sendMessage(from, { text: `🤖 *پاسخ هوشمند:*\n\n${aiRes.data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
      } else if (cmd === '.ترجمه' && arg) {
        const trRes = await axios.get(`https://pollinations.ai{encodeURIComponent('این متن را اگر فارسی است به انگلیسی و اگر انگلیسی/عربی/پشتو است به فارسی روان ترجمه کن و فقط ترجمه را بنویس: ' + arg)}`);
        await sock.sendMessage(from, { text: `🌐 *ترجمه:*\n${trRes.data}` }, { quoted: m });
      } else if (cmd === '.ویس' && arg) {
        const ttsUrl = `https://google.com{encodeURIComponent(arg)}&tl=fa&client=tw-ob`;
        await sock.sendMessage(from, { audio: { url: ttsUrl }, mimetype: 'audio/mp4', ptt: true }, { quoted: m });
      } else if (cmd === '.کیوآر' && arg) {
        const qrUrl = `https://qrserver.com{encodeURIComponent(arg)}`;
        await sock.sendMessage(from, { image: { url: qrUrl }, caption: '✅ بارکد QR ساخته شد.' }, { quoted: m });
      } else if (cmd === '.استیکر') {
        const target = qMsg?.imageMessage ? { message: qMsg } : (m.message.imageMessage ? m : null);
        if (!target) return sock.sendMessage(from, { text: '❌ روی یک عکس ریپلای کنید و بنویسید .استیکر' }, { quoted: m });
        const buf = await downloadMediaMessage(target, 'buffer', {});
        const sticker = new Sticker(buf, { pack: OWNER_SIGN, author: 'SHOT FARAHI', type: StickerTypes.FULL, quality: 70 });
        await sock.sendMessage(from, await sticker.toMessage(), { quoted: m });
      } else if (cmd === '.بهعکس') {
        if (!qMsg?.stickerMessage) return sock.sendMessage(from, { text: '❌ روی یک استیکر ریپلای کنید و بنویسید .بهعکس' }, { quoted: m });
        const buf = await downloadMediaMessage({ message: qMsg }, 'buffer', {});
        await sock.sendMessage(from, { image: buf, caption: '✅ استیکر به عکس تبدیل شد.' }, { quoted: m });
      } else if (cmd === '.ذخیره') {
        const viewOnce = qMsg?.viewOnceMessageV2?.message || qMsg?.viewOnceMessage?.message || qMsg;
        if (viewOnce?.imageMessage) {
          const buf = await downloadMediaMessage({ message: viewOnce }, 'buffer', {});
          await sock.sendMessage(from, { image: buf, caption: '🔓 عکس یک‌بار مصرف ذخیره شد!' }, { quoted: m });
        } else if (viewOnce?.videoMessage) {
          const buf = await downloadMediaMessage({ message: viewOnce }, 'buffer', {});
          await sock.sendMessage(from, { video: buf, caption: '🔓 ویدیوی یک‌بار مصرف ذخیره شد!' }, { quoted: m });
        } else {
          await sock.sendMessage(from, { text: '❌ روی پیام یک‌بار مصرف (View Once) ریپلای کنید.' }, { quoted: m });
        }
      } else if (cmd === '.پروفایل') {
        const targetJid = quotedUser || from;
        const ppUrl = await sock.profilePictureUrl(targetJid, 'image');
        await sock.sendMessage(from, { image: { url: ppUrl }, caption: '🖼️ عکس پروفایل با کیفیت اصلی' }, { quoted: m });
      }

      // دستورات مدیریتی ادمین‌ها
      if (isGroup && isAdmin) {
        if (cmd === '.خوشامد') { cfg.welcome = arg === 'روشن'; await sock.sendMessage(from, { text: `✅ خوش‌آمدگویی ${cfg.welcome ? 'روشن' : 'خاموش'} شد.` }, { quoted: m }); }
        else if (cmd === '.ضدلینک') { cfg.antilink = arg === 'روشن'; await sock.sendMessage(from, { text: `✅ ضدلینک ${cfg.antilink ? 'روشن' : 'خاموش'} شد.` }, { quoted: m }); }
        else if (cmd === '.ضدفحش') { cfg.antibadword = arg === 'روشن'; await sock.sendMessage(from, { text: `✅ ضدفحش ${cfg.antibadword ? 'روشن' : 'خاموش'} شد.` }, { quoted: m }); }
        else if (cmd === '.ضدحذف') { cfg.antidelete = arg === 'روشن'; await sock.sendMessage(from, { text: `✅ ضدحذف پیام ${cfg.antidelete ? 'روشن' : 'خاموش'} شد.` }, { quoted: m }); }

    } catch (e) {}
  });
