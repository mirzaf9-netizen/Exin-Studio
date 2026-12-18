// PAGE NAV
function showPage(n){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById('page-'+n).classList.add('active');document.querySelectorAll('a[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===n));window.scrollTo(0,0);setTimeout(initFadeUps,100);if(history.replaceState)history.replaceState(null,'','#'+n);}
// Deep-link handling for return from case study pages
(function(){
  var valid=['home','work','services','about','contact'];
  function routeFromHash(){var h=location.hash.replace('#','');if(valid.indexOf(h)>-1)showPage(h);}
  function routeFromSession(){var g=sessionStorage.getItem('goto');if(g&&valid.indexOf(g)>-1){sessionStorage.removeItem('goto');showPage(g);}}
  window.addEventListener('DOMContentLoaded',function(){routeFromSession();if(!sessionStorage.getItem('goto'))routeFromHash();var cur=document.querySelector('.page.active');var n=cur?cur.id.replace('page-',''):'home';document.querySelectorAll('a[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===n));});
  window.addEventListener('hashchange',routeFromHash);
})();
window.addEventListener('scroll',()=>{document.getElementById('nav').classList.toggle('scrolled',window.scrollY>40);});
function toggleMenu(){var m=document.getElementById('mob-menu');var open=m.style.display!=='flex';m.style.display=open?'flex':'none';document.querySelector('.hamburger').setAttribute('aria-expanded',open);}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.getElementById('mob-menu').style.display==='flex'){toggleMenu();document.querySelector('.hamburger').focus();}});

// FAQ
function toggleFaq(el){var item=el.parentElement;var open=item.classList.contains('open');document.querySelectorAll('.faq-item').forEach(i=>{i.classList.remove('open');i.firstElementChild.setAttribute('aria-expanded','false');});if(!open){item.classList.add('open');el.setAttribute('aria-expanded','true');}}

// FADE UP
function initFadeUps(){if(!window.IntersectionObserver){document.documentElement.classList.remove('js');return;}var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}});},{rootMargin:'0px 0px -10% 0px'});document.querySelectorAll('.fade-up:not(.visible)').forEach(function(el){obs.observe(el);});}

// FORM
function handleSubmit(e){e.preventDefault();document.getElementById('contact-form').style.display='none';document.getElementById('form-success').style.display='block';}

document.addEventListener('DOMContentLoaded',initFadeUps);
