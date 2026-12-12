  const coursesData = {
    prep1: {
      num: '٠١',
      title: 'الصف الأول الإعدادي',
      duration: 'حصص أسبوعية طول العام الدراسي',
      topics: [
        'تقوية أساسيات النحو والصرف',
        'تحسين مهارات التعبير والإملاء',
        'شرح مبسط لدروس المنهج أول بأول',
        'حل نماذج امتحانات وتقييم مستمر'
      ]
    },
    prep2: {
      num: '٠٢',
      title: 'الصف الثاني الإعدادي',
      duration: 'حصص أسبوعية طول العام الدراسي',
      topics: [
        'تقوية أساسيات النحو والصرف',
        'تحسين مهارات التعبير والإملاء',
        'شرح مبسط لدروس المنهج أول بأول',
        'حل نماذج امتحانات وتقييم مستمر'
      ]
    },
    prep3: {
      num: '٠٣',
      title: 'الصف الثالث الإعدادي',
      duration: 'حصص أسبوعية طول العام الدراسي',
      topics: [
        'تقوية أساسيات النحو والصرف',
        'تحسين مهارات التعبير والإملاء',
        'شرح مبسط لدروس المنهج أول بأول',
        'حل نماذج امتحانات وتقييم مستمر'
      ]
    },
    sec1: {
      num: '٠١',
      title: 'الصف الأول الثانوي',
      duration: 'حصص أسبوعية طول العام الدراسي',
      topics: [
        'مراجعة شاملة لقواعد النحو والبلاغة',
        'تحليل النصوص الأدبية بطريقة مبسطة',
        'تقوية مهارة التعبير والكتابة',
        'حل نماذج امتحانات على نظام المنهج الحالي'
      ]
    },
    sec2: {
      num: '٠٢',
      title: 'الصف الثاني الثانوي',
      duration: 'حصص أسبوعية طول العام الدراسي',
      topics: [
        'مراجعة شاملة لقواعد النحو والبلاغة',
        'تحليل النصوص الأدبية بطريقة مبسطة',
        'تقوية مهارة التعبير والكتابة',
        'حل نماذج امتحانات على نظام المنهج الحالي'
      ]
    }
  };

  document.querySelectorAll('.grade-card').forEach(c => c.addEventListener('click', () => openCourseModal(c.dataset.grade)));


  /* ====== محتوى الصفوف: عدّل هنا ======
     لتخصيص صف بمحتوى مختلف: CONTENT.prep1 = { videos:[...], notes:[...], courses:[...] } */
  const SAMPLE_FILE = 'https://drive.google.com/file/d/1x-2cc8VdvfxaLCcNfyRALrqIw7IL3JrW/view?usp=sharing';
  const DEF = {
    videos: [{ t:'شرح تجريبي: اسم المفعول – الصف الثالث الإعدادي', id:'8LI5PwNmwTE' }],
    notes: [{ t:'ملزمة الترم الأول', url:SAMPLE_FILE }],
    courses: [{
      t:'اسم الكورس (مؤقت)', img:'', price:'',
      desc:'وصف الكورس وتفاصيله هيتضاف هنا.',
      videos:[{ t:'المحاضرة الأولى (مؤقتة)', id:'8LI5PwNmwTE' }],
      files:[{ t:'ملزمة المحاضرة الأولى (مؤقتة)', url:SAMPLE_FILE }]
    }]
  };
  const CONTENT = {};
  const EMPTY = '<p class="sub-h">قريبًا… المحتوى هيتضاف هنا.</p>';
  const SECS = [
    { k:'videos', i:'🎬', t:'الفيديوهات التعليمية', s:'شرح مبسط بالفيديو لكل درس' },
    { k:'notes', i:'📄', t:'المذكرات والملازم', s:'ملفات PDF لكل وحدة' },
    { k:'courses', i:'⭐', t:'كورسات مميزة', s:'باقات خاصة بأسعار مخفضة' }
  ];
  let curGrade = '', spView = '';
  const esc = x => String(x).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const vidH = v => `<div class="vid"><h4>${esc(v.t)}</h4><div class="vf"><iframe src="https://www.youtube.com/embed/${esc(v.id)}?enablejsapi=1${/^https?:/.test(location.protocol) ? '&origin=' + encodeURIComponent(location.origin) : ''}" data-vid="${esc(v.id)}" title="${esc(v.t)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></div>`;
  const fileH = f => `<div class="fr"><span>📄</span><b>${esc(f.t)}</b><button type="button" data-dl="${esc(f.url)}">⬇ تحميل</button></div>`;
  /* ---- أسعار الكورسات والاشتراك ---- */
  const priceOf = c => {
    const t = String((c && c.price) || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/(\d)[,،](?=\d{3}(?!\d))/g, '$1');
    const m = t.match(/\d+(?:\.\d+)?/);
    return m ? Math.round(parseFloat(m[0]) * 100) / 100 : 0;
  };
  const ownedSet = new Set();
  window.__acc = { admin:false };
  const isLocked = c => !!c && priceOf(c) > 0 && !window.__acc.admin && !ownedSet.has(c.id);
  const LOCK_IC = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const FULL = {};
  const detailOf = c => !(priceOf(c) > 0) ? c : (Array.isArray(c.videos) ? c : (FULL[c.id] || null));
  const courseParts = det => `<div class="sub-h">الفيديوهات التعليمية</div>${((det || {}).videos || []).map(vidH).join('') || EMPTY}<div class="sub-h">الملفات</div>${((det || {}).files || []).map(fileH).join('') || EMPTY}`;
  const stripC = c => { const { videos, files, ...r } = c; return { ...r, nv:(videos || []).length, nf:(files || []).length }; };
  const courseCard = (c, i) => {
    const lk = isLocked(c), own = priceOf(c) > 0 && ownedSet.has(c.id);
    return `<div class="cc"><div class="th">${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy">` : '⭐'}${lk ? `<span class="lk-badge">${LOCK_IC}</span>` : ''}</div><h4>${esc(c.t)}</h4>${c.price ? `<div class="pr">${esc(c.price)}</div>` : ''}<p>${esc(c.desc)}</p><button type="button" class="b1${lk ? ' locked' : ''}" data-course="${i}">${lk ? LOCK_IC : ''}الدخول للكورس</button>${lk ? `<button type="button" class="b2" data-buy="${i}">الاشتراك في الكورس !</button>` : own ? '<div class="own">✓ أنت مشترك في الكورس</div>' : '<a class="b2" href="#contact" data-sub>الاشتراك في الكورس !</a>'}</div>`;
  };
  function paintSec(kind, ci){
    const d = CONTENT[curGrade] || DEF, sp = document.getElementById('spBody'), tt = document.getElementById('spTitle');
    const g = (coursesData[curGrade] || {}).title || '';
    if(kind === 'course'){
      const cc = d.courses[ci];
      if(!cc) return paintSec('courses');
      if(isLocked(cc)){ paintSec('courses'); if(window.openBuy) window.openBuy(curGrade, ci, 'sec'); return; }
    }
    spView = kind === 'course' ? 'course' : kind;
    if(kind === 'videos'){ tt.textContent = '🎬 الفيديوهات التعليمية – ' + g; sp.innerHTML = d.videos.map(vidH).join('') || EMPTY; }
    if(kind === 'notes'){ tt.textContent = '📄 المذكرات والملازم – ' + g; sp.innerHTML = d.notes.map(fileH).join('') || EMPTY; }
    if(kind === 'courses'){ tt.textContent = '⭐ كورسات مميزة – ' + g; sp.innerHTML = d.courses.length ? '<div class="cgrid">' + d.courses.map(courseCard).join('') + '</div>' : EMPTY; }
    if(kind === 'course'){
      const c = d.courses[ci]; tt.textContent = c.t;
      const shell = inner => `<p style="color:var(--text-soft);line-height:1.8;margin-bottom:8px">${esc(c.desc)}</p>${inner}`, det = detailOf(c), g0 = curGrade;
      if(det) sp.innerHTML = shell(courseParts(det));
      else{
        sp.innerHTML = shell('<p class="sub-h">جاري تحميل المحتوى…</p>');
        const ok = () => spView === 'course' && window.__curCi === ci && curGrade === g0;
        (window.__loadCourse ? window.__loadCourse(c) : Promise.reject())
          .then(dd => { if(ok()) sp.innerHTML = shell(courseParts(dd)); })
          .catch(() => { if(ok()) sp.innerHTML = shell('<p class="sub-h">تعذر تحميل المحتوى. اتأكد إنك مشترك في الكورس وحاول تاني.</p>'); });
      }
    }
    const m = document.getElementById('courseModal'); m.classList.remove('open');
    document.getElementById('secPage').hidden = false; document.getElementById('secPage').scrollTop = 0;
    window.__curCi = ci;
    navTo('/' + GN[curGrade] + '/modal/' + (kind === 'course' ? 'courses/' + (ci + 1) + '/' : SEC_SLUG[kind] + '/'));
  }
  function spBack(){
    if(spView === 'course') return paintSec('courses');
    document.getElementById('secPage').hidden = true; document.getElementById('spBody').innerHTML = '';
    document.getElementById('courseModal').classList.add('open');
    navTo('/' + GN[curGrade] + '/modal/');
  }
  function dl(url){
    const m = url.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/); if(!m) return;
    const f = document.createElement('iframe'); f.style.display = 'none';
    f.src = 'https://drive.google.com/uc?export=download&id=' + (m[1] || m[2]);
    document.body.appendChild(f); setTimeout(() => f.remove(), 60000);
  }
  document.getElementById('spBack').addEventListener('click', spBack);
  document.getElementById('modalTopics').addEventListener('click', e => { const b = e.target.closest('[data-sec]'); if(b) paintSec(b.dataset.sec); });
  document.getElementById('secPage').addEventListener('click', e => {
    const d = e.target.closest('[data-dl]');
    if(d){
      const row = d.closest('.fr'), tt = row && row.querySelector('b'), fm = d.dataset.dl.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);
      if(fm && window.__track) window.__track('d', fm[1] || fm[2], tt ? tt.textContent : '');
      return dl(d.dataset.dl);
    }
    const bb = e.target.closest('[data-buy]'); if(bb) return window.openBuy && window.openBuy(curGrade, +bb.dataset.buy, 'sec');
    const c = e.target.closest('[data-course]'); if(c) return paintSec('course', +c.dataset.course);
    if(e.target.closest('[data-sub]')){ document.getElementById('secPage').hidden = true; document.body.classList.remove('modal-open'); navTo('/'); }
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !document.getElementById('secPage').hidden && document.getElementById('authPage').hidden) spBack(); });
  let lastFocus = null;
  function openCourseModal(key){
    lastFocus = document.activeElement;
    const data = coursesData[key];
    if(!data) return;
    document.getElementById('modalNum').textContent = data.num;
    document.getElementById('modalTitle').textContent = data.title;
    document.getElementById('modalDuration').textContent = data.duration;
    curGrade = key;
    document.getElementById('modalTopics').innerHTML = SECS.map(x => `<button type="button" class="opt" data-sec="${x.k}"><span class="oi">${x.i}</span><span><b>${x.t}</b><small>${x.s}</small></span></button>`).join('');
    document.getElementById('courseModal').classList.add('open');
    document.body.classList.add('modal-open');
    document.querySelector('#courseModal .modal-close').focus();
    navTo('/' + GN[key] + '/modal/');
  }
  function closeCourseModal(){
    const wasOpen = document.getElementById('courseModal').classList.contains('open');
    document.getElementById('courseModal').classList.remove('open');
    document.body.classList.remove('modal-open');
    if(lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll:true });
    if(wasOpen) navTo('/');
  }
  document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('courseModal');
    const isOpen = modal.classList.contains('open');
    if(e.key === 'Escape'){
      if(isOpen) closeCourseModal();
      closeNav();
    }
    if(e.key === 'Tab' && isOpen){
      const f = [...modal.querySelectorAll('button, a[href]')];
      const first = f[0], last = f[f.length - 1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
    if((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('grade-card')){
      e.preventDefault(); e.target.click();
    }
  });

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  function closeNav(){ navLinks.classList.remove('open'); navToggle.setAttribute('aria-expanded','false'); }
  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => { if(!navLinks.contains(e.target)) closeNav(); });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));

  const revealEls = document.querySelectorAll('.section-reveal');
  if(!('IntersectionObserver' in window)){ document.querySelectorAll('.section-reveal').forEach(el => el.classList.add('in-view')); }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 }) : null;
  if(io) revealEls.forEach(el => io.observe(el));

  /* ---------- WhatsApp links ---------- */
  const WA_NUMBER = '201019771940';
  const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  const SUPPORT_NUMBER = '201223093974';
  const waSupport = (text) => `https://wa.me/${SUPPORT_NUMBER}?text=${encodeURIComponent(text)}`;
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });
  document.querySelectorAll('a[href="https://wa.me/201019771940"]:not([data-wa])').forEach(a => {
    a.href = waLink('أهلاً ميس نور، عايز أحجز حصة تجريبية.');
  });

  /* ---------- Phase 2: counters, testimonials slider, videos ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if(!reduceMotion && 'IntersectionObserver' in window){
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(!entry.isIntersecting) return;
        const el = entry.target; cio.unobserve(el);
        const end = +el.dataset.count, pre = el.dataset.prefix || '', dur = 1400, t0 = performance.now();
        const tick = (t) => {
          const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + Math.round(end * eased);
          if(p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = (el.dataset.prefix || '') + '0'; cio.observe(el); });
  }

  (function(){
    const track = document.getElementById('ttrack');
    const controls = document.getElementById('tcontrols');
    const dotsBox = document.getElementById('tdots');
    if(!track) return;
    let items = [], dots = [];
    const rtl = getComputedStyle(track).direction === 'rtl';
    const step = () => items.length > 1 ? Math.abs(items[1].offsetLeft - items[0].offsetLeft) : track.clientWidth;
    const go = (dir) => track.scrollBy({ left: (rtl ? -dir : dir) * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    document.getElementById('tPrev').addEventListener('click', () => go(-1));
    document.getElementById('tNext').addEventListener('click', () => go(1));
    function update(){
      controls.hidden = track.scrollWidth <= track.clientWidth + 4;
      const i = Math.min(Math.max(items.length - 1, 0), Math.round(Math.abs(track.scrollLeft) / (step() || 1)));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    }
    function build(){
      items = [...track.querySelectorAll('.quote')];
      dotsBox.innerHTML = items.map((_, i) => `<button type="button" aria-label="الرأي ${i+1}"></button>`).join('');
      dots = [...dotsBox.children];
      dots.forEach((d, i) => d.addEventListener('click', () => track.scrollTo({ left: (rtl ? -1 : 1) * i * step(), behavior: 'smooth' })));
      update();
    }
    track.addEventListener('scroll', update, { passive:true });
    window.addEventListener('resize', update);
    window.addEventListener('reviewsupdated', build);
    build();
  })();

  /* أضف فيديوهات يوتيوب هنا: ضع كود الفيديو (الجزء بعد v= في الرابط) والعنوان */
  const VIDEOS = [
    // { id: 'VIDEO_ID', title: 'عنوان الفيديو' },
  ];
  (function(){
    const grid = document.getElementById('videoGrid');
    if(!grid || !VIDEOS.length) return;
    const play = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;
    grid.innerHTML = VIDEOS.map(v => `
      <div class="vcard">
        <button type="button" class="vthumb" data-id="${v.id}" aria-label="تشغيل: ${v.title}" style="background-image:url('https://i.ytimg.com/vi/${v.id}/hqdefault.jpg')"><span class="vplay">${play}</span></button>
        <h3>${v.title}</h3>
      </div>`).join('');
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.vthumb'); if(!btn) return;
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.id}?autoplay=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = 'فيديو شرح';
      btn.replaceWith(f);
    });
  })();

  /* ---------- Track video plays (YouTube IFrame API) ---------- */
  (function(){
    const sp = document.getElementById('spBody'); if(!sp) return;
    let st = 0; const wait = [];
    function loadApi(){
      if(st) return; st = 1;
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { st = 2; if(typeof prev === 'function'){ try{ prev(); }catch(e){} } wait.splice(0).forEach(bind); };
      const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
    }
    function bind(f){
      if(st !== 2){ wait.push(f); return loadApi(); }
      try{ new YT.Player(f, { events:{ onStateChange:e => { if(e.data === 1 && window.__track) window.__track('v', f.dataset.vid, f.title); } } }); }catch(e){}
    }
    new MutationObserver(() => {
      if(!(window.__canTrack && window.__canTrack())) return;
      sp.querySelectorAll('iframe[data-vid]:not([data-yt])').forEach(f => { f.dataset.yt = '1'; bind(f); });
    }).observe(sp, { childList:true, subtree:true });
  })();

  /* ---------- Footer legal modals (terms / privacy) ---------- */
  const LEGAL = {
    terms: { t:'الشروط والأحكام', h:`
      <h4>1. القبول</h4><p>باستخدامك منصة «الهُدى» وإنشاء حساب عليها، فأنت توافق على هذه الشروط. لو مش موافق عليها، برجاء عدم استخدام المنصة.</p>
      <h4>2. الحساب</h4>
      <ul><li>لازم تدخل بيانات صحيحة وقت التسجيل (الاسم، رقم الهاتف، الصف الدراسي، وطريقة الدراسة).</li><li>الحساب شخصي ولا يجوز مشاركته مع أي شخص آخر.</li><li>أنت مسؤول عن الحفاظ على سرية كلمة السر، وعن أي نشاط يتم من خلال حسابك.</li></ul>
      <h4>3. المحتوى التعليمي</h4><p>كل المحتوى على المنصة (شروحات، مراجعات، ملفات، فيديوهات) ملك للأستاذة نور الهدى. لا يجوز نسخه أو تسجيله أو إعادة نشره أو بيعه بأي شكل دون إذن كتابي.</p>
      <h4>4. الرصيد والشحن</h4><p>الرصيد المشحون في حسابك يُستخدم داخل المنصة فقط. تتولى إدارة المنصة تحديد آلية الشحن والاستخدام، ولأي استفسار عن عملية معيّنة تواصل مع الدعم الفني.</p>
      <h4>5. الاستخدام السليم</h4><p>يُمنع إساءة استخدام المنصة أو محاولة اختراقها أو الإضرار بها أو بمستخدميها. يحق للإدارة إيقاف أي حساب يخالف هذه الشروط.</p>
      <h4>6. تعديل الشروط</h4><p>قد نقوم بتحديث هذه الشروط من وقت لآخر، واستمرارك في استخدام المنصة بعد التحديث يعني موافقتك عليه.</p>
      <h4>7. التواصل</h4><p>لأي استفسار بخصوص هذه الشروط، تواصل معنا عبر واتساب الدعم الفني الموجود في الفوتر.</p>` },
    privacy: { t:'سياسة الخصوصية', h:`
      <h4>1. البيانات اللي بنجمعها</h4>
      <ul><li>بيانات الحساب: الاسم ورقم الهاتف والصف الدراسي وطريقة الدراسة.</li><li>بيانات استخدام الحساب داخل المنصة، مثل الرصيد وعمليات الشحن.</li></ul>
      <h4>2. بنستخدمها في إيه</h4><p>إنشاء حسابك وإدارته، وتقديم الخدمة التعليمية، والتواصل معك بخصوص الدعم الفني أو أي تحديث يخص حسابك.</p>
      <h4>3. التخزين والحماية</h4><p>بيانات الحسابات بتتحفظ على خوادم سحابية، وبنتخذ إجراءات معقولة لحمايتها من الوصول غير المصرّح به.</p>
      <h4>4. المشاركة مع أطراف أخرى</h4><p>لا نبيع بياناتك ولا نشاركها مع أي جهة خارجية، إلا للضرورة التقنية لتشغيل المنصة أو إذا طُلب ذلك قانونيًا.</p>
      <h4>5. حقوقك</h4><p>تقدر في أي وقت تطلب تعديل بياناتك أو حذف حسابك عن طريق التواصل مع الدعم الفني.</p>
      <h4>6. الطلاب الأصغر سنًا</h4><p>بما إن منصتنا موجهة لطلاب المدارس، بنوصي إن التسجيل يتم بعلم ولي الأمر.</p>
      <h4>7. تحديث السياسة</h4><p>ممكن نحدّث هذه السياسة عند الحاجة، وأي تغيير مهم هيظهر على المنصة.</p>` }
  };
  let legalOpener = null;
  function openLegal(key, opener){
    const d = LEGAL[key]; if(!d) return;
    legalOpener = opener || null;
    document.getElementById('legalTitle').textContent = d.t;
    const b = document.getElementById('legalBody'); b.innerHTML = d.h; b.scrollTop = 0;
    document.getElementById('legalModal').classList.add('open');
    document.body.classList.add('modal-open');
    document.querySelector('#legalModal .modal-close').focus();
  }
  function closeLegal(){
    const m = document.getElementById('legalModal');
    if(!m.classList.contains('open')) return;
    m.classList.remove('open');
    document.body.classList.remove('modal-open');
    if(legalOpener && legalOpener.focus) legalOpener.focus({ preventScroll:true });
  }
  window.closeLegal = closeLegal;
  document.querySelectorAll('[data-legal]').forEach(btn => btn.addEventListener('click', () => openLegal(btn.dataset.legal, btn)));
  document.addEventListener('keydown', (e) => {
    const m = document.getElementById('legalModal');
    if(!m.classList.contains('open')) return;
    if(e.key === 'Escape'){ closeLegal(); }
    if(e.key === 'Tab'){
      const f = [m.querySelector('.modal-close'), document.getElementById('legalBody')];
      const i = f.indexOf(document.activeElement);
      if(e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); }
      else if(!e.shiftKey && i === f.length - 1){ e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Interactive Arabic background (floating letters + grid spotlight) ---------- */
  (function(){
    const layer = document.getElementById('arBg'), cv = document.getElementById('arCanvas');
    if(!layer || !cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const RMo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const CH = ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي','ء','أ','ة','ـَ','ـُ','ـِ','ـّ','ـْ'];
    const R = 170;
    let W = 0, H = 0, items = [], mx = -9999, my = -9999, raf = 0, last = 0, lastVarX = null, lastVarY = null;
    const mk = (init) => ({
      ch: CH[(Math.random() * CH.length) | 0],
      x: Math.random() * W, y: init ? Math.random() * H : H + 80,
      s: 28 + Math.random() * 62, a: .07 + Math.random() * .07, rot: (Math.random() - .5) * .9, vr: (Math.random() - .5) * .0005,
      vx: (Math.random() - .5) * .1, vy: -(.04 + Math.random() * .1), ox: 0, oy: 0, gold: Math.random() < .35
    });
    function size(){
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 4 : 8;
      items = Array.from({ length: n }, () => mk(true));
      if(RMo) draw();
    }
    function draw(){
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for(const it of items){
        const x = it.x + it.ox, y = it.y + it.oy;
        const d = Math.hypot(x - mx, y - my);
        const a = it.a + (d < R ? (1 - d / R) * .14 : 0);
        ctx.save(); ctx.translate(x, y); ctx.rotate(it.rot);
        ctx.font = '800 ' + it.s + 'px Tajawal, sans-serif';
        ctx.fillStyle = (it.gold ? 'rgba(211,166,103,' : 'rgba(169,207,198,') + a.toFixed(3) + ')';
        ctx.fillText(it.ch, 0, 0); ctx.restore();
      }
    }
    function tick(t){
      raf = requestAnimationFrame(tick);
      const dt = Math.min((t - last) / 16.7 || 1, 3); last = t;
      for(let i = 0; i < items.length; i++){
        const it = items[i];
        it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
        const x = it.x + it.ox, y = it.y + it.oy, dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
        if(d < R && d > .01){ const f = (1 - d / R) * 2.2 * dt; it.ox += dx / d * f; it.oy += dy / d * f; it.rot += (dx > 0 ? 1 : -1) * (1 - d / R) * .01 * dt; }
        it.ox *= Math.pow(.95, dt); it.oy *= Math.pow(.95, dt);
        if(it.y < -90 || it.x < -90 || it.x > W + 90){ items[i] = mk(false); items[i].x = Math.random() * W; }
      }
      draw();
      if(mx !== lastVarX || my !== lastVarY){ layer.style.setProperty('--mx', mx + 'px'); layer.style.setProperty('--my', my + 'px'); lastVarX = mx; lastVarY = my; }
    }
    function start(){ if(!raf && !RMo && !document.hidden){ last = performance.now(); raf = requestAnimationFrame(tick); } }
    function stop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } }
    size();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); }, { passive:true });
    if(RMo) return;
    window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive:true });
    window.addEventListener('pointerup', e => { if(e.pointerType !== 'mouse'){ mx = -9999; my = -9999; } }, { passive:true });
    document.documentElement.addEventListener('pointerleave', () => { mx = -9999; my = -9999; });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    start();
  })();

  /* ---------- Phase 3: active nav, back-to-top, external links ---------- */
  (function(){
    const links = [...document.querySelectorAll('#navLinks a')];
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    if('IntersectionObserver' in window){
      const sio = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if(!en.isIntersecting) return;
          links.forEach(a => a.classList.remove('active'));
          const a = map.get(en.target.id); if(a) a.classList.add('active');
        });
      }, { rootMargin:'-45% 0px -50% 0px' });
      map.forEach((_, id) => { const sec = document.getElementById(id); if(sec) sio.observe(sec); });
    }
    const toTop = document.getElementById('toTop');
    const onScroll = () => toTop.classList.toggle('show', window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive:true }); onScroll();
    toTop.addEventListener('click', () => window.scrollTo({ top:0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  })();

