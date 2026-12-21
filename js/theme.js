// THEME: dark by default; the visitor's pick (light or dark) is kept in localStorage as "exin-theme".
// The small script in each page's <head> sets data-theme before the page paints, so there is no flash.
(function(){
  var root=document.documentElement,KEY='exin-theme';
  function current(){return root.getAttribute('data-theme')==='light'?'light':'dark';}
  function sync(){
    var next=current()==='dark'?'light':'dark',label='Switch to '+next+' theme';
    document.querySelectorAll('.theme-toggle').forEach(function(b){b.hidden=false;b.setAttribute('aria-label',label);b.title=label;});
  }
  function set(t){
    root.setAttribute('data-theme',t);
    try{localStorage.setItem(KEY,t);}catch(e){}
    sync();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.theme-toggle');
    if(b)set(current()==='dark'?'light':'dark');
  });
  // keep other open tabs of the site in step
  window.addEventListener('storage',function(e){if(e.key===KEY){root.setAttribute('data-theme',e.newValue==='light'?'light':'dark');sync();}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync);else sync();
})();
