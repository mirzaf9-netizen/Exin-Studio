// HOME HERO: "curtain split". Eight landscape work cards start stacked in the middle, then part
// into two curved wings when the visitor clicks or scrolls, revealing the headline. Click empty space to close or reopen,
// scroll down over a closed curtain to open it, and the wings drift with the pointer.
// Starts closed, like the original component, and opens by itself after 1.5 seconds of no action.
// Plain-JS port of the Curtain Split Hero component Farman sent (React + framer-motion originally);
// the springs below stand in for framer-motion's useSpring.
(function(){
  var stage=document.querySelector('[data-curtain]');if(!stage)return;
  var cards=[].slice.call(stage.querySelectorAll('.ct-card'));
  var text=stage.querySelector('.ct-text'),pill=stage.querySelector('.ct-pill'),wasOpen=null;
  var verb=window.matchMedia('(hover:none)').matches?'Tap':'Click';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var total=cards.length,half=total/2;
  var W=0,H=0,mobile=false;
  function size(){var r=stage.getBoundingClientRect();W=r.width;H=r.height;mobile=W<768;
    var cw=mobile?Math.round(W*0.27):Math.round(Math.min(230,Math.max(150,W*0.15)));
    stage.style.setProperty('--ct-w',cw+'px');stage.style.setProperty('--ct-h',Math.round(cw*0.625)+'px');
    want=true;}
  // springs (stiffness 65, damping 22, mass 0.5, as in the component)
  function Spring(v){this.v=v;this.t=v;this.vel=0;}
  Spring.prototype.step=function(dt){var f=-65*(this.v-this.t)-22*this.vel;this.vel+=f/0.5*dt;this.v+=this.vel*dt;
    if(Math.abs(this.v-this.t)<1e-4&&Math.abs(this.vel)<1e-4){this.v=this.t;this.vel=0;return false;}return true;};
  var prog=new Spring(0),px=new Spring(0),py=new Spring(0);
  var want=true,last=0,raf=0;
  function lerp(a,b,t){return a+(b-a)*t;}
  function pw(p,xs,ys){if(p<=xs[0])return ys[0];for(var i=1;i<xs.length;i++){if(p<=xs[i])return lerp(ys[i-1],ys[i],(p-xs[i-1])/(xs[i]-xs[i-1]));}return ys[ys.length-1];}
  function clamp(v){return Math.min(1,Math.max(0,v));}
  function draw(){
    var p=prog.v,e=1-Math.pow(1-clamp(p),3);
    cards.forEach(function(c,i){
      var left=i%2===0,wing=Math.floor(i/2),norm=wing/(half-1)-0.5,side=left?-1:1;
      var arch=Math.cos(norm*Math.PI)*(W*0.025);
      var tx=mobile?side*(W*0.5-parseFloat(stage.style.getPropertyValue('--ct-w'))*0.18+arch*0.4):side*(W*0.34+arch);
      var ty=norm*(H*(mobile?0.62:0.58)),tr=side*(norm*18);
      var ix=side*wing*4,iy=norm*10,ir=side*wing*2;
      var mx=mobile?8:16,my=mobile?6:14;
      var dx=lerp(ix,tx,e)+px.v*(left?-mx:mx)*e,dy=lerp(iy,ty,e)+py.v*my*e;
      var rot=pw(p,[0,.45,1],[ir,left?-14:14,tr]),sc=pw(p,[0,.5,1],[1,.96,.92]);
      c.style.transform='translate(calc(-50% + '+dx.toFixed(2)+'px),calc(-50% + '+dy.toFixed(2)+'px)) rotate('+rot.toFixed(2)+'deg) scale('+sc.toFixed(3)+')';
      c.style.setProperty('--rot',rot.toFixed(2)+'deg');
      c.style.zIndex=left?i+1:total-i;
    });
    var to=pw(p,[.3,.8],[0,1]),ty2=pw(p,[.25,.85],[30,0]);
    text.style.opacity=to.toFixed(3);text.style.transform='translateY('+ty2.toFixed(1)+'px)';
    var isOpen=p>0.65;if(isOpen!==wasOpen){wasOpen=isOpen;stage.classList.toggle('is-open',isOpen);if(pill)pill.textContent=isOpen?verb+' the background to close the curtain':verb+' or scroll to open';}
    stage.style.setProperty('--ct-line',pw(p,[.35,.85],[0,1]).toFixed(3));
  }
  function tick(now){
    raf=0;var dt=Math.min(0.032,(now-(last||now))/1000)||0.016;last=now;
    var a=prog.step(dt),b=px.step(dt),c=py.step(dt);
    draw();
    if(a||b||c||want){want=false;raf=requestAnimationFrame(tick);}else last=0;
  }
  function kick(){if(!raf){last=0;raf=requestAnimationFrame(tick);}}
  function open(v){prog.t=v;if(reduce){prog.v=v;prog.vel=0;}kick();}
  size();new ResizeObserver(function(){size();kick();}).observe(stage);
  stage.classList.add('ct-ready');
  // starts closed; it opens when the visitor clicks, scrolls or tabs into it,
  // or by itself after 1.5 seconds if they have done none of those
  draw();
  var acted=false;
  function act(){acted=true;}
  ['pointerdown','wheel','focusin','touchstart','keydown'].forEach(function(t){stage.addEventListener(t,act,{passive:true});});
  setTimeout(function(){if(!acted&&prog.t<0.5)open(1);},1500);
  // closed: any click opens it (a card click opens the curtain, not the link).
  // open: a click on empty space closes it; cards, buttons and the headline work as normal.
  // the state is read at pointerdown, because pressing a card focuses its link before the click lands
  var closedAtDown=null,pointerFocus=false;
  stage.addEventListener('pointerdown',function(){closedAtDown=prog.t<=0.5;pointerFocus=true;setTimeout(function(){pointerFocus=false;},600);});
  stage.addEventListener('click',function(e){
    var closed=closedAtDown===null?prog.t<=0.5:closedAtDown;closedAtDown=null;
    if(closed){e.preventDefault();open(1);return;}
    if(e.target.closest('a,button,.ct-text'))return;
    open(0);
  });
  // scroll down over the hero opens it before the page moves on; scroll up at the very top closes it
  stage.addEventListener('wheel',function(e){
    var down=e.deltaY>0;
    if((down&&prog.t<1)||(!down&&prog.t>0&&window.scrollY<=0)){
      e.preventDefault();prog.t=clamp(prog.t+e.deltaY*0.002);if(reduce)prog.v=prog.t;kick();
    }
  },{passive:false});
  // keyboard: tabbing into the hero opens it so the headline and links can be seen
  stage.addEventListener('focusin',function(){if(!pointerFocus&&prog.t<1)open(1);});
  if(!reduce&&window.matchMedia('(hover:hover)').matches){
    stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect();px.t=((e.clientX-r.left)/r.width-.5)*2;py.t=((e.clientY-r.top)/r.height-.5)*2;kick();});
    stage.addEventListener('pointerleave',function(){px.t=0;py.t=0;kick();});
  }
})();
