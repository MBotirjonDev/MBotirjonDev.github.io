/* snowplay.js: press and hold the snow on the code card to scoop a snowball, drop it,
   stack three balls and they turn into a snowman. Works with mouse and touch. */
(function(){
  var code = document.querySelector('.hero .code');
  if (!code) return;
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = (root.lang || 'uz').slice(0, 2);
  var HINT = {
    uz: ['↑ Qorni bosib ushlang va qorbobo yasang', 'Ajoyib! Yana bittasini yasang'],
    en: ['↑ Press and hold the snow to build a snowman', 'Nice! Build another one'],
    ru: ['↑ Зажмите снег и слепите снеговика', 'Отлично! Слепите ещё одного']
  }[lang] || ['Press and hold the snow to build a snowman', 'Nice! Build another one'];

  var play = document.createElement('div'); play.className = 'snowplay'; play.setAttribute('aria-hidden', 'true');
  var grab = document.createElement('div'); grab.className = 'snowgrab';
  var hint = document.createElement('div'); hint.className = 'snowhint'; hint.textContent = HINT[0];
  play.appendChild(grab); code.appendChild(play); code.appendChild(hint);

  var balls = [], held = null, raf = 0, made = 0, MAXB = 18, RMIN = 7, RMAX = 21;
  var groundY = function(){ return play.clientHeight - 6; };   /* top edge of the snow cap */

  function el(cls){ var d = document.createElement('div'); d.className = cls; return d; }
  function place(b){ b.node.style.transform = 'translate3d(' + (b.x - b.r) + 'px,' + (b.y - b.r) + 'px,0)'; b.node.style.width = b.node.style.height = (b.r * 2) + 'px'; }
  function local(e){ var r = play.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }

  function start(e){
    if (!root.classList.contains('snow-on')) return;
    e.preventDefault();
    if (!made) hint.classList.add('hide');
    if (balls.length >= MAXB) { var old = balls.shift(); if (old.man) old.man.remove(); else old.node.remove(); }
    var p = local(e);
    held = {x: p.x, y: p.y, r: RMIN, vy: 0, on: null, node: el('sball held'), t0: performance.now(), free: true};
    play.appendChild(held.node); place(held);
    try { grab.setPointerCapture(e.pointerId); } catch(_){}
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function move(e){ if (!held) return; var p = local(e); held.x = p.x; held.y = Math.min(p.y, groundY() - held.r); }
  function end(){ if (!held) return; held.node.classList.remove('held'); held.falling = true; balls.push(held); held = null; }

  function support(b){
    /* highest resting ball under b's centre, or the ground */
    var best = null, top = groundY();
    for (var i = 0; i < balls.length; i++) {
      var o = balls[i];
      if (o === b || o.falling || o.gone || o.man) continue;
      if (Math.abs(o.x - b.x) < (o.r + b.r) * 0.62) {
        var t = o.y - o.r + 2;
        if (t < top) { top = t; best = o; }
      }
    }
    return {top: top, ball: best};
  }

  function chain(b){ var n = 1, c = b; while (c.on) { n++; c = c.on; } return n; }

  function makeMan(topBall){
    var mid = topBall.on, base = mid.on;
    var trio = [base, mid, topBall];
    /* line them up and size them like a snowman: biggest at the bottom */
    var rs = trio.map(function(b){ return b.r; }).sort(function(a, b){ return b - a; });
    var x = base.x, y = groundY();
    var man = el('sman'); play.appendChild(man);
    man.style.left = x + 'px'; man.style.top = y + 'px';
    var acc = 0;
    trio.forEach(function(b, i){
      b.r = rs[i]; b.x = 0; acc += (i ? rs[i] * 0.86 + rs[i-1] * 0.86 : rs[i]);
      b.y = -acc; b.man = man; man.appendChild(b.node); place(b);
    });
    var head = topBall, body = mid;
    var face = el('sface'); face.innerHTML = '<i></i><i></i><b></b>';
    face.style.width = face.style.height = (head.r * 2) + 'px';
    face.style.transform = 'translate3d(' + (-head.r) + 'px,' + (head.y - head.r) + 'px,0)';
    var scarf = el('sscarf'); scarf.style.width = (head.r * 2.1) + 'px';
    scarf.style.transform = 'translate3d(' + (-head.r * 1.05) + 'px,' + (head.y + head.r * 0.62) + 'px,0)';
    var arms = el('sarms'); arms.style.width = (body.r * 4.2) + 'px';
    arms.style.transform = 'translate3d(' + (-body.r * 2.1) + 'px,' + (body.y - body.r * 0.25) + 'px,0)';
    man.appendChild(arms); man.appendChild(scarf); man.appendChild(face);
    man.style.setProperty('--h', (acc + head.r) + 'px');
    if (!reduce) man.classList.add('pop');
    made++; hint.textContent = HINT[1]; hint.classList.remove('hide', 'done'); void hint.offsetWidth; hint.classList.add('done');
    try { localStorage.setItem('snowman', '1'); } catch(_){}
  }

  function tick(now){
    var busy = false;
    if (held) {
      busy = true;
      held.r = Math.min(RMAX, RMIN + (now - held.t0) / 1000 * 13);
      held.y = Math.min(held.y, groundY() - held.r);
      place(held);
    }
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (!b.falling) continue;
      busy = true;
      b.vy = Math.min(b.vy + 0.9, 18); b.y += b.vy;
      var outside = b.x < -b.r || b.x > play.clientWidth + b.r;
      if (outside) { if (b.y > groundY() + 60) { b.falling = false; b.gone = true; b.node.remove(); } else place(b); continue; }
      var s = support(b);
      if (b.y + b.r >= s.top) {
        b.y = s.top - b.r; b.falling = false; b.vy = 0; b.on = s.ball;
        if (s.ball) b.x += (s.ball.x - b.x) * 0.6;   /* settle onto the ball below */
        place(b);
        b.node.classList.add('land');
        if (b.on && chain(b) >= 3) makeMan(b);
      } else place(b);
    }
    balls = balls.filter(function(b){ return !b.gone; });
    raf = busy ? requestAnimationFrame(tick) : 0;
  }

  grab.addEventListener('pointerdown', start);
  grab.addEventListener('pointermove', move);
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);
  grab.addEventListener('lostpointercapture', end);
  try { if (localStorage.getItem('snowman') === '1') hint.classList.add('seen'); } catch(_){}
})();
