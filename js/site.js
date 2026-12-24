// PAGE NAV
// Each section is its own page now (/work, /services, /about, /contact).
// showPage stays for any old inline call and simply goes to that page.
var PAGE_URLS={home:'/',work:'/work',services:'/services',about:'/about',contact:'/contact'};
function showPage(n){if(PAGE_URLS[n])location.href=PAGE_URLS[n];}
// Old links like exinstudio.com/#services, or a case study's saved "goto", go to the matching page
(function(){
  var g=null;try{g=sessionStorage.getItem('goto');if(g)sessionStorage.removeItem('goto');}catch(e){}
  function route(){
    var h=location.hash.replace('#','')||g;g=null;
    if(h&&h!=='home'&&PAGE_URLS[h]&&location.pathname!==PAGE_URLS[h])location.replace(PAGE_URLS[h]);
  }
  route();
  window.addEventListener('hashchange',route);
  window.addEventListener('DOMContentLoaded',function(){var cur=document.querySelector('.page.active');var n=cur?cur.id.replace('page-',''):'home';document.querySelectorAll('a[data-nav]').forEach(function(a){a.classList.toggle('active',a.dataset.nav===n);});});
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
      var vh=window.innerHeight,els=Array.prototype.filter.call(page.querySelectorAll(selector),function(el){return el.getBoundingClientRect().top>vh*0.9;});
      if(!els.length)return;
      gsap.set(els,{opacity:0,y:y});
      ScrollTrigger.batch(els,{start:'top 90%',once:true,onEnter:function(batch){gsap.to(batch,{opacity:1,y:0,duration:1.2,ease:'power2.out',stagger:.14,overwrite:true,clearProps:'opacity,transform'});}});
    }
    reveal('.label, .section h2, .svc-stack h2, .footer-cta h2, .footer-cta p, .footer-cta-btns, .about-section .narrow > *',24);
    reveal('.stat-item, .pick, .client-card, .how-step, .pain-card, .quote, .benefit-card, .svc-card, .work-card, .exp-grid > a, .process li, .faq-item, .x-card, .x-stats li, .x-rows li, .x-steps li, .x-who li, .x-lede',28);
    // the process line fills in step with the scroll, slowly
    var steps=page.querySelector('.x-steps');
    if(steps)gsap.fromTo(steps,{'--prog':0},{'--prog':1,ease:'none',scrollTrigger:{trigger:steps,start:'top 85%',end:'bottom 55%',scrub:1.2}});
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

// HOME REDESIGN: headline reveal, card-stack tilt, count-up stats, before/after slider, work cursor, sticky CTA
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  // 1. headline: wrap each word so it can rise into view
  var h1=document.querySelector('.kinetic');
  if(h1&&!h1.dataset.split){
    h1.dataset.split='1';var i=0,frag=document.createDocumentFragment();
    function word(node){var w=document.createElement('span');w.className='w';var s=document.createElement('span');s.style.setProperty('--i',i++);s.appendChild(node);w.appendChild(s);frag.appendChild(w);frag.appendChild(document.createTextNode(' '));}
    Array.prototype.slice.call(h1.childNodes).forEach(function(n){
      if(n.nodeType===3){n.textContent.split(/\s+/).filter(Boolean).forEach(function(t){word(document.createTextNode(t));});}
      else{word(n);}
    });
    h1.textContent='';h1.appendChild(frag);
  }
  // 2. card stack follows the pointer (mouse only)
  var stack=document.getElementById('stack');
  if(stack&&!reduce.matches){
    stack.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse')return;
      var r=stack.getBoundingClientRect();
      stack.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*2);
      stack.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*2);
    });
    stack.addEventListener('pointerleave',function(){stack.style.setProperty('--mx',0);stack.style.setProperty('--my',0);});
  }
  // 3. stats count up once when they scroll into view
  var nums=document.querySelectorAll('.stat-num');
  if(nums.length&&'IntersectionObserver' in window&&!reduce.matches){
    var io=new IntersectionObserver(function(entries){entries.forEach(function(en){
      if(!en.isIntersecting)return;io.unobserve(en.target);
      var el=en.target,m=el.textContent.trim().match(/^(\d+)(.*)$/);if(!m)return;
      var to=+m[1],suffix=m[2],t0=null;
      requestAnimationFrame(function step(t){if(t0===null)t0=t;var p=Math.max(0,Math.min((t-t0)/1600,1)),e=1-Math.pow(1-p,4);el.textContent=Math.round(to*e)+suffix;if(p<1)requestAnimationFrame(step);else el.textContent=to+suffix;});
    });},{threshold:.6});
    nums.forEach(function(n){io.observe(n);});
  }
  // 4. "View" cursor over selected work (mouse devices only)
  if(window.matchMedia('(hover:hover)').matches&&!reduce.matches){
    var cur=document.createElement('div');cur.className='view-cursor';cur.setAttribute('aria-hidden','true');cur.textContent='View';document.body.appendChild(cur);
    document.addEventListener('pointermove',function(e){cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px';});
    document.querySelectorAll('.pick').forEach(function(p){p.addEventListener('pointerenter',function(){cur.classList.add('on');});p.addEventListener('pointerleave',function(){cur.classList.remove('on');});});
  }
  // 5. sticky CTA: home page only, after the hero, hidden once the closing CTA is near
  var stk=document.getElementById('stk');
  if(stk){
    var link=stk.querySelector('a');
    function sync(){
      var hp=document.getElementById('page-home');var home=!!hp&&hp.classList.contains('active');
      var end=document.querySelector('.footer-cta-deck');
      var stop=document.querySelector('.quotes')||end;var show=home&&window.scrollY>700&&stop&&stop.getBoundingClientRect().top>window.innerHeight-40;
      stk.classList.toggle('on',!!show);stk.setAttribute('aria-hidden',show?'false':'true');link.tabIndex=show?0:-1;
    }
    window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);
  }
})();

// SERVICE ROWS: a work picture slides to the row you point at, in its own column so no text is covered (wide screens, mouse only, no reduced motion)
(function(){
  var list=document.querySelector('.x-rows'),peek=document.querySelector('.x-peek');
  if(!list||!peek||!window.matchMedia('(hover:hover) and (pointer:fine)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var wide=window.matchMedia('(min-width:1101px)'),img=peek.querySelector('img'),box=list.parentElement;
  list.querySelectorAll('.x-row').forEach(function(row){
    row.addEventListener('pointerenter',function(){
      if(!wide.matches)return;
      var b=box.getBoundingClientRect(),r=row.getBoundingClientRect(),t=row.querySelector('.x-row-text').getBoundingClientRect();
      if(img.getAttribute('src')!==row.dataset.img)img.src=row.dataset.img;
      peek.style.left=(t.left-b.left-24-110)+'px';peek.style.top=(r.top-b.top+r.height/2)+'px';
      peek.classList.add('on');
    });
  });
  list.addEventListener('pointerleave',function(){peek.classList.remove('on');});
})();

// WORK FILTER: shows one kind of project at a time; without JS every project shows
(function(){
  var bar=document.querySelector('.work-filter'),grid=document.querySelector('.work-grid');
  if(!bar||!grid)return;bar.hidden=false;
  var cards=grid.querySelectorAll('.work-card'),fade=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  bar.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;var f=b.dataset.f;
    bar.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    grid.classList.toggle('is-filtered',f!=='all');
    cards.forEach(function(c){var show=f==='all'||c.dataset.cat===f;c.classList.toggle('is-out',!show);
      if(show&&fade){c.style.opacity=0;requestAnimationFrame(function(){requestAnimationFrame(function(){c.style.opacity='';});});}});
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  });
})();

// CAREERS FORM: sends to the same Google Apps Script as the contact form.
// The summary fields (first-name, email, service, message) keep it readable by the older script too;
// the updated script (google-apps-script/contact-form.gs) also files it under Applications and saves the CV to Drive.
(function(){
  var f=document.getElementById('career-form');if(!f)return;
  var file=f.elements['cv'],name=document.getElementById('c-cv-name'),MAX=5*1024*1024;
  file.addEventListener('change',function(){var x=file.files[0];name.textContent=x?x.name+' ('+Math.max(1,Math.round(x.size/1024))+' KB)':'PDF or Word, up to 5 MB';});
  window.handleApply=function(e){
    e.preventDefault();
    var note=document.getElementById('form-note'),v=function(n){var el=f.elements[n];return el&&el.value?el.value.trim():'';};
    note.classList.remove('is-error');
    var bad=null;
    ['name','email','country','role','portfolio','availability','start','experience'].some(function(n){var el=f.elements[n];if(!el.value.trim()||!el.checkValidity()){bad=el;return true;}});
    var cv=file.files[0];
    if(!bad&&!cv&&!v('cv-link'))bad=f.elements['cv-link'];
    if(!bad&&f.elements['cv-link'].value&&!f.elements['cv-link'].checkValidity())bad=f.elements['cv-link'];
    if(!bad&&cv&&(cv.size>MAX||!/\.(pdf|docx?)$/i.test(cv.name)))bad=file;
    if(bad){
      note.classList.add('is-error');
      note.textContent=bad===file?'Please upload a PDF or Word file of 5 MB or less, or paste a link to your CV.':bad===f.elements['cv-link']&&!cv?'Please upload your CV or paste a link to it.':'Please fill in '+(document.querySelector('label[for="'+bad.id+'"]')||{textContent:'this field'}).textContent.replace(/\(optional\)/,'').trim().toLowerCase()+' with a valid entry.';
      bad.focus();return;
    }
    var card=f.closest('.contact-form-card'),btn=f.querySelector('button[type=submit]'),label=btn.querySelector('.btn-label');
    btn.disabled=true;card.classList.add('is-sending');label.textContent='Sending';
    var tools=Array.prototype.filter.call(f.querySelectorAll('input[name=tools]'),function(c){return c.checked;}).map(function(c){return c.value;}).join(', ');
    var fields={name:v('name'),email:v('email'),country:v('country'),role:v('role'),portfolio:v('portfolio'),'cv-link':v('cv-link'),availability:v('availability'),start:v('start'),experience:v('experience'),rate:v('rate'),tools:tools,profile:v('profile'),note:v('note')};
    var summary=['Careers application','Role: '+fields.role,'Country and time zone: '+fields.country,'Portfolio: '+fields.portfolio,'CV: '+(cv?'file attached ('+cv.name+')':'')+(fields['cv-link']?(cv?', link ':'')+fields['cv-link']:''),'Availability: '+fields.availability,'Can start: '+fields.start,'Experience: '+fields.experience,'Rate: '+(fields.rate||'-'),'Tools: '+(tools||'-'),'LinkedIn or website: '+(fields.profile||'-'),'',fields.note].join('\n');
    var data=new URLSearchParams();
    data.append('form','career');
    Object.keys(fields).forEach(function(k){data.append(k,fields[k]);});
    data.append('first-name',fields.name);data.append('last-name','');data.append('organization','Careers application');data.append('service',fields.role);data.append('message',summary);data.append('website',v('website'));
    var settle=function(){card.classList.remove('is-sending');btn.disabled=false;label.textContent='Send application';};
    var read=cv?new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1]);};r.onerror=rej;r.readAsDataURL(cv);}):Promise.resolve(null);
    read.then(function(b64){
      if(b64){data.append('cv-name',cv.name);data.append('cv-type',cv.type||'application/octet-stream');data.append('cv-data',b64);}
      return Promise.all([fetch(FORM_ENDPOINT,{method:'POST',mode:'no-cors',body:data}),new Promise(function(r){setTimeout(r,800);})]);
    }).then(function(){
      settle();f.reset();name.textContent='PDF or Word, up to 5 MB';card.classList.add('is-sent');document.getElementById('form-success').focus({preventScroll:true});
    }).catch(function(){
      settle();note.classList.add('is-error');note.textContent='Sorry, that did not send. Your answers are still here. Please try again, or email your portfolio and CV to hello@exinstudio.com.';
    });
  };
})();
