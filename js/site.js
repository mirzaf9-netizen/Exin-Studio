// PAGE NAV
function showPage(n){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById('page-'+n).classList.add('active');document.querySelectorAll('a[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===n));window.scrollTo(0,0);setTimeout(initMotion,0);if(history.replaceState)history.replaceState(null,'','#'+n);}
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

// MOTION: scroll reveals for the visible page. Skipped for reduced motion, or if GSAP does not load.
var motionMedia;
function initMotion(){
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  if(motionMedia)motionMedia.revert();
  if(ScrollTrigger.clearScrollMemory)ScrollTrigger.clearScrollMemory();
  motionMedia=gsap.matchMedia();
  motionMedia.add('(prefers-reduced-motion: no-preference)',function(){
    var page=document.querySelector('.page.active');
    function reveal(selector,y){
      var els=page.querySelectorAll(selector);
      if(!els.length)return;
      gsap.set(els,{opacity:0,y:y});
      ScrollTrigger.batch(els,{start:'top 90%',once:true,onEnter:function(batch){gsap.to(batch,{opacity:1,y:0,duration:.6,ease:'power3.out',stagger:.08,overwrite:true,clearProps:'opacity,transform'});}});
    }
    reveal('.label, .section h2, .svc-stack h2, .footer-cta h2, .footer-cta p, .footer-cta-btns, .about-section .narrow > *',24);
    reveal('.stat-item, .pick, .client-card, .how-step, .pain-card, .quote, .benefit-card, .svc-card, .work-card, .exp-grid > a, .process li, .faq-item',32);
    var line=page.querySelector('.how-line');
    if(line)gsap.from(line,{scaleX:0,duration:.9,ease:'power2.inOut',clearProps:'transform',scrollTrigger:{trigger:line,start:'top 85%',once:true}});
    page.querySelectorAll('.svc-face').forEach(function(face){
      gsap.from(face,{opacity:0,y:64,scale:.97,duration:.7,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:face.parentElement,start:'top 90%',once:true}});
    });
    page.querySelectorAll('.icon').forEach(function(icon){
      gsap.from(icon.querySelectorAll('[pathLength]'),{strokeDashoffset:1,duration:1,ease:'power2.inOut',stagger:.12,scrollTrigger:{trigger:icon,start:'top 85%',once:true}});
    });
  });
  // positions are measured again once the newly shown page has been laid out
  requestAnimationFrame(function(){ScrollTrigger.refresh();});
}

// FORM
// Google Apps Script web app URL (see google-apps-script/contact-form.gs). While empty, the form falls back to an email draft.
var FORM_ENDPOINT='https://script.google.com/macros/s/AKfycbynyok11O_9x_8ARIM2og4WlOJUea4iCYxNYg9T2e_sXiQKMtFF_b2vHEKjm4HjGsK2/exec';

function handleSubmit(e){
  e.preventDefault();
  var f=e.target,v=function(n){return f.elements[n].value.trim();};
  var note=document.getElementById('form-note');
  if(FORM_ENDPOINT){
    var card=f.closest('.contact-form-card'),btn=f.querySelector('button[type=submit]'),label=btn.querySelector('.btn-label');
    btn.disabled=true;card.classList.add('is-sending');label.textContent='Sending';
    note.textContent='';note.classList.remove('is-error');
    var data=new URLSearchParams();
    ['first-name','last-name','email','organization','service','message','website'].forEach(function(n){data.append(n,v(n));});
    var settle=function(){card.classList.remove('is-sending');btn.disabled=false;label.textContent='Send message';};
    var wait=new Promise(function(r){setTimeout(r,800);}); // keep the sending state visible long enough to read
    // no-cors: Google gives no readable reply, so success means the request left the browser without a network error
    Promise.all([fetch(FORM_ENDPOINT,{method:'POST',mode:'no-cors',body:data}),wait]).then(function(){
      settle();f.reset();card.classList.add('is-sent');document.getElementById('form-success').focus({preventScroll:true});
    }).catch(function(){
      settle();note.classList.add('is-error');note.textContent='Sorry, that did not send. Your message is still here. Please try again or email hello@exinstudio.com.';
    });
    return;
  }
  var subject='Project enquiry from '+v('first-name')+' '+v('last-name')+(v('organization')?', '+v('organization'):'');
  var body=['Name: '+v('first-name')+' '+v('last-name'),'Email: '+v('email'),'Organization: '+v('organization'),'Service: '+v('service'),'',v('message')].join('\r\n');
  window.location.href='mailto:hello@exinstudio.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  document.getElementById('form-note').textContent='Your email app should now show a draft. It is not sent until you press Send there. If nothing opened, email hello@exinstudio.com directly.';
}

function resetForm(){document.querySelector('.contact-form-card').classList.remove('is-sent');document.getElementById('first-name').focus();}

document.addEventListener('DOMContentLoaded',initMotion);
window.addEventListener('load',function(){if(window.ScrollTrigger)ScrollTrigger.refresh();});

// HERO SHOWCASE: changes every 4.5s; pauses on hover, keyboard focus and hidden tabs; no autoplay with reduced motion
(function(){
  var box=document.querySelector('.showcase');if(!box)return;
  var slides=box.querySelectorAll('.hero-work'),dots=box.querySelectorAll('.showcase-dots button');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)'),current=0,timer,hover=false,focus=false;
  window.showSlide=function(n){
    current=n;
    slides.forEach(function(s,i){s.classList.toggle('active',i===n);});
    dots.forEach(function(d,i){d.setAttribute('aria-current',i===n);});
    play();
  };
  function play(){
    clearInterval(timer);
    if(reduce.matches||hover||focus||document.hidden)return;
    timer=setInterval(function(){showSlide((current+1)%slides.length);},4500);
  }
  box.addEventListener('mouseenter',function(){hover=true;play();});
  box.addEventListener('mouseleave',function(){hover=false;play();});
  box.addEventListener('focusin',function(e){focus=e.target.matches(':focus-visible');play();});
  box.addEventListener('focusout',function(){focus=false;play();});
  document.addEventListener('visibilitychange',play);
  reduce.addEventListener('change',play);
  play();
})();
