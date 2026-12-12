/* أزرار تحميل التطبيق: الرابط بيشتغل عادي، والسكريبت بس بيضيف الأنيميشن */
(function(){
  var items = document.querySelectorAll('.dl-item');
  if(!items.length) return;
  var ua = navigator.userAgent || '';
  var mine = /android/i.test(ua) ? 'android' : (/windows/i.test(ua) ? 'windows' : '');
  items.forEach(function(item){
    var btn = item.querySelector('.dl-btn');
    var sub = item.querySelector('.dl-sub');
    var idle = sub.getAttribute('data-idle');
    var t1, t2;
    if(item.getAttribute('data-os') === mine) item.classList.add('is-match');
    btn.addEventListener('click', function(e){
      if(btn.classList.contains('is-loading')){ e.preventDefault(); return; }
      clearTimeout(t1); clearTimeout(t2);
      btn.classList.remove('is-done');
      void btn.offsetWidth;
      btn.classList.add('is-loading');
      sub.textContent = 'جاري البدء…';
      t1 = setTimeout(function(){
        btn.classList.remove('is-loading');
        btn.classList.add('is-done');
        sub.textContent = 'التحميل بدأ';
      }, 1700);
      t2 = setTimeout(function(){
        btn.classList.remove('is-done');
        sub.textContent = idle;
      }, 6500);
    });
  });
})();
