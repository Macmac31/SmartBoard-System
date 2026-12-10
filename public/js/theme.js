// Light / dark mode. Load in <head> so the page never flashes the wrong theme.
(function(){
var H=document.documentElement,saved;
try{saved=localStorage.getItem('sb_theme')}catch(e){}
H.dataset.theme=saved||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
function label(b){var d=H.dataset.theme=='dark';b.textContent=d?'☀':'☾';b.title=d?'Switch to light mode':'Switch to dark mode';b.setAttribute('aria-label',b.title)}
function toggle(e){
  var b=e.currentTarget,r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  function apply(){H.dataset.theme=H.dataset.theme=='dark'?'light':'dark';try{localStorage.setItem('sb_theme',H.dataset.theme)}catch(e){}label(b)}
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return apply();
  // the new theme grows out of the button as a circle
  document.startViewTransition(apply).ready.then(function(){
    var end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    H.animate({clipPath:['circle(0 at '+x+'px '+y+'px)','circle('+end+'px at '+x+'px '+y+'px)']},{duration:550,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'});
  });
}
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
