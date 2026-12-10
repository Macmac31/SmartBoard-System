// Login page background: drifting dots that link up, follow the mouse and ripple on click.
(function(){
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var c,g,W,H,dots=[],waves=[],m={x:-999,y:-999},run=false;
function size(){
  var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);
  var n=Math.min(110,Math.round(W*H/13000));dots=[];
  for(var i=0;i<n;i++)dots.push({x:Math.random()*W,y:Math.random()*H,vx:Math.random()*.5-.25,vy:Math.random()*.5-.25,px:0,py:0});
}
function line(a,b,col,o){g.globalAlpha=o;g.strokeStyle=col;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
function frame(){
  if(!document.querySelector('.auth')){run=false;c.style.display='none';return}
  var left=document.querySelector('.ah').getBoundingClientRect(),dark=document.documentElement.dataset.theme=='dark';
  function col(p){return dark||(p.x<left.right&&p.y<left.bottom)?'#9ee6c8':'#315f53'}
  g.clearRect(0,0,W,H);
  // soft spotlight under the pointer
  var s=g.createRadialGradient(m.x,m.y,0,m.x,m.y,220);s.addColorStop(0,'#7cc7ae40');s.addColorStop(1,'#7cc7ae00');
  g.globalAlpha=1;g.fillStyle=s;g.fillRect(0,0,W,H);
  dots.forEach(function(p,i){
    var dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)||1;
    if(d<110){var f=(110-d)/110*.6;p.px+=dx/d*f;p.py+=dy/d*f}   // pushed away from the pointer
    waves.forEach(function(w){var x=p.x-w.x,y=p.y-w.y,r=Math.hypot(x,y)||1;if(Math.abs(r-w.r)<20){p.px+=x/r*.9;p.py+=y/r*.9}});
    p.x=(p.x+p.vx+p.px+W)%W;p.y=(p.y+p.vy+p.py+H)%H;p.px*=.92;p.py*=.92;
    var k=col(p);g.lineWidth=1;
    for(var j=i+1;j<dots.length;j++){var q=dots[j],l=Math.hypot(p.x-q.x,p.y-q.y);if(l<110)line(p,q,k,(1-l/110)*.35)}
    if(d<190)line(p,m,k,(1-d/190)*.8);
    g.globalAlpha=.7;g.fillStyle=k;g.beginPath();g.arc(p.x,p.y,d<190?3:1.8,0,7);g.fill();
  });
  waves=waves.filter(function(w){w.r+=7;g.globalAlpha=Math.max(0,1-w.r/320);g.strokeStyle=col(w);g.lineWidth=2;g.beginPath();g.arc(w.x,w.y,w.r,0,7);g.stroke();return w.r<320});
  // keep the form clear so it stays easy to read
  var card=document.querySelector('.af .card');
  if(card){var r=card.getBoundingClientRect();g.clearRect(r.left,r.top,r.width,r.height)}
  requestAnimationFrame(frame);
}
function mount(){
  if(run||document.documentElement.dataset.fx=='off'||!document.querySelector('.auth'))return;
  if(!c){c=document.createElement('canvas');c.setAttribute('aria-hidden','true');
    c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
    document.body.appendChild(c);g=c.getContext('2d');addEventListener('resize',size)}
  c.style.display='';size();run=true;requestAnimationFrame(frame);
}
addEventListener('pointermove',function(e){m.x=e.clientX;m.y=e.clientY});
addEventListener('pointerdown',function(e){if(run&&!e.target.closest('.card,button'))waves.push({x:e.clientX,y:e.clientY,r:0})});
document.documentElement.addEventListener('pointerleave',function(){m.x=m.y=-999});
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true});mount();
})();