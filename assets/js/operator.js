/* operator.js: AI operator chat bubble. Talks to the portfolio-operator Cloudflare Worker. */
(function(){
  var API = 'https://portfolio-operator.mahamadaliyevbotirjon184.workers.dev';
  var root = document.documentElement, lang = (root.lang || 'uz').slice(0,2);
  var T = {
    uz: {open: 'AI operator bilan suhbat', title: 'AI operator', sub: 'Botirjon haqida savol bering', hello: 'Salom! Men Botirjonning AI yordamchisiman. Loyihalari, xizmatlari yoki u bilan ishlash haqida so‘rang.', ph: 'Savolingizni yozing…', send: 'Yuborish',
         chips: ['Qanday xizmatlar bor?', 'Telegram bot kerak', 'Loyihalarini ko‘rsat'], lead: 'Botirjonga xabar qoldirish', name: 'Ismingiz', contact: 'Telegram yoki telefon', msg: 'Loyihangiz haqida qisqacha', sendLead: 'Yuborish', sent: 'Rahmat! Xabaringiz Botirjonga yetkazildi, u tez orada bog‘lanadi.', err: 'Hozir javob bera olmadim. Botirjonga to‘g‘ridan-to‘g‘ri yozing: t.me/MBotirjon03', busy: 'Juda ko‘p so‘rov keldi, bir daqiqadan keyin qayta urinib ko‘ring.', close: 'Yopish', ai: 'Bu AI, xato qilishi mumkin'},
    en: {open: 'Chat with the AI operator', title: 'AI operator', sub: 'Ask about Botirjon', hello: 'Hi! I’m Botirjon’s AI assistant. Ask me about his projects, services or working with him.', ph: 'Type your question…', send: 'Send',
         chips: ['What services do you offer?', 'I need a Telegram bot', 'Show your products'], lead: 'Leave Botirjon a message', name: 'Your name', contact: 'Telegram, email or phone', msg: 'A few words about your project', sendLead: 'Send', sent: 'Thanks! Your message has reached Botirjon, he’ll get back to you soon.', err: 'I couldn’t answer right now. Write to Botirjon directly: t.me/MBotirjon03', busy: 'Too many requests, please try again in a minute.', close: 'Close', ai: 'This is AI and can make mistakes'},
    ru: {open: 'Чат с AI-оператором', title: 'AI-оператор', sub: 'Спросите о Ботиржоне', hello: 'Здравствуйте! Я AI-помощник Ботиржона. Спросите о его проектах, услугах или о работе с ним.', ph: 'Напишите вопрос…', send: 'Отправить',
         chips: ['Какие услуги?', 'Нужен Telegram-бот', 'Покажите продукты'], lead: 'Оставить сообщение Ботиржону', name: 'Ваше имя', contact: 'Telegram, почта или телефон', msg: 'Коротко о проекте', sendLead: 'Отправить', sent: 'Спасибо! Сообщение дошло до Ботиржона, он скоро свяжется с вами.', err: 'Сейчас не получилось ответить. Напишите Ботиржону напрямую: t.me/MBotirjon03', busy: 'Слишком много запросов, попробуйте через минуту.', close: 'Закрыть', ai: 'Это AI, он может ошибаться'}
  }[lang] || null;
  if (!T) return;

  var KEY = 'op-hist-' + lang, hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch(e){}

  var fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'op-fab'; fab.setAttribute('aria-label', T.open); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<span class="op-face" aria-hidden="true"><i></i><i></i></span><span class="op-wave" aria-hidden="true"></span>';

  var box = document.createElement('div');
  box.className = 'op-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.title); box.hidden = true;
  box.innerHTML =
    '<div class="op-head"><span class="op-face sm" aria-hidden="true"><i></i><i></i></span><div><b>' + T.title + '</b><small><span class="op-dot"></span>' + T.sub + '</small></div>' +
    '<button type="button" class="op-x" aria-label="' + T.close + '">×</button></div>' +
    '<div class="op-log" aria-live="polite"></div>' +
    '<div class="op-chips"></div>' +
    '<form class="op-lead" hidden><input name="name" maxlength="80" placeholder="' + T.name + '" autocomplete="name">' +
      '<input name="contact" maxlength="120" required placeholder="' + T.contact + '">' +
      '<textarea name="message" maxlength="1200" required rows="3" placeholder="' + T.msg + '"></textarea>' +
      '<button type="submit" class="op-send">' + T.sendLead + '</button></form>' +
    '<form class="op-form"><input name="q" maxlength="600" autocomplete="off" placeholder="' + T.ph + '" aria-label="' + T.ph + '"><button type="submit" class="op-send" aria-label="' + T.send + '">➤</button></form>' +
    '<div class="op-foot"><button type="button" class="op-leadbtn">✉ ' + T.lead + '</button><span>' + T.ai + '</span></div>';
  document.body.appendChild(fab); document.body.appendChild(box);

  var log = box.querySelector('.op-log'), form = box.querySelector('.op-form'), input = form.q, chips = box.querySelector('.op-chips');
  var lead = box.querySelector('.op-lead'), busy = false;

  function linkify(s){
    var esc = s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return esc.replace(/(https:\/\/[^\s<)]+[^\s<).,!?])/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>')
              .replace(/(^|\s)(t\.me\/[A-Za-z0-9_]+)/g, '$1<a href="https://$2" target="_blank" rel="noopener nofollow">$2</a>')
              .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }
  function add(role, text, save){
    var d = document.createElement('div'); d.className = 'op-msg ' + (role === 'user' ? 'me' : 'ai'); d.innerHTML = linkify(text);
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (save) { hist.push({role: role, text: text}); hist = hist.slice(-12); try { sessionStorage.setItem(KEY, JSON.stringify(hist)); } catch(e){} }
    return d;
  }
  function typing(){ var d = document.createElement('div'); d.className = 'op-msg ai typing'; d.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }

  add('model', T.hello, false);
  hist.forEach(function(m){ add(m.role, m.text, false); });
  if (!hist.length) T.chips.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'op-chip'; b.textContent = c; b.onclick = function(){ ask(c); }; chips.appendChild(b); });

  function ask(q){
    q = (q || '').trim(); if (!q || busy) return;
    chips.innerHTML = ''; busy = true; input.value = '';
    add('user', q, true);
    var t = typing();
    fetch(API + '/chat', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({messages: hist, lang: lang})})
      .then(function(r){ return r.json().then(function(j){ return {s: r.status, j: j}; }); })
      .then(function(o){ t.remove(); if (o.s === 200 && o.j.reply) add('model', o.j.reply, true); else add('model', o.s === 429 || (o.j && o.j.error === 'busy') ? T.busy : T.err, false); })
      .catch(function(){ t.remove(); add('model', T.err, false); })
      .then(function(){ busy = false; input.focus(); });
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); ask(input.value); });
  box.querySelector('.op-leadbtn').addEventListener('click', function(){ lead.hidden = !lead.hidden; if (!lead.hidden) lead.contact.focus(); });
  lead.addEventListener('submit', function(e){
    e.preventDefault(); var btn = lead.querySelector('button'); btn.disabled = true;
    var ctx = hist.filter(function(m){ return m.role === 'user'; }).map(function(m){ return '• ' + m.text; }).slice(-3).join('\n');
    var msg = lead.message.value + (ctx ? '\n\nSuhbatdan:\n' + ctx : '');
    fetch(API + '/lead', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({name: lead.name.value, contact: lead.contact.value, message: msg, lang: lang})})
      .then(function(r){ if (!r.ok) throw 0; lead.reset(); lead.hidden = true; add('model', T.sent, false); })
      .catch(function(){ add('model', T.err, false); })
      .then(function(){ btn.disabled = false; });
  });
  function setOpen(v){ box.hidden = !v; fab.setAttribute('aria-expanded', String(v)); fab.classList.toggle('on', v); if (v) { setTimeout(function(){ input.focus(); }, 50); log.scrollTop = log.scrollHeight; } }
  fab.addEventListener('click', function(){ setOpen(box.hidden); });
  box.querySelector('.op-x').addEventListener('click', function(){ setOpen(false); fab.focus(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !box.hidden) { setOpen(false); fab.focus(); } });
  /* eyes follow the pointer */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', function(e){
      var r = fab.getBoundingClientRect(), dx = e.clientX - (r.left + r.width/2), dy = e.clientY - (r.top + r.height/2), d = Math.hypot(dx, dy) || 1;
      fab.style.setProperty('--ex', (dx / d * 2.2).toFixed(2) + 'px'); fab.style.setProperty('--ey', (dy / d * 2.2).toFixed(2) + 'px');
    }, {passive: true});
  }
})();
