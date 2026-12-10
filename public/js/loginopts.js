// "Keep me signed in" and Show / Hide password buttons.
(function(){
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
// A session cookie lasts until the browser closes. If it is gone and "keep me signed in" was off, sign out.
if(get('sb_keep')=='0'&&!/(^|; )sb_live=1/.test(document.cookie)){try{localStorage.removeItem('sb_token');localStorage.removeItem('sb_user')}catch(e){}}
document.cookie='sb_live=1; path=/; SameSite=Lax';

var css=document.createElement('style');
css.textContent='.pw{display:flex;position:relative}.pw input{flex:1;width:100%;min-width:0;padding-right:64px!important}'+
'#app .pw button{position:absolute;right:6px;top:50%;translate:0 -50%;padding:5px 9px;font-size:11px;background:transparent;color:var(--forest);border:0;box-shadow:none;transform:none}'+
'#app .keep{display:flex;flex-direction:row;align-items:center;gap:8px;cursor:pointer}#app .keep input{width:16px;height:16px;margin:0;padding:0;accent-color:var(--forest)}';
document.head.appendChild(css);

function enhance(){
  document.querySelectorAll('#app input[type=password]').forEach(function(i){
    if(i.parentNode.className=='pw')return;
    var w=document.createElement('span'),b=document.createElement('button');
    w.className='pw';i.before(w);w.append(i,b);
    b.type='button';b.textContent='Show';b.setAttribute('aria-label','Show password');
    b.onclick=function(){var show=i.type=='password';i.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-label',b.textContent+' password')};
  });
  var f=document.querySelector('.auth form');
  if(f&&!f.querySelector('.keep')){
    var l=document.createElement('label');l.className='keep';
    l.innerHTML='<input type="checkbox"> Keep me signed in';
    var c=l.firstChild;c.checked=get('sb_keep')!='0';
    c.onchange=function(){put('sb_keep',c.checked?'1':'0')};
    f.querySelector(':scope>button').before(l);
  }
}
new MutationObserver(enhance).observe(document.getElementById('app'),{childList:true});enhance();
})();
