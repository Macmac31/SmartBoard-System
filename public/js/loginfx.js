// Login page only: animated background plus a floating "Appearance" button.
(function(){
var H=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function get(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var AC={pine:'#315f53',clay:'#9c4a1f',blue:'#3b52b8',teal:'#1d6f85',slate:'#4b4b5a'};
var pref={accent:get('sb_accent','pine'),hover:get('sb_fx','on'),bg:get('sb_bg','network')};
if(!AC[pref.accent])pref.accent='pine';

var css=document.createElement('style');
css.textContent=
'.auth .tt{display:none}'+
'#lp{position:fixed;right:20px;bottom:20px;z-index:40;display:none;flex-direction:column;align-items:flex-end;gap:10px}'+
'#lp button{display:flex;align-items:center;justify-content:center;border:1px solid var(--b);background:var(--surface,#fff);color:var(--ink);box-shadow:none;border-radius:99px;padding:8px 12px;transform:none}'+
'#lp button[aria-pressed=true]{background:var(--ink);color:var(--surface,#fff)}'+
'#lp #lpb{width:54px;height:54px;padding:0;background:var(--lpc);color:#fff;border:0;font-size:22px;box-shadow:0 10px 24px #0004;animation:lpf 3s ease-in-out infinite}'+
'#lpm{width:250px;max-width:calc(100vw - 40px);box-sizing:border-box;padding:16px;border-radius:18px;border:1px solid var(--b);background:var(--surface,#fff);color:var(--ink);box-shadow:0 18px 50px #0003}'+
'#lpm[hidden]{display:none}#lpm p{margin:10px 0 6px;font-size:12px;font-weight:700}#lpm p:first-child{margin-top:0}#lpm div{display:flex;gap:6px;flex-wrap:wrap}'+
'#lp #lpm .dot{width:30px;height:30px;padding:0;border:0;background:var(--c)}#lp #lpm .dot[aria-pressed=true]{outline:2px solid var(--c);outline-offset:2px}'+
'@keyframes lpf{50%{translate:0 -7px}}'+
':root[data-fx=off] .auth *:hover{transform:none!important}:root[data-fx=off] .auth button::after{display:none}:root[data-fx=off] #lpb{animation:none}'+
'@media(prefers-reduced-motion:reduce){#lpb{animation:none!important}}';
document.head.appendChild(css);
var skin=document.createElement('style');document.head.appendChild(skin);

var box=document.createElement('div');box.id='lp';
function group(title,key,items){return '<p>'+title+'</p><div>'+items.map(function(i){
  return '<button type="button" data-k="'+key+'" data-v="'+i[0]+'"'+(key=='accent'?' class="dot" style="--c:'+AC[i[0]]+'" title="'+i[0]+'" aria-label="'+i[0]+'"':'')+'>'+i[1]+'</button>'}).join('')+'</div>'}
box.innerHTML='<div id="lpm" hidden>'+
  group('Mode','theme',[['light','☀ Light'],['dark','☾ Dark']])+
  group('Accent colour','accent',Object.keys(AC).map(function(k){return [k,'']}))+
  group('Hover effects','hover',[['on','On'],['off','Off']])+
  group('Background','bg',[['network','Network'],['bubbles','Bubbles'],['none','None']])+
  '</div><button type="button" id="lpb" aria-label="Appearance settings" aria-expanded="false">⚙</button>';
document.body.appendChild(box);
var menu=box.querySelector('#lpm'),fab=box.querySelector('#lpb');
function open(v){menu.hidden=!v;fab.setAttribute('aria-expanded',v)}

function apply(){
  var a=AC[pref.accent];
  box.style.setProperty('--lpc',a);
  if(pref.hover=='off')H.dataset.fx='off';else H.removeAttribute('data-fx');
  skin.textContent=pref.accent=='pine'?'':
    '.auth{--forest:'+a+';--forest2:'+a+';--accent:'+a+'}'+
    ':root[data-theme=dark] .auth{--forest:color-mix(in srgb,'+a+' 45%,#fff);--forest2:var(--forest)}'+
    '.auth .ah{background:linear-gradient(color-mix(in srgb,'+a+' 65%,#000d),color-mix(in srgb,'+a+' 45%,#000e)),url(Images/home-banner01.jpg) center/cover}';
  box.querySelectorAll('[data-k]').forEach(function(b){
    var now=b.dataset.k=='theme'?H.dataset.theme:pref[b.dataset.k];
    b.setAttribute('aria-pressed',b.dataset.v==now)});
}
fab.onclick=function(){open(menu.hidden)};
menu.onclick=function(e){
  var b=e.target.closest('[data-k]');if(!b)return;
  var k=b.dataset.k,v=b.dataset.v;
  if(k=='theme'){H.dataset.theme=v;put('sb_theme',v)}
  else{pref[k]=v;put(k=='accent'?'sb_accent':k=='hover'?'sb_fx':'sb_bg',v);if(k=='accent')H.dataset.accent=v}
  apply();
};
addEventListener('keydown',function(e){if(e.key=='Escape')open(false)});

var c=document.createElement('canvas'),g=c.getContext('2d'),W,Ht,dots=[],waves=[],m={x:-999,y:-999},run=false;
c.setAttribute('aria-hidden','true');
c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
document.body.appendChild(c);
function size(){
  var d=Math.min(devicePixelRatio||1,2);W=innerWidth;Ht=innerHeight;
  c.width=W*d;c.height=Ht*d;g.setTransform(d,0,0,d,0,0);
  dots=[];for(var i=0,n=Math.min(110,Math.round(W*Ht/13000));i<n;i++)
    dots.push({x:Math.random()*W,y:Math.random()*Ht,vx:Math.random()*.5-.25,vy:Math.random()*.5-.25,px:0,py:0,r:6+Math.random()*18});
}
function frame(){
  if(!document.querySelector('.auth')){run=false;c.style.display=box.style.display='none';return}
  requestAnimationFrame(frame);
  g.clearRect(0,0,W,Ht);
  if(pref.bg=='none'||still)return;
  var left=document.querySelector('.ah').getBoundingClientRect(),dark=H.dataset.theme=='dark',a=AC[pref.accent];
  var p0=pref.hover=='off'?{x:-999,y:-999}:m,bub=pref.bg=='bubbles';
  function col(p){return dark||(p.x<left.right&&p.y<left.bottom)?'#cfeee2':a}
  function line(p,q,o){g.globalAlpha=o;g.strokeStyle=col(p);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
  dots.forEach(function(p,i){
    var dx=p.x-p0.x,dy=p.y-p0.y,d=Math.hypot(dx,dy)||1;
    if(d<120){p.px+=dx/d*(120-d)/200;p.py+=dy/d*(120-d)/200}
    waves.forEach(function(w){var x=p.x-w.x,y=p.y-w.y,r=Math.hypot(x,y)||1;if(Math.abs(r-w.r)<20){p.px+=x/r*.9;p.py+=y/r*.9}});
    p.x=(p.x+p.vx+p.px+W)%W;p.y=(p.y+(bub?-p.r/30:p.vy)+p.py+Ht)%Ht;p.px*=.92;p.py*=.92;
    g.lineWidth=1;
    if(!bub){
      for(var j=i+1;j<dots.length;j++){var l=Math.hypot(p.x-dots[j].x,p.y-dots[j].y);if(l<110)line(p,dots[j],(1-l/110)*.35)}
      if(d<190)line(p,p0,(1-d/190)*.8);
    }
    g.globalAlpha=bub?.4:.7;g.strokeStyle=g.fillStyle=col(p);g.beginPath();g.arc(p.x,p.y,bub?p.r:d<190?3:1.8,0,7);bub?g.stroke():g.fill();
  });
  waves=waves.filter(function(w){w.r+=7;g.globalAlpha=Math.max(0,1-w.r/320);g.strokeStyle=col(w);g.beginPath();g.arc(w.x,w.y,w.r,0,7);g.stroke();return w.r<320});
  var card=document.querySelector('.af .card');
  if(card){var r=card.getBoundingClientRect();g.clearRect(r.left,r.top,r.width,r.height)}
}
function mount(){
  if(run||!document.querySelector('.auth'))return;
  c.style.display='';box.style.display='flex';open(false);size();apply();run=true;requestAnimationFrame(frame);
}
addEventListener('resize',function(){if(run)size()});
addEventListener('pointermove',function(e){m.x=e.clientX;m.y=e.clientY});
addEventListener('pointerdown',function(e){
  if(!box.contains(e.target))open(false);
  if(run&&pref.hover!='off'&&!e.target.closest('.card,button,#lp'))waves.push({x:e.clientX,y:e.clientY,r:0})});
H.addEventListener('pointerleave',function(){m.x=m.y=-999});
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true});mount();
})();