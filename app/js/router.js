/* ---- router: clean URLs on GitHub Pages (works with 404.html) ---- */
window.__contentP = new Promise(r => { window.__contentDone = r; });
const GN = { prep1:'01', prep2:'02', prep3:'03', sec1:'04', sec2:'05' };
const NG = Object.fromEntries(Object.entries(GN).map(([k, v]) => [v, k]));
const TAB_SLUG = { videos:'videos', notes:'books', courses:'courses', exams:'exams', fees:'fees', schedule:'schedule' };
const SLUG_TAB = Object.fromEntries(Object.entries(TAB_SLUG).map(([k, v]) => [v, k]));
const SEC_SLUG = { videos:'videos', notes:'books', courses:'courses' };
const ADM_SLUG = { home:'', stu:'students', act:'activity', videos:'videos', notes:'books', courses:'courses', reviews:'testimonials' };
const SLUG_ADM = Object.fromEntries(Object.entries(ADM_SLUG).filter(([, v]) => v).map(([k, v]) => [v, k]));
function parseRoute(path){
  const seg = path.split('/').filter(Boolean), [a, b, c, d] = seg, n = seg.length, num = x => /^[1-9]\d{0,2}$/.test(x || '');
  if(!n) return { name:'home' };
  if(n === 1 && (a === 'login' || a === 'signup')) return { name:a };
  if(a === 'studentprofile'){
    if(n === 1) return { name:'student', tab:'overview', course:-1 };
    if(n === 2 && SLUG_TAB[b]) return { name:'student', tab:SLUG_TAB[b], course:-1 };
    if(n === 3 && b === 'courses' && num(c)) return { name:'student', tab:'courses', course:+c - 1 };
  }
  if(a === 'admin-dash'){
    if(n === 1) return { name:'admin', tab:'home' };
    if(n === 2 && b === 'content') return { name:'admin', tab:'videos' };
    if(n === 2 && SLUG_ADM[b]) return { name:'admin', tab:SLUG_ADM[b] };
  }
  if(NG[a] && b === 'modal'){
    const key = NG[a];
    if(n === 2) return { name:'grade', key, sec:'' };
    if(n === 3 && c === 'videos') return { name:'grade', key, sec:'videos' };
    if(n === 3 && c === 'books') return { name:'grade', key, sec:'notes' };
    if(n === 3 && c === 'courses') return { name:'grade', key, sec:'courses' };
    if(n === 4 && c === 'courses' && num(d)) return { name:'grade', key, sec:'course', ci:+d - 1 };
  }
  return { name:'404' };
}
function pathOf(r){
  if(r.name === 'login' || r.name === 'signup') return '/' + r.name + '/';
  if(r.name === 'student') return '/studentprofile/' + (r.course >= 0 ? 'courses/' + (r.course + 1) + '/' : r.tab === 'overview' ? '' : TAB_SLUG[r.tab] + '/');
  if(r.name === 'admin') return '/admin-dash/' + (ADM_SLUG[r.tab] ? ADM_SLUG[r.tab] + '/' : '');
  if(r.name === 'grade') return '/' + GN[r.key] + '/modal/' + (!r.sec ? '' : r.sec === 'course' ? 'courses/' + (r.ci + 1) + '/' : SEC_SLUG[r.sec] + '/');
  return '/';
}
const BASE_TITLE = document.title, ROBOTS_META = document.querySelector('meta[name="robots"]'), BASE_ROBOTS = ROBOTS_META ? ROBOTS_META.content : '';
function syncMeta(){
  const r = parseRoute(location.pathname);
  const t = { login:'تسجيل الدخول', signup:'إنشاء حساب جديد', student:'بروفايل الطالب', admin:'لوحة التحكم' }[r.name]
    || (r.name === 'grade' && typeof coursesData !== 'undefined' && coursesData[r.key] ? coursesData[r.key].title : '');
  document.title = t ? t + ' | ميس نور الهدى' : BASE_TITLE;
  if(ROBOTS_META) ROBOTS_META.content = ['login', 'signup', 'student', 'admin'].includes(r.name) ? 'noindex, nofollow' : BASE_ROBOTS;
}
function silent(fn){ const o = window.__silent; window.__silent = true; try{ return fn(); } finally { window.__silent = o; } }
function navTo(path){
  if(window.__silent || !path) return;
  if(location.pathname !== path) history.pushState(null, '', path);
  syncMeta();
}
function replaceTo(path){ history.replaceState(null, '', path); syncMeta(); }
