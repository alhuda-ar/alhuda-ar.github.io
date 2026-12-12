/* ---- motion & interaction layer ---- */
(function(){
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];

  /* scroll progress + header state */
  const bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  const hdr = document.querySelector('header'); let queued = false;
  const upd = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    if(hdr) hdr.classList.toggle('scrolled', scrollY > 24);
  };
  addEventListener('scroll', () => { if(!queued){ queued = true; requestAnimationFrame(upd); } }, { passive:true });
  addEventListener('resize', upd); upd();

  /* staggered reveal for grids */
  ['.why-list', '.grades', '.faq-list'].forEach(sel => $$(sel).forEach(box => {
    box.classList.add('stagger');
    [...box.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--d', i * 110 + 'ms'); });
  }));

  /* grade images: fade in when loaded */
  $$('.grade-media img').forEach(img => {
    const done = () => { img.classList.add('loaded'); img.parentNode.classList.add('ld'); };
    if(img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });

  /* pointer effects: card spotlight + hero parallax */
  if(FINE && !RM){
    let raf = 0, ev = null;
    document.addEventListener('pointermove', e => {
      ev = e; if(raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const c = ev.target.closest && ev.target.closest('.why-card, .grade-card, .dp-info, .dp-nav');
        if(c){ const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ev.clientX - r.left + 'px'); c.style.setProperty('--my', ev.clientY - r.top + 'px'); }
      });
    }, { passive:true });
    const stage = document.querySelector('.hero-stage'), hero = document.querySelector('section.hero');
    if(stage && hero){
      hero.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty('--px', Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)).toFixed(3));
        stage.style.setProperty('--py', Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2)).toFixed(3));
      }, { passive:true });
      hero.addEventListener('pointerleave', () => { stage.style.setProperty('--px', 0); stage.style.setProperty('--py', 0); });
    }
  }

  /* button ripple */
  const RIP = '.btn-primary, .btn-light, .btn-ghost, .btn-outline-light, .ap-btn, .grade-btn, .dp-top, .dp-link, .opt, .auth-btn';
  if(!RM) document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest(RIP); if(!b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'rpl'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); s.addEventListener('animationend', () => s.remove());
  }, { passive:true });

  /* smooth FAQ accordion (one open at a time) */
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  function faqAnim(d, open){
    const p = d.querySelector('summary ~ *');
    if(RM || !p){ d.open = open; return; }
    const cs = getComputedStyle(p), pt = cs.paddingTop, pb = cs.paddingBottom;
    if(open){
      d.open = true; const h = p.offsetHeight;
      p.animate([{ height:'0px', paddingTop:'0px', paddingBottom:'0px', opacity:0 }, { height:h + 'px', paddingTop:pt, paddingBottom:pb, opacity:1 }], { duration:340, easing:EASE });
    }else{
      const h = p.offsetHeight;
      p.animate([{ height:h + 'px', paddingTop:pt, paddingBottom:pb, opacity:1 }, { height:'0px', paddingTop:'0px', paddingBottom:'0px', opacity:0 }], { duration:260, easing:'ease' }).onfinish = () => { d.open = false; };
    }
  }
  $$('.faq-list details').forEach(d => {
    d.querySelector('summary').addEventListener('click', e => {
      e.preventDefault();
      const willOpen = !d.open;
      if(willOpen) $$('.faq-list details[open]').forEach(o => { if(o !== d) faqAnim(o, false); });
      faqAnim(d, willOpen);
    });
  });

  /* testimonials autoplay (pauses on interaction / off-screen / hidden tab) */
  const tr = document.getElementById('ttrack'), tc = document.getElementById('tcontrols'), tn = document.getElementById('tNext');
  if(tr && tn && !RM){
    let hold = false, vis = false, resume = 0;
    const pause = () => { hold = true; clearTimeout(resume); };
    const go = () => { clearTimeout(resume); resume = setTimeout(() => { hold = false; }, 4000); };
    ['pointerenter', 'focusin', 'touchstart'].forEach(t => tr.addEventListener(t, pause, { passive:true }));
    ['pointerleave', 'focusout', 'touchend'].forEach(t => tr.addEventListener(t, go, { passive:true }));
    if('IntersectionObserver' in window) new IntersectionObserver(en => { vis = en[0].isIntersecting; }, { threshold:.4 }).observe(tr);
    setInterval(() => {
      if(hold || !vis || document.hidden || (tc && tc.hidden)) return;
      const atEnd = Math.abs(tr.scrollLeft) + tr.clientWidth >= tr.scrollWidth - 4;
      if(atEnd) tr.scrollTo({ left:0, behavior:'smooth' }); else tn.click();
    }, 6500);
  }

  /* toast */
  window.toast = function(msg, type){
    let w = document.querySelector('.toast-wrap');
    if(!w){ w = document.createElement('div'); w.className = 'toast-wrap'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    const t = document.createElement('div'); t.className = 'toast' + (type === 'err' ? ' err' : ''); t.innerHTML = '<i aria-hidden="true">' + (type === 'err' ? '!' : '✓') + '</i>'; t.appendChild(document.createTextNode(msg)); w.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, type === 'err' ? 4200 : 2600);
  };
})();
