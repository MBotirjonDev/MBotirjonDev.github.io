/* hotreload.js: a Flutter-style "hot reload" of the page (debug paint + rebuild wave + console toast), card tilt, hero stats. */
(function(){
  var root = document.documentElement, lang = (root.lang || 'uz').slice(0,2);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = {
    uz: {hint: 'yoki r', proj: 'loyiha', years: 'yil Flutter’da', langs: 'tilda ishlayman', fun: '🔥 Haqiqiy Flutter dasturchiga o‘xshaysiz!', aria: 'Sahifani hot reload qilish'},
    en: {hint: 'or press r', proj: 'projects', years: 'years of Flutter', langs: 'working languages', fun: '🔥 Spoken like a real Flutter dev!', aria: 'Hot reload this page'},
    ru: {hint: 'или r', proj: 'проектов', years: 'года во Flutter', langs: 'рабочих языка', fun: '🔥 Вы точно Flutter-разработчик!', aria: 'Сделать hot reload страницы'}
  }[lang] || null;
  if (!L) return;

  /* 1. Hero stats: the project count is read from the page itself */
  var status = document.querySelector('.hero .status');
  if (status && !document.querySelector('.hero .stats')) {
    var n = document.querySelectorAll('#loyihalar article.card').length;
    var yrs = new Date().getFullYear() - 2023;
    var st = document.createElement('div'); st.className = 'stats';
    st.innerHTML = '<div><b data-to="' + n + '">' + n + '</b><span>' + L.proj + '</span></div>' +
      '<div><b data-to="' + yrs + '" data-suf="+">' + yrs + '+</b><span>' + L.years + '</span></div>' +
      '<div><b data-to="3">3</b><span>' + L.langs + '</span></div>';
    status.parentNode.insertBefore(st, status.nextSibling);
    if (!reduce) st.querySelectorAll('b').forEach(function(b){
      var to = +b.dataset.to, suf = b.dataset.suf || '', t0 = performance.now() + 500, dur = 900;
      b.textContent = '0' + suf;
      (function tick(now){
        var p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
        b.textContent = Math.round(to * e) + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    });
  }

  /* 2. Hot reload button in the code card */
  var bar = document.querySelector('.hero .code .bar');
  if (!bar) return;
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'hr-btn'; btn.setAttribute('aria-label', L.aria);
  btn.innerHTML = '<i aria-hidden="true">⚡</i>Hot reload';
  var right = document.createElement('span'); right.className = 'hr-right';
  var last = bar.lastElementChild; if (last && last.tagName === 'SPAN') right.appendChild(last);
  var hint = document.createElement('span'); hint.className = 'hr-hint'; hint.textContent = L.hint;
  right.appendChild(hint); right.appendChild(btn);
  bar.appendChild(right);

  var wave = document.createElement('div'); wave.className = 'hr-wave'; wave.setAttribute('aria-hidden', 'true');
  var toast = document.createElement('div'); toast.className = 'hr-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(wave); document.body.appendChild(toast);

  var busy = false, count = 0, hideT = 0;
  function say(html){ toast.innerHTML = html; toast.classList.add('show'); clearTimeout(hideT); hideT = setTimeout(function(){ toast.classList.remove('show'); }, 3200); }

  function reload(){
    if (busy) return; busy = true; count++;
    btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin');
    var t0 = performance.now();
    var libs = document.querySelectorAll('main *').length;
    say('<b>r</b> Performing hot reload…');
    if (reduce) { done(); return; }
    root.classList.add('dp');
    wave.classList.remove('go'); void wave.offsetWidth; wave.classList.add('go');
    var H = innerHeight;
    document.querySelectorAll('main .card, main .skill, main .area, main .sec-head, main .group-title, .hero h1, .hero .lede, .hero .actions, .hero .stats, .hero .code').forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      var d = Math.max(0, Math.min(1, r.top / H)) * 650 + 60;
      setTimeout(function(){
        el.classList.remove('hr-pop'); void el.offsetWidth; el.classList.add('hr-pop');
        el.addEventListener('animationend', function f(){ el.classList.remove('hr-pop'); el.removeEventListener('animationend', f); });
      }, d);
    });
    setTimeout(function(){ root.classList.remove('dp'); done(); }, 820);
    function done(){
      var ms = Math.round(140 + Math.random() * 180);
      say('<b>r</b> Performing hot reload…<br><span class="ok">Reloaded 1 of ' + libs + ' widgets in ' + ms + 'ms.</span>' + (count === 3 ? '<span class="fun">' + L.fun + '</span>' : ''));
      busy = false;
    }
  }
  btn.addEventListener('click', reload);
  document.addEventListener('keydown', function(e){
    if (e.key !== 'r' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    reload();
  });

  /* 3. Card tilt, mouse only */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function(e){
      var c = e.target.closest && e.target.closest('#loyihalar .card');
      if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
      c.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
    }, {passive: true});
    document.addEventListener('pointerout', function(e){
      var c = e.target.closest && e.target.closest('#loyihalar .card');
      if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
    }, {passive: true});
  }
})();

/* hero rings + mouse parallax */
(function(){
  var code = document.querySelector('.hero .code');
  if (!code || code.parentNode.classList.contains('code-wrap')) return;
  var wrap = document.createElement('div'); wrap.className = 'code-wrap';
  code.parentNode.insertBefore(wrap, code); wrap.appendChild(code);
  var rings = document.createElement('div'); rings.className = 'rings'; rings.setAttribute('aria-hidden', 'true');
  rings.innerHTML = '<i></i><i></i><i></i>';
  wrap.insertBefore(rings, code);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var hero = document.querySelector('.hero'), raf = 0, x = 0, y = 0;
  hero.addEventListener('pointermove', function(e){
    var r = hero.getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width - .5) * 26; y = ((e.clientY - r.top) / r.height - .5) * 20;
    if (!raf) raf = requestAnimationFrame(function(){ raf = 0; wrap.style.setProperty('--px', x.toFixed(1) + 'px'); wrap.style.setProperty('--py', y.toFixed(1) + 'px'); });
  }, {passive: true});
  hero.addEventListener('pointerleave', function(){ wrap.style.setProperty('--px', '0px'); wrap.style.setProperty('--py', '0px'); });
})();
