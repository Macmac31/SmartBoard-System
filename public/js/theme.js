// Light / dark mode. Load in <head> so the page never flashes the wrong theme.
(function(){
var H=document.documentElement,saved;
try{saved=localStorage.getItem('sb_theme')}catch(e){}
H.toggleAttribute('data-sys',!saved);
try{var ac=localStorage.getItem('sb_accent');if(ac)H.dataset.accent=ac}catch(e){}
H.dataset.theme=saved||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
function label(b){var d=H.dataset.theme=='dark';b.textContent=d?'☀':'☾';b.title=d?'Switch to light mode':'Switch to dark mode';b.setAttribute('aria-label',b.title)}
// switch the theme; the new one grows as a circle out of the button that was clicked
function reveal(el,change){
  if(!el||!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return change();
  var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  document.startViewTransition(change).ready.then(function(){
    var end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    H.animate({clipPath:['circle(0 at '+x+'px '+y+'px)','circle('+end+'px at '+x+'px '+y+'px)']},{duration:650,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'});
  });
}
function toggle(e){
  var b=e.currentTarget;
  reveal(b,function(){H.removeAttribute('data-sys');H.dataset.theme=H.dataset.theme=='dark'?'light':'dark';try{localStorage.setItem('sb_theme',H.dataset.theme)}catch(e){}label(b)});
}
// Appearance card on the profile page
window.setTheme=function(k,el){
  var sys=k=='system',t=sys?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):k;
  function change(){H.toggleAttribute('data-sys',sys);H.dataset.theme=t;
    try{sys?localStorage.removeItem('sb_theme'):localStorage.setItem('sb_theme',k)}catch(e){}
    var b=document.querySelector('.tt');if(b)label(b)}
  reveal(t==H.dataset.theme?null:el,change)};
window.setAccent=function(k){H.dataset.accent=k;try{localStorage.setItem('sb_accent',k)}catch(e){}
  document.querySelectorAll('.sw').forEach(function(s){s.classList.toggle('on',s.dataset.k==k)})};
try{if(localStorage.getItem('sb_fx')=='off')H.dataset.fx='off'}catch(e){}
window.setFx=function(){var off=H.dataset.fx!='off';off?H.dataset.fx='off':H.removeAttribute('data-fx');
  try{localStorage.setItem('sb_fx',off?'off':'on')}catch(e){}
  var b=document.querySelector('.fxb');if(b)b.setAttribute('aria-pressed',!off)};
window.pwMeter=function(i){var v=i.value,n=(v.length>=6)+(v.length>=10)+/\d/.test(v)+/[^A-Za-z0-9]/.test(v);document.getElementById('pwm').style.width=n*25+'%'};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(e){if(H.hasAttribute('data-sys')){H.dataset.theme=e.matches?'dark':'light';var b=document.querySelector('.tt');if(b)label(b)}});
// view.js redraws #app often, so put the button back after every redraw
function mount(){
  var host=document.querySelector('.hd .ha')||document.querySelector('.auth');
  if(!host||host.querySelector('.tt'))return;
  var b=document.createElement('button');b.type='button';b.className='tt';b.onclick=toggle;label(b);host.prepend(b);
}
document.addEventListener('DOMContentLoaded',function(){new MutationObserver(mount).observe(document.getElementById('app'),{childList:true});mount()});
// soft light that follows the mouse on the stat cards
document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.stat');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')});
})();

// collapse / expand the sidebar, and remember the choice
(function(){
var H=document.documentElement,K='sb_side';
try{H.classList.toggle('side-min',localStorage.getItem(K)=='1')}catch(e){}
function mount(){
  var box=document.querySelector('.sidebar .sb-bottom');
  if(!box||box.querySelector('.cl'))return;
  document.querySelectorAll('.sidebar a').forEach(function(a){var t=a.querySelector('span');if(t)a.title=t.textContent});
  var b=document.createElement('button');b.type='button';b.className='cl';
  b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg><span>Collapse</span>';
  function label(){var m=H.classList.contains('side-min');b.title=m?'Expand sidebar':'Collapse sidebar';b.setAttribute('aria-label',b.title)}
  b.onclick=function(){var m=H.classList.toggle('side-min');try{localStorage.setItem(K,m?'1':'0')}catch(e){}label()};
  label();box.insertBefore(b,box.querySelector('.help-card'));
}
document.addEventListener('DOMContentLoaded',function(){new MutationObserver(mount).observe(document.getElementById('app'),{childList:true});mount()});
})();

// account menu: click your photo at the top right
(function(){
function close(){var m=document.querySelector('.um');if(m)m.remove()}
document.addEventListener('click',function(e){
  var av=e.target.closest('.hd .ha > span:last-of-type');
  if(!av){if(!e.target.closest('.um'))close();return}
  e.stopPropagation();e.preventDefault();
  if(document.querySelector('.um'))return close();
  var m=document.createElement('div');m.className='um';
  m.innerHTML='<p><b></b><small></small></p><button type="button">My profile</button><button type="button" class="out">Log out</button>';
  m.querySelector('b').textContent=U.n;m.querySelector('small').textContent=U.r;
  var b=m.querySelectorAll('button');
  b[0].onclick=function(){close();page='profile';R()};
  b[1].onclick=function(){close();logout()};
  av.parentNode.appendChild(m);
},true);   // runs before the photo's old "open profile" click
document.addEventListener('keydown',function(e){if(e.key=='Escape')close()});
})();

// account chip: add name, role and arrow beside the photo
(function(){
function mount(){
  var c=document.querySelector('.hd .ha > span:last-of-type');
  if(!c||c.querySelector('.who')||!U)return;
  var w=document.createElement('div');w.className='who';w.innerHTML='<b></b><small></small>';
  w.firstChild.textContent=U.n;w.lastChild.textContent=U.r;c.appendChild(w);
  c.insertAdjacentHTML('beforeend','<svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
  c.title='Account menu';c.tabIndex=0;c.setAttribute('role','button');
  c.onkeydown=function(e){if(e.key=='Enter'||e.key==' '){e.preventDefault();c.click()}};
}
document.addEventListener('DOMContentLoaded',function(){new MutationObserver(mount).observe(document.getElementById('app'),{childList:true});mount()});
})();