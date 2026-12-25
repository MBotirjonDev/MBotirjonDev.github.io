/* motion.js: spark (Lottie), scroll reveal, card spotlight, scroll progress. Respects prefers-reduced-motion. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var base = (document.currentScript && document.currentScript.src || '').replace(/assets\/js\/motion\.js.*$/, '');


  /* 0. Greeting by the visitor's own time, next to the spark */
  var lang = (root.lang || 'uz').slice(0,2), hr = new Date().getHours();
  var G = {
    uz: ['Xayrli tong', 'Xayrli kun', 'Xayrli kech', 'Tungi mehmon, xush kelibsiz'],
    en: ['Good morning', 'Good afternoon', 'Good evening', 'Hello, night owl visitor'],
    ru: ['Доброе утро', 'Добрый день', 'Добрый вечер', 'Доброй ночи, полуночник']
  }[lang] || null;
  var heroSpark = document.querySelector('.hero .eyebrow .spark');
  if (G && heroSpark) {
    var g = document.createElement('div'); g.className = 'greet';
    var t = document.createElement('span'); t.textContent = G[hr >= 5 && hr < 11 ? 0 : hr >= 11 && hr < 17 ? 1 : hr >= 17 && hr < 22 ? 2 : 3];
    g.appendChild(heroSpark); g.appendChild(t);
    var eb = document.querySelector('.hero .eyebrow'); eb.parentNode.insertBefore(g, eb);
  }

  /* 0b. Snow folk on the code card (shown only while the snow effect is on) */
  var code = document.querySelector('.hero .code');
  if (code && !code.querySelector('.snowfolk')) {
    var man = function(cls, hat){
      return '<svg class="sm ' + cls + '" viewBox="0 0 44 64" aria-hidden="true">' +
        '<path class="arm" d="M8 30 L-1 22 M-1 22 l-2 -4 M-1 22 l-4 1 M36 30 L45 23 M45 23 l2 -4 M45 23 l4 1"/>' +
        '<circle class="snow" cx="22" cy="49" r="14"/><circle class="snow" cx="22" cy="30" r="10"/><circle class="snow" cx="22" cy="15" r="8"/>' +
        '<g class="eyes"><circle cx="19" cy="13.5" r="1.3"/><circle cx="25" cy="13.5" r="1.3"/></g>' +
        '<path class="nose" d="M22 16 l7 1.6 -7 1.4z"/>' +
        '<path class="scarf" d="M13 21.5 q9 4 18 0 v3.6 q-9 4 -18 0z M26 24 l2 10 h-4.5 l-1-9z"/>' +
        '<circle class="btn" cx="22" cy="29" r="1.2"/><circle class="btn" cx="22" cy="33.5" r="1.2"/>' +
        (hat ? '<path class="hat" d="M14.5 9.5 q7.5 -11 15 0z"/><circle class="hat" cx="22" cy="-0.5" r="2.4"/>' : '') +
        '</svg>';
    };
    var f = document.createElement('div'); f.className = 'snowfolk'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = man('s1', true) + man('s2', false) + man('s3', false);
    code.appendChild(f);
  }

  /* 1. Lottie spark */
  var sparks = document.querySelectorAll('.spark');
  if (sparks.length && window.lottie) {
    sparks.forEach(function(el, n){
      var a = lottie.loadAnimation({container: el, renderer: 'svg', loop: !reduce, autoplay: !reduce, path: base + 'assets/lottie/spark.json'});
      a.addEventListener('DOMLoaded', function(){
        el.classList.add('ready');
        if (reduce) a.goToAndStop(40, true); else a.setSpeed(n ? 0.8 : 1);
      });
      if (!reduce) {
        el.addEventListener('mouseenter', function(){ a.setSpeed(2.2); });
        el.addEventListener('mouseleave', function(){ a.setSpeed(n ? 0.8 : 1); });
        document.addEventListener('visibilitychange', function(){ document.hidden ? a.pause() : a.play(); });
      }
    });
  }
  if (reduce) return;

  /* 2. Scroll reveal: only for elements that start below the fold, so nothing visible ever blinks */
  if ('IntersectionObserver' in window) {
    var sel = '.sec-head, .group-title, .card, .area, .two > *, .contact > *, .link';
    var items = [].slice.call(document.querySelectorAll(sel)).filter(function(el){
      return el.getBoundingClientRect().top > innerHeight * 0.92;
    });
    items.forEach(function(el){ el.classList.add('reveal'); });
    var queue = [], timer = 0;
    function flush(){
      queue.sort(function(a,b){ var r1=a.getBoundingClientRect(), r2=b.getBoundingClientRect(); return (r1.top-r2.top)||(r1.left-r2.left); });
      queue.forEach(function(el, i){ el.style.transitionDelay = Math.min(i * 45, 300) + 'ms'; el.classList.add('in'); });
      queue = []; timer = 0;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { queue.push(e.target); io.unobserve(e.target); } });
      if (queue.length && !timer) timer = requestAnimationFrame(flush);
    }, {rootMargin: '0px 0px -6% 0px', threshold: 0});
    items.forEach(function(el){ io.observe(el); });
    /* at the very bottom some items can never cross the margin: show whatever is left */
    addEventListener('scroll', function bottom(){
      if (innerHeight + scrollY < root.scrollHeight - 4) return;
      removeEventListener('scroll', bottom);
      items.forEach(function(el){ if (el.classList.contains('reveal') && !el.classList.contains('in')) { io.unobserve(el); queue.push(el); } });
      if (queue.length && !timer) timer = requestAnimationFrame(flush);
    }, {passive: true});
    document.addEventListener('transitionend', function(e){
      if (e.target.classList && e.target.classList.contains('in')) { e.target.style.transitionDelay = ''; e.target.classList.remove('reveal', 'in'); }
    });
  }

  /* 3. Card spotlight follows the pointer (mouse only) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function(e){
      var c = e.target.closest && e.target.closest('.card, .area, .link');
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, {passive: true});
  }

  /* 4. Scroll progress bar */
  var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function upd(){ var h = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')'; ticking = false; }
  addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, {passive: true});
  upd();
})();
