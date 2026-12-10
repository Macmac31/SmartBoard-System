// Background music player.

var musicTouched=false,TARGET=.5,A=null,EV=['pointerup','click','keydown','touchend'];
/* The music IS the sound of Videos/front.mp4. "On" = video unmuted; "off" = muted (the picture keeps playing). */
function on(){return A&&!A.muted&&!A.paused}
function setMusicUI(s){var b=document.getElementById('music-btn'),eq=document.getElementById('music-eq'),t=document.getElementById('music-toggle-input');if(!b)return;
var pl=b.querySelector('.mp-icon-play'),pa=b.querySelector('.mp-icon-pause');if(pl)pl.style.display=s?'none':'';if(pa)pa.style.display=s?'':'none';if(eq)eq.classList.toggle('playing',s);if(t)t.checked=s}
function fadeTo(v){clearInterval(fadeTo.t);fadeTo.t=setInterval(function(){var d=v-A.volume;if(Math.abs(d)<.03){A.volume=v;clearInterval(fadeTo.t)}else A.volume=Math.max(0,Math.min(1,A.volume+Math.sign(d)*.04))},100)}
function soundOn(fade){A.muted=false;A.volume=fade?0:TARGET;var r=A.play();(r&&r.then?r:Promise.resolve()).then(function(){setMusicUI(true);if(fade)fadeTo(TARGET)}).catch(function(){A.muted=true;A.play().catch(function(){});setMusicUI(false)})}
function toggleMusic(){if(!A)return;musicTouched=true;if(on()){A.muted=true;setMusicUI(false)}else soundOn(false)}
function onFirstGesture(fn){var done=function(){EV.forEach(function(t){window.removeEventListener(t,go,true)})},go=function(e){if(e&&e.target&&e.target.closest&&e.target.closest('.music-player'))return;
/* keep listening until sound really plays: a swipe does not count as a tap on phones */
if(musicTouched||on())return done();fn()};EV.forEach(function(t){window.addEventListener(t,go,true)})}
var autoArmed=false;
function silentStart(){autoArmed=false;A.muted=true;A.play().catch(function(){});setMusicUI(false);onFirstGesture(function(){soundOn(true)})}
function autoStart(){
/* 1) try the video with sound straight away  2) if the browser refuses (it may reject OR pause the video a moment later), keep the picture playing silently and switch the sound on at the first click/tap/key */
autoArmed=true;A.addEventListener('pause',function(){if(autoArmed)silentStart()});setTimeout(function(){autoArmed=false},4000);
A.muted=false;A.volume=0;var r=A.play();
(r&&r.then?r:Promise.resolve()).then(function(){setTimeout(function(){if(!autoArmed)return;if(A.paused||A.muted)silentStart();else{setMusicUI(true);fadeTo(TARGET)}},700)}).catch(silentStart)}
(function(){A=document.getElementById('hero-video');setMusicUI(false);
A.addEventListener('error',function(){setMusicUI(false);var s=document.querySelector('.music-player__sub');if(s){s.textContent='Video not found: '+A.getAttribute('src');s.style.color='#e9a58a';s.style.display='block'}});
autoStart()})();