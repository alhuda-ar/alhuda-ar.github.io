function hideOverlays(){
  document.getElementById('courseModal').classList.remove('open');
  document.getElementById('secPage').hidden = true;
  document.getElementById('buyPage').hidden = true;
  document.body.classList.remove('modal-open');
  if(window.__authHooks) window.__authHooks.closeAll();
}
const whenContent = fn => Promise.race([window.__contentP, new Promise(r => setTimeout(r, 4000))]).then(fn);
function applyRoute(){
  let r = parseRoute(location.pathname);
  if(r.name === '404') r = { name:'home' };
  const canon = pathOf(r);
  if(location.pathname !== canon) history.replaceState(null, '', canon);
  syncMeta();
  silent(() => {
    hideOverlays();
    if(r.name === 'grade'){
      openCourseModal(r.key);
      if(r.sec){
        const expected = location.pathname;
        whenContent(() => {
          if(location.pathname !== expected) return;
          silent(() => {
            if(r.sec === 'course' && !(CONTENT[r.key] || DEF).courses[r.ci]){ paintSec('courses'); replaceTo('/' + GN[r.key] + '/modal/courses/'); }
            else paintSec(r.sec, r.ci);
          });
        });
      }
    }else if(r.name !== 'home'){
      if(window.__authHooks) window.__authHooks.apply(r); else window.__routerPending = r;
    }
  });
}
window.addEventListener('popstate', applyRoute);
applyRoute();
