  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message) return;
      const from = m.key.remoteJid;
      if (from === 'status@broadcast') { if (settings.autoview) await sock.readMessages([m.key]); return; }
      const isGrp = from.endsWith('@g.us'), sender = m.key.participant || from;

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
      const txt = (m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '').trim();
      let isAdm = false, meta = null;
      if (isGrp) {
        meta = await sock.groupMetadata(from);
        const adms = meta.participants.filter(p => p.admin).map(p => p.id.split(':')[0].split('@')[0]);
        isAdm = m.key.fromMe || adms.includes(sender.split(':')[0].split('@')[0]) || adms.includes(myNum) || (myLid && adms.includes(myLid));
      }

      if (isGrp && !m.key.fromMe && !isAdm) {
        if (settings.antispam) {
          const now = Date.now();
          if (!spamMap[sender]) spamMap[sender] = [];
          spamMap[sender] = spamMap[sender].filter(t => now - t < 5000);
          spamMap[sender].push(now);
          if (spamMap[sender].length >= 5) {
            spamMap[sender] = [];
            try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: `🚫 @${sender.split('@')[0]} ارسال پیام رگباری (اسپم) ممنوع است!`, mentions: [sender] }); } catch {}
            return;
          }
        }
        if (settings.antilink && /(https?:\/\/|www\.|chat\.whatsapp\.com|t\.me\/|instagram\.com)/i.test(txt)) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} ارسال لینک ممنوع است!`, mentions: [sender] }); } catch {}
          return;
        }
        if (settings.antibad && bads.some(w => txt.toLowerCase().includes(w))) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: `🤬 @${sender.split('@')[0]} ادب را رعایت کنید!`, mentions: [sender] }); } catch {}
          return;
        }
        if (settings.antitag && (m.message.extendedTextMessage?.contextInfo?.mentionedJid?.length || 0) > 5) {
          try { await sock.sendMessage(from, { delete: m.key }); await sock.sendMessage(from, { text: `🔕 @${sender.split('@')[0]} تگ کردن دسته‌جمعی اعضا ممنوع است!`, mentions: [sender] }); } catch {}
          return;
        }
      }

      if (!m.key.fromMe) {
        const l = txt.toLowerCase();
        if (['سلام', 'سلام علیکم', 'salam'].includes(l)) { await sock.sendMessage(from, { react: { text: '❤️', key: m.key } }); return sock.sendMessage(from, { text: `وعلیکم سلام عزیز 🌹 خوش آمدید!\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }
        if (['خوبی', 'چطوری', 'خوبی؟'].includes(l)) return sock.sendMessage(from, { text: `ممنون عالی‌ام، شما چطورید؟ ❤️` }, { quoted: m });
        if (l.includes('فراه')) await sock.sendMessage(from, { react: { text: '👑', key: m.key } });
        if (!isGrp && settings.pmreply && !txt.startsWith('.')) return sock.sendMessage(from, { text: `سلام! پیام شما دریافت شد. به زودی پاسخ می‌دهم.\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
      }

      if (!txt.startsWith('.')) return;
      await sock.sendPresenceUpdate('composing', from);

      const cmd = txt.split(' ')[0].toLowerCase(), arg = txt.slice(cmd.length).trim(), q = m.message.extendedTextMessage?.contextInfo, qUser = q?.participant, qMsg = q?.quotedMessage;

      if (cmd === '.منو' || cmd === '.دستورات') {
        const menuText = `╭━━━〔 *${OWNER_SIGN}* 〕━━━╮
┃ ✨ *پنل جامع دستورات هوشمند* ✨
╰━━━━━━━━━━━━━━━━━━━━╯

🎨 *هوش مصنوعی و رسانه:*
• *.عکسبساز* [متن] (ساخت عکس با AI)
• *.سوال* [متن] (پرسش از هوش مصنوعی)
• *.ترجمه* [متن] (مترجم فوری فارسی)
• *.خلاصه* (خلاصه پیام طولانی با ریپلای)
• *.کپشن* [موضوع] (تولید متن و بیو)
• *.دانلود* [لینک] (دانلود ویدیو بدون لوگو)
• *.ذخیره* (باز کردن پیام یکبار مصرف)
• *.پروفایل* (عکس پروفایل با ریپلای)
• *.بارکد* [متن/لینک] (ساخت QR Code)
• *.فونت* [متن انگلیسی] (زیباسازی اسم)
• *.کوتاه* [لینک] (کوتاه‌کننده لینک)

🎮 *سرگرمی و تعاملی گروه:*
• *.جرات* | *.حقیقت* (بازی گروهی)
• *.قرعه* (انتخاب تصادفی یک برنده)
• *.بهترین* (انتخاب باحال‌ترین عضو)
• *.درصد* (سنجش رفاقت دو نفر با تگ)
• *.نظرسنجی* سوال | گزینه۱ | گزینه۲
• *.شعر* (اشعار ناب فارسی)
• *.من* (کارت مشخصات شما)

🛡️ *مدیریت و امنیت گروه (ادمین‌ها):*
• *.قفل* | *.باز* (بستن و باز کردن چت)
• *.تگ* [متن] (اعلان مخفی به همه)
• *.همه* (تگ تمام اعضا با لیست)
• *.ادمین* | *.عزل* | *.اخراج* (با ریپلای)
• *.اخطار* (ثبت اخطار؛ ۳ اخطار = اخراج)
• *.حذف* | *.سنجاق* (با ریپلای)
• *.لینک* | *.لینکجدید* (لینک گروه)
• *.نام* [اسم] | *.توضیحات* [متن]
• *.عکسگروه* (تغییر عکس با ریپلای)
• *.ادمینها* | *.گروه* (آمار گروه)
• *.کلمهممنوع* [کلمه] (ضد فحش)

⚙️ *تنظیمات و اطلاعات افغانستان:*
• *.ضدلینک* | *.ضدفحش* | *.ضداسپم*
• *.ضدتگ* | *.ضدتماس* | *.استوری*
• *.خوشامد* | *.اعلانادمین* | *.منشی*
• *.اوقات* [نام شهر] | *.هوا* [نام شهر]
• *.تاریخ* | *.پینگ* (سرعت و سلامت ربات)
• *.یادداشت* [متن] | *.یادداشتها*

✍️ *${OWNER_SIGN}*`;
        return sock.sendMessage(from, { text: menuText }, { quoted: m });
      }

      if (cmd === '.عکسبساز' && arg) {
        const imgUrl = 'https://image.' + 'pollinations.ai/prompt/' + encodeURIComponent(arg) + '?width=512&height=512&nologo=true';
        return sock.sendMessage(from, { image: { url: imgUrl }, caption: `🎨 ساخته شده با هوش مصنوعی\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
      }
      if (cmd === '.سوال' && arg) { const { data } = await axios.get('https://text.' + 'pollinations.ai/' + encodeURIComponent(arg + ' (پاسخ کوتاه فارسی)')); return sock.sendMessage(from, { text: `🤖 ${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.ترجمه' && arg) { const { data } = await axios.get('https://text.' + 'pollinations.ai/' + encodeURIComponent('این متن را به فارسی روان ترجمه کن و فقط ترجمه را بنویس: ' + arg)); return sock.sendMessage(from, { text: `🌐 *ترجمه:*\n${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.خلاصه' && qMsg) { const longTxt = qMsg.conversation || qMsg.extendedTextMessage?.text; if (longTxt) { const { data } = await axios.get('https://text.' + 'pollinations.ai/' + encodeURIComponent('این متن را در ۳ خط کوتاه به فارسی خلاصه کن: ' + longTxt)); return sock.sendMessage(from, { text: `📝 *خلاصه متن:*\n${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); } }
      if (cmd === '.کپشن' && arg) { const { data } = await axios.get('https://text.' + 'pollinations.ai/' + encodeURIComponent('۳ کپشن و بیوگرافی کوتاه و شیک فارسی درباره این موضوع بنویس: ' + arg)); return sock.sendMessage(from, { text: `✨ *کپشن‌های پیشنهادی:*\n${data}\n\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }

      if (cmd === '.دانلود' && arg) { const { data } = await axios.get('https://api.' + 'tiklydown.eu.org/api/download?url=' + encodeURIComponent(arg)); const vUrl = data?.video?.noWatermark || data?.url; if (vUrl) return sock.sendMessage(from, { video: { url: vUrl }, caption: `✅ دانلود شد توسط *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.ذخیره' && qMsg) { const vo = qMsg.viewOnceMessageV2?.message || qMsg.viewOnceMessageV2Extension?.message || qMsg.viewOnceMessage?.message || qMsg; if (vo?.imageMessage) return sock.sendMessage(from, { image: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: `🔓 ذخیره شد!\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); if (vo?.videoMessage) return sock.sendMessage(from, { video: await downloadMediaMessage({ message: vo }, 'buffer', {}), caption: `🔓 ذخیره شد!\n✍️ *${OWNER_SIGN}*` }, { quoted: m }); }
      if (cmd === '.پروفایل') return sock.sendMessage(from, { image: { url: await sock.profilePictureUrl(qUser || from, 'image') }, caption: `🖼️ عکس پروفایل\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
      if (cmd === '.بارکد' && arg) return sock.sendMessage(from, { image: { url: 'https://api.' + 'https://qrserver.com' + encodeURIComponent(arg) }, caption: `📱 بارکد اختصاصی\n✍️ *${OWNER_SIGN}*` }, { quoted: m });
      if (cmd === '.کوتاه' && arg) { const { data } = await axios.get('https://tinyurl.' + 'com/api-create.php?url=' + encodeURIComponent(arg)); return sock.sendMessage(from, { text: `🔗 *لینک کوتاه شده:*\n${data}` }, { quoted: m }); }
      if (cmd === '.فونت' && arg) { const fancy = arg.replace(/[a-zA-Z]/g, c => String.fromCodePoint(c.charCodeAt(0) + (c >= 'a' ? 119737 : 119743))); return sock.sendMessage(from, { text: `✨ *فونت زیبا:*\n${fancy}` }, { quoted: m }); }
      if (cmd === '.یادداشت' && arg) { if (!notes[sender]) notes[sender] = []; notes[sender].push(arg); return sock.sendMessage(from, { text: '📝 یادداشت شما ذخیره شد!' }, { quoted: m }); }
      if (cmd === '.یادداشتها') { const list = notes[sender]?.map((n, i) => `${i + 1}. ${n}`).join('\n') || 'یادداشتی ندارید.'; return sock.sendMessage(from, { text: `📒 *یادداشت‌های شما:*\n${list}` }, { quoted: m }); }
      if (cmd === '.نظرسنجی' && arg.includes('|')) { const parts = arg.split('|').map(s => s.trim()); if (parts.length >= 3) return sock.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }); }

