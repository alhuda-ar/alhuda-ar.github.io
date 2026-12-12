import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, getDocs, collection, serverTimestamp, increment, runTransaction, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyDHKNywy1vuzskBAJjD0QRMlhjNuI-r57Q",
  authDomain: "alhuda-ar.firebaseapp.com",
  projectId: "alhuda-ar",
  storageBucket: "alhuda-ar.firebasestorage.app",
  messagingSenderId: "6966963823",
  appId: "1:6966963823:web:1bf1577072e8cfa9ae679a",
  measurementId: "G-7H23D23WKM"
});
const auth = getAuth(app), db = getFirestore(app);
auth.languageCode = 'ar';
const $ = id => document.getElementById(id);
const toEmail = phone => phone + '@alhuda-ar.app';
const ADMINS = ['opaidamazed@gmail.com','obaidamazed@gmail.com','016nooralhuda@gmail.com','01019771940@alhuda-ar.app','01223093974@alhuda-ar.app'];
const isAdmin = u => !!(u && u.email && ADMINS.includes(u.email.toLowerCase()));

/* ---- icons ---- */
const P = {
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  school:'<path d="M3 10 12 5l9 5-9 5z"/><path d="M7 12.5V17c0 1 2.5 2 5 2s5-1 5-2v-4.5"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
const svg = k => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
document.querySelectorAll('.ic[data-i]').forEach(el => el.innerHTML = svg(el.dataset.i));
document.querySelectorAll('.eye').forEach(b => {
  b.innerHTML = svg('eye');
  b.addEventListener('click', () => { const i = $(b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; });
});

/* ---- helpers ---- */
const msg = (el, t, ok) => { el.textContent = t || ''; el.classList.toggle('ok', !!ok); };
const clearErr = () => document.querySelectorAll('.inp.err').forEach(x => x.classList.remove('err'));
const bad = (id, text, el) => { $(id).closest('.inp')?.classList.add('err'); $(id).focus(); msg(el, text); return false; };
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
const phoneOk = s => /^01\d{9}$/.test(s);
const arName = s => /^[\u0600-\u06FF\s]{2,}$/.test(s.trim());
document.querySelectorAll('input[type=tel]').forEach(i => i.addEventListener('input', () => { i.value = digits(i.value).slice(0, 11); }));
document.querySelectorAll('.inp input,.inp select').forEach(i => i.addEventListener('input', () => i.closest('.inp').classList.remove('err')));
const ERR = {
  'auth/email-already-in-use':'رقم الموبايل ده مسجل قبل كده، جرب تسجل دخول.',
  'auth/invalid-credential':'رقم الموبايل أو كلمة السر غلط.',
  'auth/user-not-found':'مفيش حساب بالرقم ده.',
  'auth/wrong-password':'كلمة السر غلط.',
  'auth/weak-password':'كلمة السر ضعيفة، لازم ٦ أحرف على الأقل.',
  'auth/too-many-requests':'محاولات كتير، استنى شوية وحاول تاني.',
  'auth/network-request-failed':'مشكلة في الاتصال بالإنترنت.',
  'auth/operation-not-allowed':'تسجيل الدخول بالإيميل/كلمة السر مش مفعّل في Firebase (Authentication ← Sign-in method).',
  'auth/configuration-not-found':'خدمة Authentication مش مفعّلة في Firebase، دوس Get started في Authentication.',
  'auth/unauthorized-domain':'الدومين ده مش مضاف في Authorized domains في Firebase.',
  'permission-denied':'مش مسموح بحفظ البيانات، راجع قواعد Firestore.',
  'failed-precondition':'قاعدة بيانات Firestore لسه متعملتش في Firebase.',
  'not-found':'قاعدة بيانات Firestore لسه متعملتش في Firebase.',
  'unavailable':'تعذر الوصول لـ Firestore، اتأكد إنها اتعملت وجرب تاني.'
};
const errText = e => ERR[e.code] || ('حصلت مشكلة، حاول تاني. (' + (e.code || e.message || 'unknown') + ')');

/* ---- page / views ---- */
const page = $('authPage');
const views = { login:$('vLogin'), signup:$('vSignup'), profile:$('vProfile') };
function show(v){
  Object.entries(views).forEach(([k, el]) => el.hidden = k !== v);
  page.hidden = false; document.body.classList.add('modal-open'); page.scrollTop = 0;
  clearErr(); ['lMsg','sMsg'].forEach(i => msg($(i), ''));
  if(v === 'signup') goStep(1);
  navTo({ login:'/login/', signup:'/signup/', profile:'/studentprofile/' }[v]);
}
function hide(keep){ const was = !page.hidden; page.hidden = true; document.body.classList.remove('modal-open'); if(was && keep !== true) navTo('/'); }
$('apBack').addEventListener('click', () => hide());
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !page.hidden) hide(); });
page.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => show(b.dataset.go)));

/* ---- segmented choices ---- */
const choice = { mode:'', gender:'' };
[['modeSeg','mode'], ['genderSeg','gender']].forEach(([id, key]) => {
  $(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    choice[key] = b.dataset.v;
    $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  });
});

/* ---- steps ---- */
let step = 1;
const LBL = ['', 'الخطوة الأولى', 'الخطوة الثانية', 'الخطوة الثالثة'];
function goStep(n){
  step = n;
  document.querySelectorAll('#signupForm .step').forEach(s => s.hidden = +s.dataset.step !== n);
  $('progLbl').textContent = LBL[n]; $('progPct').textContent = Math.round(n / 3 * 100) + '%';
  $('progBar').style.width = (n / 3 * 100) + '%';
  $('stepBack').hidden = n === 1;
  $('stepNext').textContent = n === 3 ? 'إنشاء الحساب' : 'التالي';
  msg($('sMsg'), ''); clearErr();
}
$('stepBack').addEventListener('click', () => goStep(step - 1));
function validate(n){
  const m = $('sMsg'); clearErr();
  if(n === 1){
    for(const id of ['n1','n2','n3','n4']) if(!arName($(id).value)) return bad(id, 'اكتب الأسماء الأربعة بالعربي.', m);
    if(!phoneOk($('sPhone').value)) return bad('sPhone', 'رقم الموبايل لازم يبدأ بـ 01 ويكون 11 رقم.', m);
    if(!$('sGrade').value) return bad('sGrade', 'اختار الصف الدراسي.', m);
  }
  if(n === 2){
    if(!phoneOk($('sParent').value)) return bad('sParent', 'رقم ولي الأمر لازم يبدأ بـ 01 ويكون 11 رقم.', m);
    if($('sParent').value === $('sPhone').value) return bad('sParent', 'رقم ولي الأمر لازم يكون مختلف عن رقمك.', m);
    if($('sSchool').value.trim().length < 2) return bad('sSchool', 'اكتب اسم المدرسة.', m);
    if(!choice.mode) return msg(m, 'اختار سنتر ولا أونلاين.'), false;
  }
  if(n === 3){
    if(!choice.gender) return msg(m, 'اختار ذكر ولا أنثى.'), false;
    if(!/^\S+@\S+\.\S+$/.test($('sEmail').value.trim())) return bad('sEmail', 'اكتب بريد إلكتروني صحيح.', m);
    if($('sPass').value.length < 6) return bad('sPass', 'كلمة السر لازم ٦ أحرف على الأقل.', m);
    if($('sPass').value !== $('sPass2').value) return bad('sPass2', 'كلمتي السر مش متطابقتين.', m);
  }
  return true;
}

/* ---- state & profile ---- */
let profile = null;
const STATUS = {
  pending:['قيد المراجعة', 'طلبك قيد المراجعة، وهنفعّل حسابك خلال ساعات.'],
  active:['مفعّل', 'حسابك مفعّل. بالتوفيق!'],
  suspended:['موقوف', 'حسابك موقوف حاليًا، كلّمنا لو محتاج مساعدة.']
};
async function loadProfile(u){
  try{ const s = await getDoc(doc(db, 'users', u.uid)); profile = s.exists() ? s.data() : null; }
  catch(e){ profile = null; }
  syncOwned();
}
function syncOwned(){
  Object.keys(FULL).forEach(k => delete FULL[k]);
  ownedSet.clear();
  const pu = profile && profile.purchased;
  if(pu && typeof pu === 'object') Object.keys(pu).forEach(k => ownedSet.add(k));
  window.__acc.admin = isAdmin(auth.currentUser);
}
function paintBtn(u){
  const name = (profile && profile.n1) || (u && u.displayName || '').split(' ')[0] || '';
  $('authBtn').classList.toggle('in', !!u);
  $('authNm').textContent = u ? (isAdmin(u) ? 'لوحة التحكم' : (name || 'حسابي')) : 'دخول';
  $('authAv').textContent = u ? (name[0] || '؟') : '';
}
function paintProfile(u){
  const p = profile || {};
  const full = p.fullName || u.displayName || '';
  const st = STATUS[p.status] ? p.status : 'pending';
  $('pfAv').textContent = full.trim()[0] || '؟';
  $('pfName').textContent = full;
  $('pfBadge').textContent = STATUS[st][0]; $('pfBadge').className = 'pf-badge ' + st;
  $('pfNote').textContent = STATUS[st][1];
  const since = u.metadata.creationTime ? new Date(u.metadata.creationTime).toLocaleDateString('ar-EG', { year:'numeric', month:'long', day:'numeric' }) : '';
  const rows = [
    ['الصف الدراسي', p.grade], ['رقم الموبايل', p.phone], ['المدرسة', p.school],
    ['طريقة الدراسة', p.mode === 'center' ? 'سنتر' : p.mode === 'online' ? 'أونلاين' : ''],
    ['تاريخ الانضمام', since]
  ].filter(r => r[1]);
  $('pfList').innerHTML = rows.map(r => `<div><span>${r[0]}</span><b></b></div>`).join('');
  $('pfList').querySelectorAll('b').forEach((b, i) => b.textContent = rows[i][1]);
}
let _authOk; const authReady = new Promise(r => { _authOk = r; });
onAuthStateChanged(auth, async u => {
  if(u) await loadProfile(u); else { profile = null; syncOwned(); }
  paintBtn(u);
  if(!document.getElementById('secPage').hidden && spView === 'courses') paintSec('courses');
  if(u && !page.hidden && !views.profile.hidden) paintProfile(u);
  if(!u) closeDash(); else if(!$('dashPage').hidden) paintDash(u);
  _authOk();
});
$('authBtn').addEventListener('click', async () => {
  const u = auth.currentUser;
  if(u && isAdmin(u)) openAdmin();
  else if(u){ await loadProfile(u); paintBtn(u); route(u); }
  else show('login');
});


/* ---- student dashboard ---- */
const dIc = (d, n = 20) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const DI = {
  overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  videos:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  notes:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
  courses:'<path d="M3 10 12 5l9 5-9 5z"/><path d="M7 12.5V17c0 1 2.5 2 5 2s5-1 5-2v-4.5"/>',
  exams:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="m9 14 2 2 4-4"/>',
  fees:'<path d="M5 4h14v17l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 9h6M9 13h6"/>',
  schedule:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wallet:'<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="16.5" cy="13.5" r="1.3"/>',
  chev:'<path d="m15 6-6 6 6 6"/>',
  user:P.user, phone:P.phone, mail:P.mail, school:P.school, book:P.book,
  parent:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 5a3.5 3.5 0 0 1 0 7M18 14.8c2 .6 3.5 2.2 3.5 5.2"/>',
  monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  shield:'<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'
};
const TABS = [
  ['overview','نظرة عامة'], ['videos','الفيديوهات'], ['notes','المذكرات'], ['courses','الكورسات'],
  ['exams','الامتحانات'], ['fees','المصروفات'], ['schedule','جدول السنتر']
];
const SOON = {
  exams:['الامتحانات','هتلاقي هنا امتحاناتك ونتايجها قريبًا.'],
  schedule:['جدول السنتر','مواعيد حصصك في السنتر هتظهر هنا قريبًا.']
};
const CENTER_SCHEDULE = [
  { name:'سنتر برافو - جليم', stage:'إعدادية', rows:[
    ['الأحد','الثالث الإعدادي','4:00 م'],
    ['الاثنين','الأول الإعدادي','1:30 م'],
    ['الاثنين','الثاني الإعدادي','3:30 م'] ] },
  { name:'سنتر إنفينيتي', stage:'ثانوية', rows:[
    ['الأربعاء','الثاني الثانوي – بكالوريا','1:30 م'] ] },
  { name:'سنتر فيوتشر اللاجتية', stage:'ثانوية', rows:[
    ['الثلاثاء','الثاني الثانوي – عام','4:00 م'],
    ['الثلاثاء','الثاني الثانوي – بكالوريا','6:00 م'] ] }
];
const scheduleH = () => '<div class="cs-grid">' + CENTER_SCHEDULE.map(c => `<div class="cs-card"><span class="cs-ribbon">طلبة السناتر فقط</span><div class="cs-head"><h3>${esc(c.name)}</h3><span class="cs-tag">${esc(c.stage)}</span></div><div class="cs-list">${c.rows.map(r => `<div class="cs-row"><span class="cs-day">${esc(r[0])}</span><span class="cs-grade">${esc(r[1])}</span><span class="cs-time">${dIc(DI.clock, 16)}${esc(r[2])}</span></div>`).join('')}</div></div>`).join('') + '</div>';
const GKEY = { 'الأول الإعدادي':'prep1', 'الثاني الإعدادي':'prep2', 'الثالث الإعدادي':'prep3', 'الأول الثانوي':'sec1', 'الثاني الثانوي':'sec2' };
const money = n => (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('ar-EG', { maximumFractionDigits:2 });
let dTab = 'overview', dCourse = -1;
const dGrade = () => GKEY[(profile || {}).grade];
const dContent = () => { const k = GKEY[(profile || {}).grade]; return (k && CONTENT[k]) || { videos:[], notes:[], courses:[] }; };

function route(u){
  if(profile && profile.status === 'active'){ hide(true); openDash(u); }
  else { paintProfile(u); show('profile'); }
}
function openDash(u, tab = 'overview', course = -1){
  dTab = tab; dCourse = course;
  $('dashPage').hidden = false; document.body.classList.add('modal-open');
  paintDash(u); $('dashPage').scrollTop = 0;
  navTo(dashPath());
  countMoney(Number((profile || {}).balance) || 0);
}
function countMoney(v){
  const el = $('dpBal');
  if(!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now();
  const tick = t => { const p = Math.min((t - t0) / 1100, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = money(Number.isInteger(v) ? Math.round(v * e) : v * e) + ' ج.م'; if(p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const dashPath = () => '/studentprofile/' + (dCourse >= 0 ? 'courses/' + (dCourse + 1) + '/' : dTab === 'overview' ? '' : TAB_SLUG[dTab] + '/');
function closeDash(){ const was = !$('dashPage').hidden; $('dashPage').hidden = true; document.body.classList.remove('modal-open'); if(was) navTo('/'); }
function paintDash(u){
  const p = profile || {}, name = p.fullName || u.displayName || '';
  $('dpName').textContent = name;
  $('dpAvFb').innerHTML = dIc(DI.user, 54);
  $('dpWi').innerHTML = dIc(DI.wallet, 24); $('dpWc').innerHTML = dIc(DI.chev, 18);
  $('dpBal').textContent = money(p.balance) + ' ج.م';
  $('dpWallet').href = '#';
  $('wlWa').href = 'https://wa.me/201019771940?text=' + encodeURIComponent('أهلاً ميس، عايز أشحن رصيد في محفظتي.\nالاسم: ' + name + '\nرقم الموبايل: ' + (p.phone || ''));
  const chip = (ic, l, v) => v ? `<div class="dp-chip"><span class="ci">${dIc(DI[ic], 19)}</span><div><small>${l}</small><b>${esc(v)}</b></div></div>` : '';
  $('dpChips').innerHTML = chip('phone', 'الهاتف', p.phone) + chip('book', 'الصف الدراسي', p.grade) + chip('monitor', 'طريقة الدراسة', p.mode === 'center' ? 'سنتر' : p.mode === 'online' ? 'أونلاين' : '');
  $('dpNav').innerHTML = TABS.map(([k, t]) => `<button type="button" class="dp-nav" data-tab="${k}"><span class="ni">${dIc(DI[k], 20)}</span>${t}<span class="nc">${dIc(DI.chev, 16)}</span></button>`).join('');
  paintTab();
}
function paintTab(){
  const u = auth.currentUser, p = profile || {}, box = $('dpMain'), d = dContent();
  $('dpNav').querySelectorAll('.dp-nav').forEach(b => b.toggleAttribute('aria-current', false) || (b.dataset.tab === dTab && b.setAttribute('aria-current', 'page')));
  const head = t => `<h2 class="dp-h">${t}</h2>`;
  if(dTab === 'overview'){
    const since = u && u.metadata.creationTime ? new Date(u.metadata.creationTime).toLocaleDateString('ar-EG', { year:'numeric', month:'long', day:'numeric' }) : '';
    const rows = [
      ['user','الاسم الكامل', p.fullName || (u && u.displayName)], ['book','الصف الدراسي', p.grade], ['phone','رقم الموبايل', p.phone],
      ['parent','رقم ولي الأمر', p.parentPhone], ['school','اسم المدرسة', p.school],
      ['monitor','طريقة الدراسة', p.mode === 'center' ? 'سنتر' : p.mode === 'online' ? 'أونلاين' : ''],
      ['mail','البريد الإلكتروني', p.email], ['user','النوع', p.gender === 'male' ? 'ذكر' : p.gender === 'female' ? 'أنثى' : ''],
      ['schedule','تاريخ الانضمام', since], ['shield','حالة الحساب', 'مفعّل'], ['wallet','الرصيد', money(p.balance) + ' ج.م']
    ].filter(r => r[2]);
    box.innerHTML = head('معلومات عامة') + '<div class="dp-grid">' + rows.map(r => `<div class="dp-info"><span class="ci">${dIc(DI[r[0]], 21)}</span><div><small>${r[1]}</small><b>${r[0] === 'mail' ? '<bdi dir="ltr">' + esc(r[2]) + '</bdi>' : esc(r[2])}</b></div></div>`).join('') + '</div>';
  }else if(dTab === 'videos'){
    box.innerHTML = head('الفيديوهات التعليمية') + (d.videos.map(vidH).join('') || EMPTY);
  }else if(dTab === 'notes'){
    box.innerHTML = head('المذكرات والملازم') + (d.notes.map(fileH).join('') || EMPTY);
  }else if(dTab === 'courses'){
    let c = d.courses[dCourse];
    if(c && isLocked(c)){ const ix = dCourse; dCourse = -1; c = null; navTo(dashPath()); setTimeout(() => openBuy(dGrade(), ix, 'dash'), 0); }
    if(c){
      const ix = dCourse;
      const shell = inner => `<button type="button" class="dp-link" data-dback>← الكورسات</button>${head(esc(c.t))}<p style="color:var(--text-soft);line-height:1.8;margin-bottom:8px">${esc(c.desc || '')}</p>${inner}`, det = detailOf(c);
      if(det) box.innerHTML = shell(courseParts(det));
      else{
        box.innerHTML = shell('<p class="sub-h">جاري تحميل المحتوى…</p>');
        const ok = () => dTab === 'courses' && dCourse === ix;
        window.__loadCourse(c)
          .then(dd => { if(ok()) box.innerHTML = shell(courseParts(dd)); })
          .catch(() => { if(ok()) box.innerHTML = shell('<p class="sub-h">تعذر تحميل المحتوى. اتأكد إنك مشترك في الكورس وحاول تاني.</p>'); });
      }
    }
    else box.innerHTML = head('الكورسات') + (d.courses.length ? '<div class="cgrid">' + d.courses.map(courseCard).join('') + '</div>' : EMPTY);
  }else if(dTab === 'fees'){
    const toD = v => v && typeof v.toDate === 'function' ? v.toDate() : v instanceof Date ? v : (v && v.seconds ? new Date(v.seconds * 1000) : null);
    const fmt = d => d ? d.toLocaleDateString('ar-EG', { year:'numeric', month:'long', day:'numeric' }) + ' – ' + d.toLocaleTimeString('ar-EG', { hour:'numeric', minute:'2-digit' }) : 'التاريخ غير متاح';
    const pu = (profile && profile.purchased) || {};
    const items = Object.keys(pu).map(id => ({ id, d:toD(pu[id].at), price:Number(pu[id].price) || 0, title:pu[id].title || 'كورس' }))
      .sort((a, b) => (b.d ? b.d.getTime() : 0) - (a.d ? a.d.getTime() : 0));
    const total = items.reduce((a, x) => a + x.price, 0);
    const card = (ic, l, v) => `<div class="dp-info"><span class="ci">${dIc(DI[ic], 21)}</span><div><small>${l}</small><b>${v}</b></div></div>`;
    box.innerHTML = head('المصروفات') + '<div class="dp-grid">' + card('fees', 'إجمالي ما دفعته في الكورسات', money(total) + ' ج.م') + card('courses', 'عدد الكورسات المشترك فيها', nfmt(items.length)) + card('wallet', 'رصيد المحفظة الحالي', money(profile && profile.balance) + ' ج.م') + '</div>'
      + (items.length
        ? '<h3 class="fee-t">سجل الاشتراكات</h3><div class="fee-list">' + items.map(x => `<div class="fee-row"><span class="fi">${dIc(DI.courses, 22)}</span><div class="fm"><b>${esc(x.title)}</b><small>${fmt(x.d)}</small></div><span class="fp">- ${money(x.price)} ج.م</span></div>`).join('') + '</div>'
        : `<div class="dp-empty"><div class="ei">${dIc(DI.fees, 32)}</div><h3>مفيش اشتراكات لسه</h3><p>أول ما تشترك في كورس مدفوع هتلاقي هنا سجل بكل المبالغ اللي دفعتها.</p></div>`);
  }else if(dTab === 'schedule'){
    box.innerHTML = head('جدول السنتر') + scheduleH();
  }else{
    const [t, m] = SOON[dTab];
    box.innerHTML = head(t) + `<div class="dp-empty"><div class="ei">${dIc(DI[dTab], 32)}</div><h3>قريبًا</h3><p>${m}</p></div>`;
  }
}
$('dpNav').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if(!b) return;
  dTab = b.dataset.tab; dCourse = -1; paintTab(); navTo(dashPath()); $('dashPage').scrollTo({ top: $('dpMain').offsetTop - 80, behavior:'smooth' });
});
$('dpMain').addEventListener('click', e => {
  const x = e.target.closest('[data-dl]'); if(x) return dl(x.dataset.dl);
  const bb = e.target.closest('[data-buy]'); if(bb) return openBuy(dGrade(), +bb.dataset.buy, 'dash');
  const c = e.target.closest('[data-course]'); if(c){
    const cc = dContent().courses[+c.dataset.course];
    if(cc && isLocked(cc)) return openBuy(dGrade(), +c.dataset.course, 'dash');
    dCourse = +c.dataset.course; paintTab(); navTo(dashPath()); return;
  }
  if(e.target.closest('[data-dback]')){ dCourse = -1; paintTab(); navTo(dashPath()); return; }
  if(e.target.closest('[data-sub]')) closeDash();
});
$('dpBack').addEventListener('click', closeDash);
$('dpOut').addEventListener('click', async () => { await signOut(auth); closeDash(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !$('dashPage').hidden) closeDash(); });

/* ---- محتوى الكورسات المدفوعة (محمي في courseContent) ---- */
window.__loadCourse = async c => {
  if(!(priceOf(c) > 0) || Array.isArray(c.videos)) return c;
  if(FULL[c.id]) return FULL[c.id];
  const sn = await getDoc(doc(db, 'courseContent', String(c.id)));
  const d = sn.exists() ? sn.data() : {};
  return (FULL[c.id] = { videos:d.videos || [], files:d.files || [] });
};

/* ---- course purchase (wallet) ---- */
const buyEl = $('buyPage'), buyBody = $('buyBody');
let BUY = null, buying = false;
const closeBuy = () => { buyEl.hidden = true; BUY = null; };
function enterCourse(b){
  if(b.ctx === 'dash'){ dTab = 'courses'; dCourse = b.ci; paintTab(); navTo(dashPath()); }
  else { curGrade = b.g; paintSec('course', b.ci); }
}
window.openBuy = async (g, ci, ctx) => {
  await authReady;
  const c = ((CONTENT[g] || DEF).courses || [])[ci]; if(!c) return;
  BUY = { g, ci, ctx, c };
  if(!isLocked(c)){ BUY = null; return enterCourse({ g, ci, ctx }); }
  renderBuy();
  buyEl.hidden = false; buyEl.scrollTop = 0;
};
function renderBuy(){
  const { c } = BUY, u = auth.currentUser, price = priceOf(c);
  const nv = c.nv != null ? c.nv : (c.videos || []).length, nf = c.nf != null ? c.nf : (c.files || []).length;
  const meta = `<div class="bp-m"><span>🎬 ${nfmt(nv)} فيديو</span><span>📄 ${nfmt(nf)} ملف</span></div>`;
  const head = `<button type="button" class="bp-x" data-bclose>← رجوع</button><div class="bp-th">${c.img ? `<img src="${esc(c.img)}" alt="" onerror="this.remove()">` : '⭐'}</div><h3>${esc(c.t)}</h3><p class="bp-d">${esc(c.desc || '')}</p>${meta}`;
  let h = head, rows = `<div class="bp-r pr"><span>سعر الكورس</span><b>${money(price)} ج.م</b></div>`;
  if(!u){
    h += `<div class="bp-rows">${rows}</div><div class="bp-note">لازم تسجّل دخولك الأول عشان تقدر تشترك في الكورس.</div><button type="button" class="bp-btn" data-blogin>تسجيل الدخول</button>`;
  }else if(!profile || profile.status !== 'active'){
    h += `<div class="bp-rows">${rows}</div><div class="bp-note bad">حسابك لسه مش مفعّل، تقدر تشترك أول ما يتفعّل.</div>`;
  }else{
    const bal = Number(profile.balance) || 0, ok = bal + 1e-9 >= price, left = Math.round((bal - price) * 100) / 100;
    rows += `<div class="bp-r"><span>رصيد محفظتك</span><b>${money(bal)} ج.م</b></div>`;
    rows += ok ? `<div class="bp-r"><span>الرصيد بعد الاشتراك</span><b>${money(left)} ج.م</b></div>` : `<div class="bp-r bad"><span>المبلغ الناقص</span><b>${money(Math.round((price - bal) * 100) / 100)} ج.م</b></div>`;
    h += `<div class="bp-rows">${rows}</div>`;
    if(ok) h += `<div class="bp-note">هيتم خصم ${money(price)} ج.م من محفظتك وتدخل الكورس على طول.</div><button type="button" class="bp-btn" data-bconfirm>تأكيد الاشتراك وخصم ${money(price)} ج.م</button>`;
    else h += `<div class="bp-note bad">رصيدك مش كافي للاشتراك في الكورس. اشحن محفظتك وارجع كمّل.</div><a class="bp-btn" target="_blank" rel="noopener" href="${waSupport('أهلاً، عايز أشحن رصيد في حسابي عشان أشترك في كورس: ' + c.t + '\nالاسم: ' + (profile.fullName || u.displayName || '') + '\nرقم الموبايل: ' + (profile.phone || ''))}">اشحن رصيدك</a><button type="button" class="bp-btn alt" disabled>الاشتراك في الكورس</button>`;
  }
  buyBody.innerHTML = h;
}
async function confirmBuy(btn){
  if(buying || !BUY) return;
  const u = auth.currentUser; if(!u) return;
  const b = BUY, c = b.c, price = priceOf(c), cid = String(c.id);
  if(!/^[\w-]+$/.test(cid) || !(price > 0)) return;
  buying = true; btn.disabled = true; btn.textContent = 'جاري الاشتراك…';
  const ref = doc(db, 'users', u.uid);
  try{
    const r = await runTransaction(db, async tx => {
      const sn = await tx.get(ref);
      if(!sn.exists()) throw { code:'no-profile' };
      const d = sn.data();
      if(d.status !== 'active') throw { code:'inactive' };
      const bal = Number(d.balance) || 0;
      if(d.purchased && d.purchased[cid]) return { balance:bal, purchased:d.purchased };
      if(bal + 1e-9 < price) throw { code:'insufficient', balance:bal };
      const nb = Math.round((bal - price) * 100) / 100;
      tx.update(ref, { balance:nb, lastPurchase:cid, ['purchased.' + cid]:{ at:serverTimestamp(), price, title:c.t || '' } });
      return { balance:nb, purchased:{ ...(d.purchased || {}), [cid]:{ at:new Date(), price, title:c.t || '' } } };
    });
    profile = { ...profile, balance:r.balance, purchased:r.purchased }; syncOwned();
    if(!$('dashPage').hidden) $('dpBal').textContent = money(r.balance) + ' ج.م';
    closeBuy(); window.toast && toast('تم الاشتراك في الكورس بنجاح');
    enterCourse(b);
  }catch(err){
    if(err && err.code === 'insufficient'){ profile = { ...profile, balance:err.balance }; renderBuy(); window.toast && toast('رصيدك مش كافي للاشتراك', 'err'); }
    else{ renderBuy(); window.toast && toast(err && err.code === 'permission-denied' ? 'مفيش صلاحية لإتمام الاشتراك، كلّم الدعم' : 'تعذر إتمام الاشتراك: ' + ((err && err.code) || 'error'), 'err'); }
  }
  buying = false;
}
buyEl.addEventListener('click', e => {
  if(e.target === buyEl || e.target.closest('[data-bclose]')) return closeBuy();
  if(e.target.closest('[data-blogin]')){ closeBuy(); return show('login'); }
  const cb = e.target.closest('[data-bconfirm]'); if(cb) confirmBuy(cb);
});
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !buyEl.hidden){ e.stopPropagation(); closeBuy(); } }, true);

/* ---- wallet top-up modal ---- */
const walletEl = $('walletPage');
const openWallet = () => { $('wlIc').innerHTML = dIc(DI.wallet, 34); walletEl.hidden = false; };
const closeWallet = () => { walletEl.hidden = true; };
$('dpWallet').addEventListener('click', e => { e.preventDefault(); openWallet(); });
walletEl.addEventListener('click', e => { if(e.target === walletEl || e.target.closest('[data-wclose]')) closeWallet(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !walletEl.hidden){ e.stopPropagation(); closeWallet(); } }, true);

/* ---- activity tracking: videos watched / files downloaded (saved inside the student's own doc) ---- */
const seenAct = new Map();
window.__canTrack = () => { const u = auth.currentUser; return !!(u && !isAdmin(u)); };
window.__track = async (kind, key, title) => {
  try{
    const u = auth.currentUser, f = kind === 'v' ? 'watched' : kind === 'd' ? 'downloaded' : '';
    if(!f || !u || isAdmin(u) || !/^[\w-]{3,80}$/.test(key || '')) return;
    const sk = f + ':' + key, now = Date.now(), last = seenAct.get(sk) || 0;
    if(kind === 'v' ? last : now - last < 4000) return;
    seenAct.set(sk, now);
    const pth = f + '.' + key;
    await updateDoc(doc(db, 'users', u.uid), { [pth + '.t']:String(title || '').trim().slice(0, 120), [pth + '.at']:serverTimestamp(), [pth + '.n']:increment(1) });
  }catch(e){ console.warn('activity not saved:', (e && e.code) || e); }
};

/* ---- login ---- */
$('loginForm').addEventListener('submit', async e => {
  e.preventDefault(); clearErr();
  const raw = $('lPhone').value.trim(), isMail = raw.includes('@'), phone = digits(raw), pass = $('lPass').value, m = $('lMsg'), btn = e.submitter;
  if(!isMail && !phoneOk(phone)) return bad('lPhone', 'اكتب رقم موبايل صحيح (11 رقم يبدأ بـ 01).', m);
  if(!pass) return bad('lPass', 'اكتب كلمة السر.', m);
  btn.disabled = true; msg(m, '');
  try{
    const { user } = await signInWithEmailAndPassword(auth, isMail ? raw : toEmail(phone), pass);
    await loadProfile(user); paintBtn(user); paintProfile(user);
    e.target.reset();
    if(isAdmin(user)){ hide(true); openAdmin(); } else route(user);
  }catch(err){ msg(m, errText(err)); }
  btn.disabled = false;
});

/* ---- signup ---- */
$('signupForm').addEventListener('submit', async e => {
  e.preventDefault();
  if(!validate(step)) return;
  if(step < 3){ goStep(step + 1); return; }
  const m = $('sMsg'), btn = $('stepNext');
  const names = ['n1','n2','n3','n4'].map(id => $(id).value.trim().replace(/\s+/g, ' '));
  const data = {
    n1:names[0], fullName:names.join(' '), phone:$('sPhone').value, grade:$('sGrade').value,
    parentPhone:$('sParent').value, school:$('sSchool').value.trim(), mode:choice.mode,
    gender:choice.gender, email:$('sEmail').value.trim(), status:'pending'
  };
  btn.disabled = true; msg(m, '');
  let created = null;
  try{
    const { user } = await createUserWithEmailAndPassword(auth, toEmail(data.phone), $('sPass').value);
    created = user;
    await updateProfile(user, { displayName:data.fullName });
    await setDoc(doc(db, 'users', user.uid), { ...data, createdAt:serverTimestamp() });
    profile = data; paintBtn(user); paintProfile(user);
    e.target.reset(); choice.mode = choice.gender = '';
    document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    show('profile');
  }catch(err){
    console.error(err);
    if(created){ try{ await created.delete(); }catch(_){} }
    msg(m, errText(err));
    if(err.code === 'auth/email-already-in-use'){ goStep(1); $('sPhone').closest('.inp').classList.add('err'); msg($('sMsg'), errText(err)); }
  }
  btn.disabled = false;
});

/* ---- logout ---- */
$('logoutBtn').addEventListener('click', async () => { await signOut(auth); hide(); });

/* ---- admin icons (multicolor) ---- */
const AI = {
  home:'<rect x="3" y="3" width="8" height="8" rx="2.2" fill="#38BDF8"/><rect x="13" y="3" width="8" height="5.5" rx="2" fill="#F472B6"/><rect x="13" y="10.5" width="8" height="10.5" rx="2.2" fill="#FBBF24"/><rect x="3" y="13" width="8" height="8" rx="2.2" fill="#34D399"/>',
  students:'<circle cx="17" cy="8.5" r="2.7" fill="#F472B6"/><path d="M15.6 13.8c3.2.1 5.9 1.9 5.9 5.4h-4.3c0-2-.5-3.8-1.6-5.4z" fill="#A78BFA"/><circle cx="9" cy="8" r="3.6" fill="#FBBF24"/><path d="M2.5 20.5c0-3.7 2.9-5.9 6.5-5.9s6.5 2.2 6.5 5.9z" fill="#38BDF8"/>',
  videos:'<rect x="2.5" y="5" width="19" height="14" rx="3.5" fill="#F87171"/><path d="M10 9l5.6 3-5.6 3z" fill="#fff"/><circle cx="19" cy="7.8" r="1.1" fill="#FDE68A"/>',
  notes:'<path d="M6 3h8.2L20 8.8V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#38BDF8"/><path d="M14.2 3v4a1.8 1.8 0 0 0 1.8 1.8h4z" fill="#BAE6FD"/><rect x="7" y="12" width="10" height="1.8" rx=".9" fill="#fff"/><rect x="7" y="15.5" width="7" height="1.8" rx=".9" fill="#FDE68A"/>',
  courses:'<path d="M12 3.5 22 8.5 12 13.5 2 8.5z" fill="#A78BFA"/><path d="M6 11.8v4.4c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.4l-6 3z" fill="#7C3AED"/><path d="M21 9.2v5" stroke="#FBBF24" stroke-width="1.6" stroke-linecap="round"/><circle cx="21" cy="16" r="1.3" fill="#FBBF24"/>',
  reviews:'<path d="M5 4h14a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 19 17h-6l-4.5 3.5V17H5a2.5 2.5 0 0 1-2.5-2.5v-8A2.5 2.5 0 0 1 5 4z" fill="#34D399"/><path d="M12 6.4l1.3 2.6 2.8.4-2 2 .5 2.8L12 12.8 9.4 14.2l.5-2.8-2-2 2.8-.4z" fill="#FEF08A"/>',
  logout:'<path d="M4 4h8a2 2 0 0 1 2 2v3h-2V6H4v12h8v-3h2v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#F87171"/><path d="M15.5 8.2 20.5 12l-5 3.8V13H9v-2h6.5z" fill="#FBBF24"/>',
  site:'<circle cx="12" cy="12" r="9.5" fill="#38BDF8"/><path d="M4.2 9.2c2.6-.7 4.4.7 4.9 2.5.4 1.6-.9 2.3-1.1 3.4-.2 1.3.9 2.1.3 3.5A9.5 9.5 0 0 1 4.2 9.2z" fill="#34D399"/><path d="M13.2 2.8c2.2.3 4.6 1.5 6 3.3.3 1.3-1.7 1.7-2.4 2.9-.6 1.2.5 2.4-.9 3.1-1.5.7-2.8-.6-2.8-2.1 0-1.3 1.1-1.7 1.1-2.9 0-1.1-1.4-1.8-1-4.3z" fill="#34D399"/><circle cx="16.5" cy="16.5" r="2.2" fill="#FDE68A"/>',
  plus:'<circle cx="12" cy="12" r="10" fill="#34D399"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  trash:'<path d="M5 7.5h14l-1 11.7a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8z" fill="#F87171"/><rect x="3.5" y="4.8" width="17" height="2.6" rx="1.3" fill="#FB923C"/><path d="M9.5 2.6h5l.7 2.2H8.8z" fill="#FBBF24"/><path d="M10 10.5v6.5M14 10.5v6.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
  up:'<circle cx="12" cy="12" r="10" fill="#38BDF8" opacity=".22"/><path d="M8 14.2l4-4.2 4 4.2" stroke="#38BDF8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  down:'<circle cx="12" cy="12" r="10" fill="#A78BFA" opacity=".22"/><path d="M8 9.8l4 4.2 4-4.2" stroke="#A78BFA" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  prev:'<circle cx="12" cy="12" r="10" fill="#38BDF8" opacity=".22"/><path d="M10 7.6l4.4 4.4-4.4 4.4" stroke="#38BDF8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  next:'<circle cx="12" cy="12" r="10" fill="#A78BFA" opacity=".22"/><path d="M14 7.6 9.6 12l4.4 4.4" stroke="#A78BFA" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  save:'<path d="M4 4h12l4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#34D399"/><rect x="7" y="4" width="8" height="5" rx="1" fill="#fff"/><rect x="7.5" y="13" width="9" height="7" rx="1.5" fill="#065F46" opacity=".45"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5" fill="#BAE6FD" stroke="#38BDF8" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="#FBBF24" stroke-width="2.6" stroke-linecap="round"/>',
  star:'<path class="sf" d="M12 2.8l2.8 5.9 6.4.9-4.7 4.5 1.2 6.4L12 17.5 6.3 20.5l1.2-6.4L2.8 9.6l6.4-.9z"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1" stroke="#38BDF8" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" stroke="#F472B6" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  user:'<circle cx="12" cy="8" r="4" fill="#FBBF24"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6z" fill="#38BDF8"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3" fill="#A78BFA"/><circle cx="9" cy="10" r="2" fill="#FDE68A"/><path d="M3 17l5-5 4 4 3-3 6 6v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#34D399"/>',
  text:'<rect x="3" y="3" width="18" height="18" rx="4.5" fill="#F472B6"/><path d="M8 8.5h8M12 8.5V16" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
  chat:'<path d="M5 4h14a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 19 17h-6l-4.5 3.5V17H5a2.5 2.5 0 0 1-2.5-2.5v-8A2.5 2.5 0 0 1 5 4z" fill="#FB923C"/><path d="M7.5 9h9M7.5 12.2h5.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
  tag:'<path d="M3 12.4V5a2 2 0 0 1 2-2h7.4a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8l-7.4 7.4a2 2 0 0 1-2.8 0l-7-7a2 2 0 0 1-.6-1.4z" fill="#FBBF24"/><circle cx="8" cy="8" r="1.8" fill="#fff"/>',
  phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" fill="#34D399"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="3" fill="#FBBF24"/><path d="M4.5 8.5 12 13.5l7.5-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  book:'<path d="M3 5.5C5.5 4.5 9 4.6 12 6.5v13c-3-1.9-6.5-2-9-1z" fill="#38BDF8"/><path d="M21 5.5c-2.5-1-6-.9-9 1v13c3-1.9 6.5-2 9-1z" fill="#818CF8"/>',
  school:'<path d="M3 21V9.5L12 3l9 6.5V21z" fill="#FB923C"/><rect x="9.5" y="13" width="5" height="8" rx="1" fill="#FEF3C7"/><circle cx="12" cy="9.2" r="1.7" fill="#fff"/>',
  monitor:'<rect x="2.5" y="4" width="19" height="13" rx="2.5" fill="#38BDF8"/><rect x="5" y="6.5" width="14" height="8" rx="1.2" fill="#BAE6FD" opacity=".5"/><path d="M8 20.5h8" stroke="#A78BFA" stroke-width="2.2" stroke-linecap="round"/>',
  wallet:'<rect x="3" y="6.5" width="18" height="13.5" rx="3.5" fill="#34D399"/><path d="M16 6.5V5a1.5 1.5 0 0 0-1.9-1.4L5.5 6.2" fill="none" stroke="#059669" stroke-width="1.8" stroke-linecap="round"/><circle cx="16.5" cy="13.2" r="1.7" fill="#FEF08A"/>',
  check:'<circle cx="12" cy="12" r="10" fill="#34D399"/><path d="M7.5 12.3l3 3 6-6.4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  ban:'<circle cx="12" cy="12" r="10" fill="#F87171"/><path d="M7 12h10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  clock:'<circle cx="12" cy="12" r="10" fill="#FBBF24"/><path d="M12 7v5l3.2 2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  warn:'<path d="M12 3 22 20H2z" fill="#FBBF24" stroke="#FBBF24" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.5v4.5" stroke="#78350F" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="#78350F"/>',
  chev:'<path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
};
AI.activity = '<path d="M3 12h4l3-8 4 16 3-8h4"/>';
AI.lock = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
const ai = k => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${AI[k]}</svg>`;
document.querySelectorAll('#adminPage [data-ic]').forEach(el => { el.innerHTML = ai(el.dataset.ic); });

/* ---- public reviews (stored inside site/content → field "reviews") ---- */
const adP = $('adminPage');
const REV_STATIC = [...document.querySelectorAll('#ttrack .quote')].map(q => {
  const w = ((q.querySelector('.who') || {}).textContent || '').trim(), i = w.indexOf('،');
  return { name:(i < 0 ? w : w.slice(0, i)).trim(), role:(i < 0 ? '' : w.slice(i + 1)).trim(), text:((q.querySelector('.text') || {}).textContent || '').trim(), img:'', rating:5, show:true };
});
let REV_SAVED = null;
const safeUrl = u => /^(\/(?!\/)|https?:\/\/)/i.test(u || '');
function quoteInner(r){
  const n = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
  return (safeUrl(r.img) ? `<img class="shot" src="${esc(r.img)}" alt="" loading="lazy" onerror="this.remove()">` : '')
    + (n ? `<div class="stars" role="img" aria-label="التقييم ${n} من 5">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></div>` : '')
    + `<p class="text">${esc(r.text || '')}</p><div class="who">${esc(r.name || '')}${r.role ? '، ' + esc(r.role) : ''}</div>`;
}
function renderReviews(){
  if(REV_SAVED === null) return;
  const list = REV_SAVED.filter(r => r && r.show !== false && r.text);
  $('testimonials').hidden = !list.length;
  document.querySelectorAll('a[href="#testimonials"]').forEach(a => { a.hidden = !list.length; });
  $('ttrack').innerHTML = list.map(r => `<div class="quote">${quoteInner(r)}</div>`).join('');
  $('ttrack').scrollLeft = 0;
  window.dispatchEvent(new Event('reviewsupdated'));
}

/* ---- site content (public read) ---- */
getDoc(doc(db, 'site', 'content')).then(s => {
  const d = s.exists() ? s.data() : {};
  Object.keys(d).forEach(k => {
    if(k === 'reviews'){ REV_SAVED = Array.isArray(d[k]) ? d[k] : null; return; }
    CONTENT[k] = { videos:[], notes:[], courses:[], ...d[k] };
    if(Array.isArray(CONTENT[k].courses)) CONTENT[k].courses = CONTENT[k].courses.map((c, i) => c && !c.id ? { ...c, id:k + '_' + i } : c);
  });
  renderReviews();
  if(!$('dashPage').hidden) paintTab();
}).catch(() => {}).finally(() => { if(window.__contentDone) window.__contentDone(); });

/* ---- admin panel ---- */
let users = [], adSec = 'home', stFilter = '', dirtyC = false, dirtyR = false, REVS = [];
const ED = { g:'prep1', data:null, saved:false };
const STL = { pending:'قيد المراجعة', active:'مفعّل', suspended:'موقوف' };
const STI = { pending:'clock', active:'check', suspended:'ban' };
const CONTENT_TABS = ['videos', 'notes', 'courses'];
const ADM_T = {
  home:['نظرة عامة', 'ملخص سريع لكل حاجة في المنصة'],
  stu:['الطلبة', 'راجع الحسابات، فعّل أو أوقف، واشحن الرصيد'],
  act:['نشاط الطلبة', 'مين شاهد الفيديوهات واشترك في الكورسات وحمّل الملازم'],
  videos:['الفيديوهات التعليمية', 'أضف فيديوهات يوتيوب لكل صف دراسي'],
  notes:['المذكرات والملازم', 'ملفات من جوجل درايف لكل صف دراسي'],
  courses:['الكورسات المميزة', 'كورسات بصورة وسعر ووصف وفيديوهات وملفات'],
  reviews:['آراء الطلاب', 'تحكم في الآراء اللي بتظهر في الصفحة الرئيسية']
};
const nfmt = n => Number(n || 0).toLocaleString('ar-EG');
const clone = x => JSON.parse(JSON.stringify(x));
const at = (base, p) => p.split('.').reduce((o, k) => o[k], base);
const isYt = v => /^[\w-]{11}$/.test(v || '');
const isDrive = v => /(?:\/d\/|[?&]id=)[\w-]+/.test(v || '');
const ytId = v => { v = (v || '').trim(); const m = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : v; };
const ytThumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const gTitle = k => (coursesData[k] || {}).title || '';
const gShort = k => gTitle(k).replace('الصف ', '');
const AV = ['#38BDF8', '#F472B6', '#FBBF24', '#34D399', '#A78BFA', '#FB923C'];
const avColor = s => AV[[...(s || '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
const modeTxt = m => m === 'center' ? 'سنتر' : m === 'online' ? 'أونلاين' : '';
const admPath = t => '/admin-dash/' + (ADM_SLUG[t] ? ADM_SLUG[t] + '/' : '');

let pricesSig = '';
async function syncPrices(){
  if(!isAdmin(auth.currentUser)) return;
  await window.__contentP;
  const m = {};
  Object.keys(CONTENT).forEach(k => ((CONTENT[k] || {}).courses || []).forEach(c => { const pr = priceOf(c); if(c && c.id && pr > 0) m[c.id] = pr; }));
  const sig = JSON.stringify(m); if(sig === pricesSig) return;
  try{ await setDoc(doc(db, 'site', 'prices'), m); pricesSig = sig; }catch(e){ window.toast && toast('تعذر مزامنة أسعار الكورسات: ' + (e.code || ''), 'err'); }
}
let hydOk = false, hydP = null;
function hydrateAdmin(){
  if(hydP) return hydP;
  hydP = (async () => {
    await window.__contentP;
    const m = {};
    (await getDocs(collection(db, 'courseContent'))).forEach(d => { m[d.id] = d.data(); });
    const legacy = [];
    Object.keys(CONTENT).forEach(k => ((CONTENT[k] || {}).courses || []).forEach(c => {
      if(!c || !(priceOf(c) > 0)) return;
      if(Array.isArray(c.videos) || Array.isArray(c.files)){ if(!legacy.includes(k)) legacy.push(k); c.videos = c.videos || []; c.files = c.files || []; }
      else{ const x = m[c.id] || {}; c.videos = x.videos || []; c.files = x.files || []; }
    }));
    for(const k of legacy){
      const b = writeBatch(db);
      const cs = CONTENT[k].courses.map(c => {
        if(!c || !(priceOf(c) > 0)) return c;
        b.set(doc(db, 'courseContent', String(c.id)), { videos:c.videos, files:c.files, g:k });
        return stripC(c);
      });
      b.set(doc(db, 'site', 'content'), { [k]:{ videos:CONTENT[k].videos || [], notes:CONTENT[k].notes || [], courses:cs } }, { merge:true });
      await b.commit();
    }
    hydOk = true;
    if(legacy.length) window.toast && toast('تم تأمين محتوى الكورسات المدفوعة');
  })().catch(err => { hydP = null; window.toast && toast('تعذر تحميل محتوى الكورسات المدفوعة: ' + ((err && err.code) || 'error'), 'err'); });
  return hydP;
}
function afterHydrate(){
  if(!hydOk || adP.hidden) return;
  if(!dirtyC) edLoad();
  else if(ED.data){
    const src = (CONTENT[ED.g] || {}).courses || [];
    ED.data.courses.forEach(c => { if(priceOf(c) > 0 && !c.videos.length && !c.files.length){ const o = src.find(x => x && x.id === c.id); if(o){ c.videos = clone(o.videos || []); c.files = clone(o.files || []); } } });
  }
  adTab(adSec);
}
function openAdmin(tab){
  if(!isAdmin(auth.currentUser)) return;
  syncPrices();
  hydrateAdmin().then(afterHydrate);
  adP.hidden = false; document.body.classList.add('modal-open');
  $('adUser').innerHTML = '<bdi dir="ltr">' + esc(auth.currentUser.email || '') + '</bdi>';
  if(!dirtyC || !ED.data) edLoad();
  if(!dirtyR) revLoad();
  loadUsers();
  adTab(tab || adSec || 'home');
}
function closeDrawer(){ $('adSide').classList.remove('open'); $('adBackdrop').classList.remove('open'); }
$('adBurger').addEventListener('click', () => { $('adSide').classList.toggle('open'); $('adBackdrop').classList.toggle('open'); });
$('adBackdrop').addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeDrawer(); });

function adTab(t){
  if(!ADM_T[t]) t = 'home';
  adSec = t;
  $('adTabs').querySelectorAll('.adm-ni').forEach(b => { b.removeAttribute('aria-current'); if(b.dataset.t === t) b.setAttribute('aria-current', 'page'); });
  $('adTitle').textContent = ADM_T[t][0]; $('adSub').textContent = ADM_T[t][1];
  $('adHome').hidden = t !== 'home'; $('adStu').hidden = t !== 'stu'; $('adAct').hidden = t !== 'act';
  $('adCon').hidden = !CONTENT_TABS.includes(t); $('adRev').hidden = t !== 'reviews';
  closeDrawer();
  if(t === 'home') paintHome();
  if(t === 'act') paintAct();
  if(CONTENT_TABS.includes(t)) paintEd();
  if(t === 'reviews') paintRev();
  paintSaveBar();
  $('adBody').scrollTop = 0;
  navTo(admPath(t));
}
$('adTabs').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if(b) adTab(b.dataset.t); });
$('adClose').addEventListener('click', () => {
  if((dirtyC || dirtyR) && !confirm('عندك تعديلات لسه متحفظتش. تقفل لوحة التحكم وتتجاهلها؟')) return;
  dirtyC = dirtyR = false;
  const was = !adP.hidden; adP.hidden = true; document.body.classList.remove('modal-open'); closeDrawer(); if(was) navTo('/');
});
$('adOut').addEventListener('click', async () => {
  if((dirtyC || dirtyR) && !confirm('عندك تعديلات لسه متحفظتش. تسجّل خروج وتتجاهلها؟')) return;
  dirtyC = dirtyR = false; await signOut(auth); $('adClose').click();
});

/* ---- save bar ---- */
function paintSaveBar(){
  const show = (CONTENT_TABS.includes(adSec) && dirtyC) || (adSec === 'reviews' && dirtyR);
  $('adSave').hidden = !show;
  if(show) $('adSaveTxt').textContent = adSec === 'reviews' ? 'عندك تعديلات على آراء الطلاب لسه متحفظتش' : 'عندك تعديلات على ' + gTitle(ED.g) + ' لسه متحفظتش';
}
function markDirty(){ if(adSec === 'reviews') dirtyR = true; else dirtyC = true; paintSaveBar(); }
$('adSaveBtn').addEventListener('click', () => adSec === 'reviews' ? saveRev() : saveEd());
$('adDiscard').addEventListener('click', () => {
  if(!confirm('تتجاهل كل التعديلات اللي معملتش لها حفظ؟')) return;
  if(adSec === 'reviews'){ revLoad(); paintRev(); } else { edLoad(); paintEd(); }
  paintSaveBar();
});

/* ---- home ---- */
function paintHome(){
  const c = k => users.filter(u => (u.status || 'pending') === k).length;
  const sum = k => Object.keys(coursesData).reduce((s, g) => s + ((CONTENT[g] || {})[k] || []).length, 0);
  const revN = (REV_SAVED === null ? REV_STATIC : REV_SAVED).length;
  const card = (ic, col, n, l, go, f) => `<button type="button" class="stc c-${col}" data-go="${go}"${f !== undefined ? ` data-f="${f}"` : ''}><span class="ni">${ai(ic)}</span><span><b>${nfmt(n)}</b><span class="l">${l}</span></span></button>`;
  const latest = users.slice(0, 5);
  $('adHome').innerHTML =
    `<div class="adm-h">${ai('students')}الطلبة</div><div class="stats">`
    + card('students', 'sky', users.length, 'إجمالي الطلبة', 'stu', '')
    + card('clock', 'amber', c('pending'), 'قيد المراجعة', 'stu', 'pending')
    + card('check', 'green', c('active'), 'حسابات مفعّلة', 'stu', 'active')
    + card('ban', 'red', c('suspended'), 'حسابات موقوفة', 'stu', 'suspended')
    + `</div><div class="adm-h">${ai('book')}المحتوى</div><div class="stats">`
    + card('videos', 'red', sum('videos'), 'فيديو تعليمي', 'videos')
    + card('notes', 'sky', sum('notes'), 'مذكرة وملزمة', 'notes')
    + card('courses', 'violet', sum('courses'), 'كورس مميز', 'courses')
    + card('reviews', 'amber', revN, 'رأي طالب', 'reviews')
    + `</div><div class="cols2"><div class="panel"><div class="adm-h">${ai('courses')}المحتوى حسب الصف</div><table class="gt"><thead><tr><th>الصف</th><th>فيديوهات</th><th>مذكرات</th><th>كورسات</th><th></th></tr></thead><tbody>`
    + Object.keys(coursesData).map(g => { const d = CONTENT[g] || {}; return `<tr><td>${esc(gTitle(g))}</td><td class="n">${nfmt((d.videos || []).length)}</td><td class="n">${nfmt((d.notes || []).length)}</td><td class="n">${nfmt((d.courses || []).length)}</td><td><button type="button" class="lnk" data-go="videos" data-g="${g}">تعديل</button></td></tr>`; }).join('')
    + `</tbody></table></div><div class="panel"><div class="adm-h">${ai('students')}آخر الطلبة المسجلين</div>`
    + (latest.length ? latest.map(u => { const s = u.status || 'pending', nm = u.fullName || ''; return `<div class="lst-i"><span class="sc-av" style="--c:${avColor(nm)}">${esc(nm.trim()[0] || '؟')}</span><div class="nm">${esc(nm)}<small>${esc(u.grade || '')} • ${esc(u.phone || '')}</small></div>${s === 'pending' ? `<button type="button" class="pill ok" data-id="${u.id}" data-s="active">${ai('check')}تفعيل</button>` : `<span class="st ${s}">${ai(STI[s])}${STL[s]}</span>`}</div>`; }).join('') : `<div class="emp">${ai('students')}<b>لسه مفيش طلبة</b>أي حساب جديد هيظهر هنا.</div>`)
    + `</div></div>`;
}
$('adHome').addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if(!b) return;
  if(b.dataset.g && !setGrade(b.dataset.g)) return;
  if(b.dataset.f !== undefined){ stFilter = b.dataset.f; paintUsers(); }
  adTab(b.dataset.go);
});

/* ---- students ---- */
async function loadUsers(){
  $('adList').innerHTML = '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  try{
    const snap = await getDocs(collection(db, 'users'));
    users = snap.docs.map(d => ({ id:d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    paintUsers(); if(adSec === 'home') paintHome(); if(adSec === 'act') paintAct();
  }catch(e){ $('adList').innerHTML = `<div class="emp">${ai('warn')}<b>تعذر تحميل الطلبة</b>راجع قواعد Firestore.</div>`; }
}
const openSc = new Set();
function paintUsers(){
  const q = $('adQ').value.trim();
  const c = k => users.filter(u => (u.status || 'pending') === k).length;
  $('adStats').innerHTML = [['', 'الكل', users.length], ['pending', 'قيد المراجعة', c('pending')], ['active', 'مفعّل', c('active')], ['suspended', 'موقوف', c('suspended')]]
    .map(([k, l, n]) => `<button type="button" class="gchip" data-f="${k}" aria-pressed="${stFilter === k}">${l}<span class="gc">${nfmt(n)}</span></button>`).join('');
  openSc.forEach(id => { if(!users.some(u => u.id === id)) openSc.delete(id); });
  $('adStats').insertAdjacentHTML('beforeend', `<button type="button" class="gchip all" data-all>${openSc.size ? 'طي الكل' : 'فتح الكل'}</button>`);
  $('adBadge').textContent = nfmt(c('pending')); $('adBadge').hidden = !c('pending');
  const list = users.filter(u => (!stFilter || (u.status || 'pending') === stFilter) && (!q || [u.fullName, u.phone, u.parentPhone, u.school].some(x => (x || '').includes(q))));
  const info = (ic, l, v, ltr) => v ? `<div class="sc-i">${ai(ic)}<div><small>${l}</small><b>${ltr ? '<bdi dir="ltr">' + esc(v) + '</bdi>' : esc(v)}</b></div></div>` : '';
  $('adList').innerHTML = list.map(u => {
    const s = u.status || 'pending', nm = u.fullName || '';
    const op = openSc.has(u.id);
    return `<div class="scard${op ? ' open' : ''}" data-u="${u.id}"><div class="sc-head" role="button" tabindex="0" aria-expanded="${op}"><span class="sc-av" style="--c:${avColor(nm)}">${esc(nm.trim()[0] || '؟')}</span><div class="sc-nm">${esc(nm)}<small>${esc(u.grade || '')}</small></div><span class="sc-hb">${ai('wallet')}${money(u.balance)} ج.م</span><span class="st ${s}">${ai(STI[s])}${STL[s]}</span><span class="chev sc-chev">${ai('chev')}</span></div>`
      + `<div class="sc-info">${info('phone', 'رقم الموبايل', u.phone, true)}${info('students', 'رقم ولي الأمر', u.parentPhone, true)}${info('school', 'المدرسة', u.school)}${info('monitor', 'طريقة الدراسة', modeTxt(u.mode))}${info('mail', 'البريد الإلكتروني', u.email, true)}</div>`
      + `<div class="sc-act"><div class="sc-bal">${ai('wallet')}الرصيد: ${money(u.balance)} ج.م</div><input type="text" inputmode="decimal" placeholder="المبلغ" id="amt-${u.id}" aria-label="المبلغ"><button type="button" class="pill ok" data-chg="${u.id}">${ai('plus')}شحن</button><button type="button" class="pill neu" data-setb="${u.id}">تعيين الرصيد</button>`
      + (s !== 'active' ? `<button type="button" class="pill ok" data-id="${u.id}" data-s="active">${ai('check')}تفعيل</button>` : '') + (s !== 'suspended' ? `<button type="button" class="pill no" data-id="${u.id}" data-s="suspended">${ai('ban')}إيقاف</button>` : '') + `</div></div>`;
  }).join('') || `<div class="emp">${ai('search')}<b>مفيش نتائج</b>جرّب بحث تاني أو غيّر الفلتر.</div>`;
}
$('adQ').addEventListener('input', paintUsers);
function toggleSc(card, force){
  const id = card.dataset.u, op = force !== undefined ? force : !openSc.has(id);
  op ? openSc.add(id) : openSc.delete(id);
  card.classList.toggle('open', op);
  const h = card.querySelector('.sc-head'); if(h) h.setAttribute('aria-expanded', op);
  const all = $('adStats').querySelector('[data-all]'); if(all) all.textContent = openSc.size ? 'طي الكل' : 'فتح الكل';
}
$('adList').addEventListener('click', e => {
  const h = e.target.closest('.sc-head'); if(h) toggleSc(h.closest('.scard'));
});
$('adList').addEventListener('keydown', e => {
  if((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('sc-head')){ e.preventDefault(); toggleSc(e.target.closest('.scard')); }
});
$('adStats').addEventListener('click', e => {
  if(e.target.closest('[data-all]')){ const open = !openSc.size; document.querySelectorAll('#adList .scard').forEach(c => toggleSc(c, open)); return; }
  const b = e.target.closest('[data-f]'); if(b){ stFilter = b.dataset.f; paintUsers(); }
});
adP.addEventListener('click', async e => {
  const b = e.target.closest('button[data-id][data-s]'); if(!b) return;
  b.disabled = true;
  try{
    await updateDoc(doc(db, 'users', b.dataset.id), { status:b.dataset.s });
    users.find(u => u.id === b.dataset.id).status = b.dataset.s; paintUsers(); if(adSec === 'home') paintHome();
    window.toast && toast({ active:'تم تفعيل الحساب', suspended:'تم إيقاف الحساب', pending:'تم تحويل الحساب لقيد المراجعة' }[b.dataset.s] || 'تم التحديث');
  }catch(err){ b.disabled = false; window.toast && toast('تعذر التحديث: ' + (err.code || ''), 'err'); }
});
$('adList').addEventListener('click', async e => {
  const c = e.target.closest('button[data-chg],button[data-setb]'); if(!c) return;
  const id = c.dataset.chg || c.dataset.setb, add = !!c.dataset.chg, inp = $('amt-' + id), u = users.find(x => x.id === id);
  const amt = Math.round(parseFloat(inp.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.')) * 100) / 100;
  if(!isFinite(amt) || (add ? amt <= 0 : amt < 0) || amt > 1000000){ inp.classList.add('bad'); inp.focus(); return; }
  inp.classList.remove('bad');
  if(!confirm((add ? 'شحن ' : 'تعيين الرصيد إلى ') + money(amt) + ' ج.م ل' + (u.fullName || '') + '؟')) return;
  c.disabled = true;
  try{
    await updateDoc(doc(db, 'users', id), { balance: add ? increment(amt) : amt });
    u.balance = add ? Math.round(((Number(u.balance) || 0) + amt) * 100) / 100 : amt;
    paintUsers();
    window.toast && toast(add ? 'تم شحن ' + money(amt) + ' ج.م' : 'تم تعيين الرصيد: ' + money(amt) + ' ج.م');
  }catch(err){ c.disabled = false; window.toast && toast('تعذر التحديث: ' + (err.code || ''), 'err'); }
});
$('adList').addEventListener('input', e => { if(e.target.matches('input')) e.target.classList.remove('bad'); });

/* ---- activity: who watched / subscribed / downloaded ---- */
let actKind = 'videos', actQ = '';
const openAct = new Set();
const ACT_K = {
  videos:{ l:'الفيديوهات', ic:'videos', col:'#f87171', cl:'red', sl:'طالب شاهد فيديو', unit:'مشاهدة', empty:'لسه مفيش أي طالب شاهد فيديو.', note:'المشاهدة بتتسجل لما الطالب (وهو مسجّل دخوله) يضغط تشغيل على الفيديو. التسجيل بدأ من وقت تفعيل التحديث ده، فمشاهدات قبل كده مش موجودة.' },
  courses:{ l:'الكورسات', ic:'courses', col:'#a78bfa', cl:'violet', sl:'طالب مشترك في كورس', unit:'', empty:'لسه مفيش اشتراكات في الكورسات.', note:'الاشتراكات مأخوذة من سجل المشتريات في حساب كل طالب (الخصم من المحفظة)، وفيها كل الاشتراكات من البداية.' },
  notes:{ l:'الملازم', ic:'notes', col:'#38bdf8', cl:'sky', sl:'طالب حمّل ملزمة', unit:'تحميل', empty:'لسه مفيش أي طالب حمّل ملزمة.', note:'التحميل بيتسجل لما الطالب (وهو مسجّل دخوله) يضغط زر التحميل. التسجيل بدأ من وقت تفعيل التحديث ده، فتحميلات قبل كده مش موجودة.' }
};
function actData(){
  const M = { videos:new Map(), courses:new Map(), notes:new Map() };
  const add = (m, key, t, u, rec) => { let e = m.get(key); if(!e){ e = { key, t:'', rows:[] }; m.set(key, e); } if(t) e.t = t; e.rows.push({ u, ...rec }); };
  users.forEach(u => {
    Object.entries(u.watched || {}).forEach(([k, r]) => add(M.videos, k, r && r.t, u, { n:(r && r.n) || 1, at:r && r.at }));
    Object.entries(u.downloaded || {}).forEach(([k, r]) => add(M.notes, k, r && r.t, u, { n:(r && r.n) || 1, at:r && r.at }));
    Object.entries(u.purchased || {}).forEach(([k, r]) => add(M.courses, k, r && r.title, u, { price:Number(r && r.price) || 0, at:r && r.at }));
  });
  Object.keys(coursesData).forEach(g => ((CONTENT[g] || {}).courses || []).forEach(c => {
    if(!c || !(priceOf(c) > 0)) return;
    const id = String(c.id), e = M.courses.get(id);
    if(e){ if(c.t) e.t = c.t; } else M.courses.set(id, { key:id, t:c.t || '', rows:[] });
  }));
  return M;
}
const actTs = ts => !ts ? 0 : ts.seconds ? ts.seconds : ts.toDate ? ts.toDate().getTime() / 1000 : ts instanceof Date ? ts.getTime() / 1000 : 0;
const actWhen = ts => { const t = actTs(ts); if(!t) return '—'; const d = new Date(t * 1000); return d.toLocaleDateString('ar-EG', { day:'numeric', month:'short', year:'numeric' }) + ' · ' + d.toLocaleTimeString('ar-EG', { hour:'numeric', minute:'2-digit' }); };
function paintAct(){
  const el = $('actBody'); if(!el) return;
  if(!users.length){ el.innerHTML = '<div class="skel"></div><div class="skel"></div><div class="skel"></div>'; return; }
  const M = actData(), K = ACT_K[actKind], q = actQ.trim(), ql = q.toLowerCase();
  const distinct = m => new Set([...m.values()].flatMap(e => e.rows.map(r => r.u.id))).size;
  const cards = Object.keys(ACT_K).map(k => `<button type="button" class="stc c-${ACT_K[k].cl}" data-act="${k}"><span class="ni">${ai(ACT_K[k].ic)}</span><span><b>${nfmt(distinct(M[k]))}</b><span class="l">${ACT_K[k].sl}</span></span></button>`).join('');
  const chips = Object.keys(ACT_K).map(k => `<button type="button" class="gchip" data-act="${k}" aria-pressed="${actKind === k}">${ACT_K[k].l}<span class="gc">${nfmt(M[k].size)}</span></button>`).join('');
  const studentHit = r => [r.u.fullName, r.u.phone].some(x => (x || '').includes(q));
  let items = [...M[actKind].values()];
  if(q) items = items.filter(e => (e.t || '').toLowerCase().includes(ql) || e.rows.some(studentHit));
  items.sort((a, b) => b.rows.length - a.rows.length || (a.t || '').localeCompare(b.t || '', 'ar'));
  const th = actKind === 'courses' ? ['الطالب', 'الموبايل', 'المبلغ', 'تاريخ الاشتراك'] : ['الطالب', 'الموبايل', 'عدد المرات', 'آخر مرة'];
  const list = items.map(e => {
    const titleHit = !q || (e.t || '').toLowerCase().includes(ql);
    const rows = (titleHit ? e.rows : e.rows.filter(studentHit)).slice().sort((a, b) => actTs(b.at) - actTs(a.at));
    const c = e.rows.length, key = actKind + ':' + e.key, op = openAct.has(key);
    const sum = e.rows.reduce((s, r) => s + (actKind === 'courses' ? r.price : r.n), 0);
    const sub = !c ? 'لسه مفيش حد' : actKind === 'courses' ? 'إجمالي الاشتراكات ' + money(sum) + ' ج.م' : nfmt(sum) + ' ' + K.unit;
    const body = rows.length
      ? `<table class="gt"><thead><tr>${th.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td class="nm">${esc(r.u.fullName || '')}<small>${esc(r.u.grade || '')}</small></td><td><bdi dir="ltr">${esc(r.u.phone || '')}</bdi></td><td>${actKind === 'courses' ? money(r.price) + ' ج.م' : nfmt(r.n)}</td><td>${actWhen(r.at)}</td></tr>`).join('')}</tbody></table>`
      : `<div class="act-empty">مفيش طلبة لسه.</div>`;
    return `<div class="scard${op ? ' open' : ''}" data-ak="${esc(key)}"><div class="sc-head" role="button" tabindex="0" aria-expanded="${op}"><span class="act-ic" style="--c:${K.col}">${ai(K.ic)}</span><div class="sc-nm">${esc(e.t || 'بدون عنوان')}<small>${sub}</small></div><span class="act-cnt${c ? '' : ' zero'}">${ai('students')}${nfmt(c)} طالب</span><span class="chev sc-chev">${ai('chev')}</span></div><div class="act-body">${body}</div></div>`;
  }).join('');
  el.innerHTML = `<div class="stats">${cards}</div><div class="chips">${chips}</div><div class="act-note">${ai('warn')}<span>${K.note}</span></div>`
    + (list || `<div class="emp">${ai('search')}<b>${q ? 'مفيش نتائج' : K.empty}</b>${q ? 'جرّب بحث تاني.' : ''}</div>`);
}
$('adAct').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if(b){ actKind = b.dataset.act; paintAct(); return; }
  const h = e.target.closest('.sc-head'); if(!h) return;
  const card = h.closest('.scard'), k = card.dataset.ak, op = !openAct.has(k);
  op ? openAct.add(k) : openAct.delete(k);
  card.classList.toggle('open', op); h.setAttribute('aria-expanded', op);
});
$('adAct').addEventListener('keydown', e => { if((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('sc-head')){ e.preventDefault(); e.target.click(); } });
$('actQ').addEventListener('input', e => { actQ = e.target.value; paintAct(); });

/* ---- shared editor helpers ---- */
const NEWI = {
  videos:() => ({ t:'', id:'' }), notes:() => ({ t:'', url:'' }), files:() => ({ t:'', url:'' }),
  courses:() => ({ id:'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t:'', img:'', price:'', desc:'', videos:[], files:[], _o:true }),
  rev:() => ({ name:'', role:'', text:'', img:'', rating:5, show:true })
};
const hasData = it => Object.values(it).some(v => (typeof v === 'string' && v.trim()) || (Array.isArray(v) && v.length));
const fld = (ic, label, inner) => `<label class="fld"><span class="fl">${ai(ic)}${label}</span>${inner}</label>`;
const inp = (p, i, k, val, ph, o = {}) => `<input type="text" data-p="${p}" data-i="${i}" data-k="${k}" value="${esc(val || '')}" placeholder="${esc(ph)}" autocomplete="off"${o.ltr ? ' dir="ltr" style="text-align:left"' : ''}${o.bad ? ' class="bad"' : ''}>`;
const showYt = id => isYt(id) ? 'https://youtu.be/' + id : (id || '');
const tools = (p, i, n, h) => `<div class="it-tools"><button type="button" class="tb" data-a="up" data-p="${p}" data-i="${i}" title="${h ? 'قدّمه' : 'لأعلى'}" aria-label="${h ? 'قدّمه' : 'لأعلى'}"${i === 0 ? ' disabled' : ''}>${ai(h ? 'prev' : 'up')}</button><button type="button" class="tb" data-a="down" data-p="${p}" data-i="${i}" title="${h ? 'أخّره' : 'لأسفل'}" aria-label="${h ? 'أخّره' : 'لأسفل'}"${i === n - 1 ? ' disabled' : ''}>${ai(h ? 'next' : 'down')}</button><button type="button" class="tb del" data-a="del" data-p="${p}" data-i="${i}" title="حذف" aria-label="حذف">${ai('trash')}</button></div>`;
const addBtn = (p, label, wide) => `<button type="button" class="add${wide ? ' wide' : ''}" data-a="add" data-p="${p}">${ai('plus')}${label}</button>`;
const emptyBox = (ic, t, s) => `<div class="emp">${ai(ic)}<b>${t}</b>${s}</div>`;

function bindEditor(box, base, rerender){
  box.addEventListener('input', e => {
    const t = e.target; if(!t.dataset || t.dataset.k === undefined) return;
    const it = at(base(), t.dataset.p)[+t.dataset.i]; if(!it) return;
    const k = t.dataset.k;
    if(t.type === 'checkbox'){ it[k] = t.checked; const c = t.closest('.it'); if(c) c.classList.toggle('hid', !t.checked); }
    else if(k === 'id'){
      it.id = ytId(t.value); t.classList.toggle('bad', !!t.value.trim() && !isYt(it.id));
      const th = t.closest('.it') && t.closest('.it').querySelector('.it-thumb');
      if(th) th.innerHTML = isYt(it.id) ? `<img src="${ytThumb(it.id)}" alt="">` : `<div class="ph">${ai('videos')}<span>الصورة المصغرة هتظهر هنا</span></div>`;
    }
    else { it[k] = t.value; t.classList.remove('bad'); }
    if(t.dataset.p === 'courses' && k === 't'){ const s = t.closest('details').querySelector('.cs-t'); if(s) s.textContent = it.t.trim() || 'كورس جديد'; }
    if(t.dataset.p === 'courses' && k === 'img'){ const im = t.closest('details').querySelectorAll('.cs-img, .it-thumb'); im.forEach(b => { b.innerHTML = safeUrl(it.img) ? `<img src="${esc(it.img)}" alt="" onerror="this.remove()">` : (b.classList.contains('cs-img') ? ai('courses') : `<div class="ph">${ai('image')}<span>معاينة الصورة</span></div>`); }); }
    if(t.dataset.p === 'rev'){ const pv = t.closest('.it').querySelector('.qp'); if(pv) pv.innerHTML = it.text ? quoteInner(it) : '<p class="text" style="opacity:.5">معاينة الرأي هتظهر هنا</p>'; }
    markDirty();
  });
  box.addEventListener('toggle', e => {
    const d = e.target; if(!d.matches || !d.matches('details.course')) return;
    const c = base().courses[+d.dataset.i]; if(c) c._o = d.open;
  }, true);
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if(!b) return;
    e.preventDefault();
    const a = b.dataset.a, p = b.dataset.p, i = +b.dataset.i, arr = at(base(), p);
    if(a === 'add'){
      arr.push(NEWI[p.split('.').pop()]()); markDirty(); rerender();
      const first = box.querySelector(`[data-p="${p}"][data-i="${arr.length - 1}"][data-k]`);
      if(first){ first.scrollIntoView({ block:'center', behavior:'smooth' }); first.focus({ preventScroll:true }); }
      return;
    }
    const it = arr[i]; if(!it) return;
    if(a === 'rate'){
      const v = +b.dataset.v; it.rating = it.rating === v ? 0 : v;
      b.closest('.rate').querySelectorAll('.st-b').forEach((s, k) => s.classList.toggle('on', k < it.rating));
      const pv = b.closest('.it').querySelector('.qp'); if(pv && it.text) pv.innerHTML = quoteInner(it);
      markDirty(); return;
    }
    if(a === 'del'){ if(hasData(it) && !confirm('متأكد إنك عايز تحذف العنصر ده؟')) return; arr.splice(i, 1); }
    else if(a === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    else if(a === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    else return;
    markDirty(); rerender();
  });
}

/* ---- content editor (videos / notes / courses) ---- */
function edLoad(){
  const src = CONTENT[ED.g], d = clone(src || DEF);
  ED.saved = !!src;
  ED.data = { videos:d.videos || [], notes:d.notes || [], courses:(d.courses || []).map((c, i) => ({ t:'', img:'', price:'', desc:'', ...c, id:c.id || (ED.g + '_' + i), videos:c.videos || [], files:c.files || [] })) };
  dirtyC = false;
}
function setGrade(g){
  if(g === ED.g) return true;
  if(dirtyC && !confirm('عندك تعديلات على ' + gTitle(ED.g) + ' لسه متحفظتش. تتجاهلها وتروح لصف تاني؟')) return false;
  ED.g = g; edLoad(); return true;
}
$('edGrades').addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if(!b || !setGrade(b.dataset.g)) return;
  paintEd(); paintSaveBar();
});
const vidCard = (v, i, n) => `<div class="it" style="--c:var(--a-red)"><div class="it-head"><span class="it-n">${i + 1}</span>${tools('videos', i, n, true)}</div>`
  + `<div class="it-thumb">${isYt(v.id) ? `<img src="${ytThumb(v.id)}" alt="">` : `<div class="ph">${ai('videos')}<span>الصورة المصغرة هتظهر هنا</span></div>`}</div>`
  + fld('text', 'عنوان الفيديو', inp('videos', i, 't', v.t, 'مثال: شرح اسم المفعول'))
  + fld('link', 'رابط الفيديو على يوتيوب', inp('videos', i, 'id', showYt(v.id), 'https://youtu.be/...', { ltr:true, bad:!!v.id && !isYt(v.id) })) + '</div>';
const noteCard = (f, i, n) => `<div class="it" style="--c:var(--a-sky)"><div class="it-head"><span class="it-n">${i + 1}</span>${tools('notes', i, n, true)}</div>`
  + fld('text', 'اسم الملف', inp('notes', i, 't', f.t, 'مثال: ملزمة الترم الأول'))
  + fld('link', 'رابط جوجل درايف', inp('notes', i, 'url', f.url, 'https://drive.google.com/file/d/...', { ltr:true, bad:!!f.url && !isDrive(f.url) }))
  + `<p class="hint">لازم الملف يكون متاح لأي حد معاه الرابط (Anyone with the link) عشان الطلاب يقدروا يحمّلوه.</p></div>`;
const subRows = (p, arr, kind) => arr.map((x, i) => `<div class="row"><span class="row-n">${i + 1}</span><div class="rf">${inp(p, i, 't', x.t, kind === 'id' ? 'عنوان المحاضرة' : 'اسم الملف')}${kind === 'id' ? inp(p, i, 'id', showYt(x.id), 'رابط يوتيوب', { ltr:true, bad:!!x.id && !isYt(x.id) }) : inp(p, i, 'url', x.url, 'رابط جوجل درايف', { ltr:true, bad:!!x.url && !isDrive(x.url) })}</div>${tools(p, i, arr.length)}</div>`).join('');
const edCourseCard = (c, i, n) => `<details class="course" data-i="${i}"${c._o ? ' open' : ''}><summary><span class="it-n" style="--c:var(--a-violet)">${i + 1}</span><span class="cs-img">${safeUrl(c.img) ? `<img src="${esc(c.img)}" alt="" onerror="this.remove()">` : ai('courses')}</span><span class="cs-w"><span class="cs-t">${esc(c.t.trim() || 'كورس جديد')}</span><span class="cs-m">${nfmt(c.videos.length)} فيديو • ${nfmt(c.files.length)} ملف${c.price ? ' • ' + esc(c.price) : ''}</span></span>${tools('courses', i, n, true)}<span class="chev">${ai('chev')}</span></summary>`
  + `<div class="course-body"><div class="cb-top"><div>${fld('text', 'اسم الكورس', inp('courses', i, 't', c.t, 'مثال: كورس النحو المكثف'))}${fld('tag', 'السعر بالجنيه (فاضي = كورس مجاني)', inp('courses', i, 'price', c.price, 'مثال: 250 ج.م'))}${fld('chat', 'وصف الكورس', `<textarea data-p="courses" data-i="${i}" data-k="desc" placeholder="وصف الكورس وتفاصيله">${esc(c.desc || '')}</textarea>`)}</div>`
  + `<div><div class="it-thumb">${safeUrl(c.img) ? `<img src="${esc(c.img)}" alt="" onerror="this.remove()">` : `<div class="ph">${ai('image')}<span>معاينة الصورة</span></div>`}</div>${fld('image', 'رابط صورة الكورس', inp('courses', i, 'img', c.img, '/images/course1.webp', { ltr:true }))}</div></div>`
  + `<div class="cb-two"><div class="sub"><div class="sub-t">${ai('videos')}فيديوهات الكورس<span class="gc">${nfmt(c.videos.length)}</span></div>${subRows(`courses.${i}.videos`, c.videos, 'id')}${addBtn(`courses.${i}.videos`, 'إضافة فيديو')}</div><div class="sub"><div class="sub-t">${ai('notes')}ملفات الكورس<span class="gc">${nfmt(c.files.length)}</span></div>${subRows(`courses.${i}.files`, c.files, 'url')}${addBtn(`courses.${i}.files`, 'إضافة ملف')}</div></div></div></details>`;
function paintEd(){
  if(!ED.data) edLoad();
  const d = ED.data, sec = adSec;
  $('edGrades').innerHTML = Object.keys(coursesData).map(k => `<button type="button" class="gchip" data-g="${k}" aria-pressed="${k === ED.g}">${esc(gShort(k))}<span class="gc">${nfmt(k === ED.g ? d[sec].length : ((CONTENT[k] || {})[sec] || []).length)}</span></button>`).join('');
  const note = ED.saved ? '' : `<div class="note">${ai('warn')}<span>المحتوى الحالي لـ ${esc(gTitle(ED.g))} تجريبي، وهيتبدّل بالمحتوى بتاعك أول ما تضغط «حفظ».</span></div>`;
  let h = '';
  if(sec === 'videos') h = d.videos.length ? `<div class="it-grid">${d.videos.map((v, i) => vidCard(v, i, d.videos.length)).join('')}</div>${addBtn('videos', 'إضافة فيديو جديد', true)}` : emptyBox('videos', 'مفيش فيديوهات للصف ده', 'اضغط على الزر تحت وابدأ بإضافة أول فيديو.') + addBtn('videos', 'إضافة فيديو جديد', true);
  if(sec === 'notes') h = d.notes.length ? `<div class="it-grid">${d.notes.map((f, i) => noteCard(f, i, d.notes.length)).join('')}</div>${addBtn('notes', 'إضافة مذكرة جديدة', true)}` : emptyBox('notes', 'مفيش مذكرات للصف ده', 'اضغط على الزر تحت وابدأ بإضافة أول ملف.') + addBtn('notes', 'إضافة مذكرة جديدة', true);
  if(sec === 'courses') h = (d.courses.length ? d.courses.map((c, i) => edCourseCard(c, i, d.courses.length)).join('') : emptyBox('courses', 'مفيش كورسات للصف ده', 'اضغط على الزر تحت وابدأ بإضافة أول كورس.')) + addBtn('courses', 'إضافة كورس جديد', true);
  $('edBody').innerHTML = note + h;
}
bindEditor($('edBody'), () => ED.data, paintEd);

function cleanContent(d){
  const err = (p, i, k, msg) => ({ err:{ p, i, k, msg } });
  const list = (arr, p, kind, out) => {
    for(let i = 0; i < arr.length; i++){
      const x = arr[i], t = (x.t || '').trim(), v = ((kind === 'id' ? x.id : x.url) || '').trim();
      if(!t && !v) continue;
      if(!t) return err(p, i, 't', 'اكتب العنوان');
      if(kind === 'id'){ if(!isYt(v)) return err(p, i, 'id', 'رابط اليوتيوب غير صحيح'); out.push({ t, id:v }); }
      else { if(!isDrive(v)) return err(p, i, 'url', 'لازم يكون رابط جوجل درايف صحيح'); out.push({ t, url:v }); }
    }
    return null;
  };
  const videos = [], notes = [], courses = []; let e;
  if((e = list(d.videos, 'videos', 'id', videos))) return e;
  if((e = list(d.notes, 'notes', 'url', notes))) return e;
  for(let i = 0; i < d.courses.length; i++){
    const c = d.courses[i], t = c.t.trim(), img = (c.img || '').trim();
    if(!t && !img && !(c.price || '').trim() && !(c.desc || '').trim() && !c.videos.length && !c.files.length) continue;
    if(!t) return err('courses', i, 't', 'اكتب اسم الكورس');
    if(img && !safeUrl(img)) return err('courses', i, 'img', 'رابط الصورة لازم يبدأ بـ / أو https://');
    const cv = [], cf = [];
    if((e = list(c.videos, `courses.${i}.videos`, 'id', cv))) return e;
    if((e = list(c.files, `courses.${i}.files`, 'url', cf))) return e;
    courses.push({ id:c.id || ('c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), t, img, price:(c.price || '').trim(), desc:(c.desc || '').trim(), videos:cv, files:cf });
  }
  return { data:{ videos, notes, courses } };
}
function showErr(e, boxId){
  window.toast && toast(e.msg, 'err');
  const root = e.p.split('.')[0];
  if(root === 'courses'){ const c = ED.data.courses[e.p === 'courses' ? e.i : +e.p.split('.')[1]]; if(c) c._o = true; }
  if(CONTENT_TABS.includes(root) && adSec !== root) adTab(root); else if(root === 'rev') paintRev(); else paintEd();
  const box = $(root === 'rev' ? 'revBody' : 'edBody');
  const el = box.querySelector(`[data-p="${e.p}"][data-i="${e.i}"][data-k="${e.k}"]`);
  if(el){ el.classList.add('bad'); el.scrollIntoView({ block:'center', behavior:'smooth' }); el.focus({ preventScroll:true }); }
}
async function saveEd(){
  const r = cleanContent(ED.data); if(r.err) return showErr(r.err);
  if(!hydOk){ window.toast && toast('استنى لحد ما يتحمّل محتوى الكورسات المدفوعة وبعدين احفظ', 'err'); hydrateAdmin().then(afterHydrate); return; }
  const btn = $('adSaveBtn'); btn.disabled = true;
  try{
    const prevPaid = ((CONTENT[ED.g] || {}).courses || []).filter(c => c && c.id && priceOf(c) > 0).map(c => c.id);
    const nowPaid = new Set(r.data.courses.filter(c => priceOf(c) > 0).map(c => c.id));
    const b = writeBatch(db);
    const pubCourses = r.data.courses.map(c => {
      if(!(priceOf(c) > 0)) return c;
      b.set(doc(db, 'courseContent', String(c.id)), { videos:c.videos, files:c.files, g:ED.g });
      return stripC(c);
    });
    prevPaid.forEach(id => { if(!nowPaid.has(id)) b.delete(doc(db, 'courseContent', String(id))); });
    b.set(doc(db, 'site', 'content'), { [ED.g]:{ ...r.data, courses:pubCourses } }, { merge:true });
    await b.commit();
    CONTENT[ED.g] = r.data; edLoad(); paintEd(); paintSaveBar(); syncPrices();
    window.toast && toast('تم حفظ التغييرات');
  }catch(err){ window.toast && toast('تعذر الحفظ: ' + (err.code || 'error'), 'err'); }
  btn.disabled = false;
}

/* ---- reviews editor ---- */
function revLoad(){
  REVS = clone(REV_SAVED === null ? REV_STATIC : REV_SAVED).map(r => ({ name:'', role:'', text:'', img:'', rating:5, show:true, ...r }));
  dirtyR = false;
}
const revCard = (r, i, n) => `<div class="it${r.show === false ? ' hid' : ''}" style="--c:var(--a-green)"><div class="it-head"><span class="it-n">${i + 1}</span><label class="sw"><input type="checkbox" data-p="rev" data-i="${i}" data-k="show"${r.show !== false ? ' checked' : ''}><span class="trk"></span>ظاهر في الموقع</label>${tools('rev', i, n, true)}</div>`
  + `<div class="f2">${fld('user', 'اسم الطالب', inp('rev', i, 'name', r.name, 'مثال: سارة'))}${fld('book', 'الصف أو الوصف', inp('rev', i, 'role', r.role, 'مثال: طالبة بالصف الثاني الإعدادي'))}</div>`
  + fld('chat', 'نص الرأي', `<textarea data-p="rev" data-i="${i}" data-k="text" placeholder="اكتب رأي الطالب هنا">${esc(r.text || '')}</textarea>`)
  + fld('image', 'رابط سكرين شوت (اختياري)', inp('rev', i, 'img', r.img, '/images/review1.webp أو https://...', { ltr:true }))
  + `<span class="fl">${ai('star')}التقييم</span><div class="rate" role="group" aria-label="التقييم">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="st-b${v <= r.rating ? ' on' : ''}" data-a="rate" data-p="rev" data-i="${i}" data-v="${v}" aria-label="${v} من 5">${ai('star')}</button>`).join('')}</div>`
  + `<div class="qp-l">المعاينة</div><div class="quote qp">${r.text ? quoteInner(r) : '<p class="text" style="opacity:.5">معاينة الرأي هتظهر هنا</p>'}</div></div>`;
function paintRev(){
  const n = REVS.length;
  $('revBody').innerHTML = `<div class="note">${ai('chat')}<span>الآراء دي بتظهر في قسم «آراء الطلاب» في الصفحة الرئيسية. اضغط على النجمة تاني لو عايز تشيل التقييم، ولو مفيش أي رأي ظاهر القسم كله بيختفي.</span></div>`
    + (n ? `<div class="it-grid wide">${REVS.map((r, i) => revCard(r, i, n)).join('')}</div>` : emptyBox('reviews', 'مفيش آراء لسه', 'ضيف أول رأي من الزر تحت.')) + addBtn('rev', 'إضافة رأي جديد', true);
}
bindEditor($('revBody'), () => ({ rev:REVS }), paintRev);
async function saveRev(){
  const out = [];
  for(let i = 0; i < REVS.length; i++){
    const r = REVS[i], name = r.name.trim(), role = r.role.trim(), text = r.text.trim(), img = (r.img || '').trim();
    if(!name && !role && !text && !img) continue;
    if(!text) return showErr({ p:'rev', i, k:'text', msg:'اكتب نص الرأي' });
    if(!name) return showErr({ p:'rev', i, k:'name', msg:'اكتب اسم الطالب' });
    if(img && !safeUrl(img)) return showErr({ p:'rev', i, k:'img', msg:'رابط الصورة لازم يبدأ بـ / أو https://' });
    out.push({ name, role, text, img, rating:Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0))), show:r.show !== false });
  }
  const btn = $('adSaveBtn'); btn.disabled = true;
  try{
    await setDoc(doc(db, 'site', 'content'), { reviews:out }, { merge:true });
    REV_SAVED = out; renderReviews(); revLoad(); paintRev(); paintSaveBar();
    window.toast && toast('تم حفظ آراء الطلاب');
  }catch(err){ window.toast && toast('تعذر الحفظ: ' + (err.code || 'error'), 'err'); }
  btn.disabled = false;
}
window.__contentP.then(() => { if(!adP.hidden){ if(!dirtyC) edLoad(); if(!dirtyR) revLoad(); adTab(adSec); } });

/* ---- URL routes for account pages ---- */
function closeAllAuth(){ silent(() => { closeBuy(); page.hidden = true; $('dashPage').hidden = true; adP.hidden = true; document.body.classList.remove('modal-open'); }); }
async function applyAuthRoute(r){
  await authReady;
  const same = () => parseRoute(location.pathname).name === r.name;
  if(!same()) return;
  const u = auth.currentUser, go = p => { replaceTo(p); applyRoute(); };
  if(r.name === 'login' || r.name === 'signup'){
    if(!u) return silent(() => show(r.name));
    return go(isAdmin(u) ? '/admin-dash/' : '/studentprofile/');
  }
  if(!u){ replaceTo('/login/'); return silent(() => show('login')); }
  if(r.name === 'admin'){
    if(!isAdmin(u)) return go('/');
    return silent(() => { openAdmin(r.tab); });
  }
  if(isAdmin(u)) return go('/admin-dash/');
  await loadProfile(u); paintBtn(u);
  if(!same()) return;
  const active = !!(profile && profile.status === 'active');
  silent(() => { if(active) openDash(u, r.tab, r.course); else { paintProfile(u); show('profile'); } });
  if(!active && r.tab !== 'overview') replaceTo('/studentprofile/');
}
window.__authHooks = { apply:applyAuthRoute, closeAll:closeAllAuth };
if(window.__routerPending){ const pr = window.__routerPending; window.__routerPending = null; applyAuthRoute(pr); }
