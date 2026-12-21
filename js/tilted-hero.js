// HOME HERO: one row of work images streaming right to left round the inside of a cylinder.
// Plain-JS port of the "Tilted Grid Hero" component Farman sent (originally React + Tailwind).
// Each tile is cut into vertical strips, each a flat facet of the cylinder; one rotateY animation
// per tile carries it along the arc. A ResizeObserver sizes the loop, and a tile picks up its next
// image each time it wraps, out of sight. Reduced motion: the row is laid out but stays still.
(function(){
  var root=document.querySelector('[data-tilt]');if(!root)return;
  var band=root.querySelector('.tilt-band');
  var images;try{images=JSON.parse(root.getAttribute('data-tilt'));}catch(e){return;}
  if(!images.length||!window.ResizeObserver||!(window.CSS&&CSS.supports&&CSS.supports('width','1cqw')))return;
  var SLICES=16,CAMERA=1.6,MAX_WIDTH=55;
  var speed=4,tileHeight=26,aspect=16/9,gap=6,curve=80,fade=10;
  var bend=Math.min(85,Math.max(5,curve))*Math.PI/180;
  function arc(b){return (CAMERA-1+Math.cos(b))/(2*CAMERA*Math.sin(b));}
  function round(n){return +n.toFixed(4);}
  function measure(width,height){
    var h=Math.min(tileHeight/100*height,MAX_WIDTH/100*width/aspect);
    var radius=width*arc(bend);
    if(!(h>0)||!(radius>0))return null;
    var deg=function(rad){return rad*180/Math.PI;};
    var unit=deg(h/radius),pitch=(aspect+gap/100)*unit,limit=deg(bend)+aspect*unit/2;
    var columns=Math.min(60,Math.max(2,Math.ceil(2*limit/pitch)));
    var sweep=round(columns*pitch/2);
    return {columns:columns,sweep:sweep,unit:round(unit),limit:round(Math.min(sweep,limit))};
  }
  var r=100*arc(bend),radius=r.toFixed(3)+'cqw',share=aspect/SLICES;
  function turn(d){return 'translateZ('+radius+') rotateY('+round(d)+'deg) translateZ(-'+radius+')';}
  function u(n){return 'calc('+round(n)+' * min('+tileHeight+'cqh, '+round(MAX_WIDTH/aspect)+'cqw))';}
  var mask='linear-gradient(90deg,transparent,#000 '+fade+'%,#000 '+(100-fade)+'%,transparent)';
  band.style.perspective=(r*CAMERA).toFixed(3)+'cqw';
  band.style.webkitMaskImage=band.style.maskImage=mask;
  var styleEl=document.createElement('style');document.head.appendChild(styleEl);
  images.forEach(function(im){new Image().src=im.src;});
  var layout=null,axis=null;

  function build(l,ax){
    layout=l;axis=ax;
    var columns=l.columns,sweep=l.sweep,unit=l.unit,limit=l.limit,duration=columns*speed;
    var hide=round((sweep-limit)/(2*sweep||1)*100);
    styleEl.textContent='@keyframes tgh-orbit{from{transform:'+turn(-sweep)+'}to{transform:'+turn(sweep)+'}'+
      '0%,'+hide+'%,'+round(100-hide)+'%,100%{visibility:hidden}'+round(hide+0.001)+'%,'+round(100-hide-0.001)+'%{visibility:visible}}';
    band.style.perspectiveOrigin='50% '+ax+'%';
    band.textContent='';
    for(var t=0;t<columns;t++)(function(t){
      var first=columns-1-t;
      var tile=document.createElement('div');tile.className='tgh-tile';
      var s=tile.style;
      s.left='calc(50% - '+u(aspect/2)+')';s.top='calc('+ax+'% - '+u(.5)+')';s.width=u(aspect);s.height=u(1);
      s.setProperty('--dur',duration+'s');s.setProperty('--delay',(-t*speed)+'s');
      var imgs=[];
      for(var k=0;k<SLICES;k++){
        var sl=document.createElement('div');sl.className='tgh-slice'+(k===0?' first':'')+(k===SLICES-1?' last':'');
        sl.style.left=u((aspect-share)/2);
        sl.style.width=k===SLICES-1?u(share):'calc('+u(share)+' + 1px)';
        sl.style.height=u(1);
        sl.style.transform=turn((aspect/2-(k+.5)*share)*unit);
        var img=document.createElement('img');img.alt='';img.draggable=false;img.decoding='async';
        img.style.left=u(-k*share);img.style.width=u(aspect);img.style.height=u(1);
        img.src=images[first%images.length].src;
        sl.appendChild(img);tile.appendChild(sl);imgs.push(img);
      }
      tile.addEventListener('animationiteration',function(e){
        var lap=Math.round(e.elapsedTime/duration),src=images[(lap*columns+first)%images.length].src;
        if(imgs[0].getAttribute('src')!==src)imgs.forEach(function(i){i.src=src;});
      });
      band.appendChild(tile);
    })(t);
    band.classList.add('on');
  }
  new ResizeObserver(function(entries){
    var box=entries[0].contentRect,l=measure(box.width,box.height);if(!l)return;
    var ax=parseFloat(getComputedStyle(root).getPropertyValue('--tilt-axis'))||52;
    if(layout&&layout.columns===l.columns&&layout.sweep===l.sweep&&layout.unit===l.unit&&axis===ax)return;
    build(l,ax);
  }).observe(root);
})();
