/* intro.js: a short 3D cube intro on the first visit of a session, then the curtain opens. Click to skip. */
(function(){
  var root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  var lang = (root.lang || 'uz').slice(0,2);
  var label = {uz: 'Yuklanmoqda', en: 'Building', ru: 'Загрузка'}[lang] || 'Building';
  var ov = document.createElement('div'); ov.className = 'intro-ov'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = '<div class="half t"></div><div class="half b"></div><div class="stage"><div class="cube"><b>B</b><b>{ }</b><b>&lt;/&gt;</b><b>UZ</b><b>⚡</b><b></b></div>' +
    '<div class="lbl">botirjon.dev</div><div class="bar2"><i></i></div><div class="pct">' + label + ' 0%</div></div>';
  document.body.appendChild(ov);
  var pct = ov.querySelector('.pct'), fill = ov.querySelector('.bar2 i'), t0 = performance.now(), dur = 1500, done = false;
  function tick(now){
    if (done) return;
    var p = Math.min(1, (now - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    fill.style.transform = 'scaleX(' + e + ')'; pct.textContent = label + ' ' + Math.round(e * 100) + '%';
    if (p < 1) requestAnimationFrame(tick); else finish();
  }
  function finish(){
    if (done) return; done = true;
    try { sessionStorage.setItem('intro', '1'); } catch(e){}
    ov.classList.add('open'); root.classList.remove('intro');
    setTimeout(function(){ ov.remove(); }, 800);
  }
  ov.addEventListener('click', finish);
  addEventListener('keydown', function(e){ if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(); }, {once: true});
  setTimeout(finish, 4000); /* never keep the page hidden for long */
  requestAnimationFrame(tick);
})();
