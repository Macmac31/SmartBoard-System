// Intro splash (logo pop). Shared by the home page and the portal.

(function(){var s=document.getElementById('sb-splash');if(!s)return;
if(/portal/.test(location.pathname)){s.remove();return}   // no intro on the login/portal page (home page keeps it)
try{if(sessionStorage.getItem('sb_splash')){s.remove();return}sessionStorage.setItem('sb_splash','1')}catch(e){}
var p1=document.getElementById('sb-p1'),p2=document.getElementById('sb-p2'),pop=document.getElementById('sb-logo-pop'),ln=document.getElementById('sb-line'),tg=document.getElementById('sb-tag'),done=false,ready=false;
document.body.style.overflow='hidden';
function end(){if(done)return;done=true;s.classList.add('fade-out');document.body.style.overflow='';['wheel','touchmove','keydown'].forEach(function(t){window.removeEventListener(t,skip)});setTimeout(function(){s.classList.add('hidden')},950)}
function skip(){if(ready)end()}
p1.classList.add('show');
setTimeout(function(){p1.classList.remove('show');p2.classList.add('show');requestAnimationFrame(function(){pop.classList.add('animate')});
setTimeout(function(){ln.classList.add('show');tg.classList.add('show')},200);
setTimeout(function(){ready=true;['wheel','touchmove','keydown'].forEach(function(t){window.addEventListener(t,skip,{passive:true})});s.addEventListener('click',end,{once:true})},800);
setTimeout(end,3600)},1800);
})();