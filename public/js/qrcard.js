// QR code for each account, to print on the back of its NFC card.
// The link only fills in the username. A password is still needed, so a lost card cannot open the account.
(function(){
var want=new URLSearchParams(location.search).get('u');
// Scanned someone else's card while signed in: sign out so the right login shows
try{if(want&&localStorage.getItem('sb_user')!==want){localStorage.removeItem('sb_token');localStorage.removeItem('sb_user')}}catch(e){}
if(want&&!want.startsWith('g.')){
  var watch=new MutationObserver(function(){
    var i=document.querySelector('.auth input[name=u]'),p=document.querySelector('.auth input[name=p]');
    if(i&&p&&!i.value){i.value=want;p.focus();watch.disconnect()}
  });
  watch.observe(document.getElementById('app'),{childList:true});
}
function link(u){return location.origin+location.pathname+(u.startsWith('g.')?'':'?u='+encodeURIComponent(u))}
window.viewQR=function(id){
  var u=id==null?U:S.users.find(function(x){return x.id==id});
  if(!window.qrcode)return alert('The QR library did not load. Check your internet connection and refresh.');
  var url=link(u.u),q=qrcode(0,'M');q.addData(url);q.make();
  var img=q.createDataURL(10,40),local=/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)||location.protocol=='file:';
  document.body.classList.add('pm');
  document.querySelector('#m').innerHTML='<div class="mb"><div class="card" style="max-width:380px"><div id="qrc"><img src="'+img+'" alt="QR code"><div><b>'+E(u.n)+'</b><small>Scan to log in to SmartBoard</small></div></div>'+
    '<p class="mut nop" style="word-break:break-all">NFC link: '+E(url)+'</p>'+(local?'<p class="nop" style="color:#c0392b">This is a local address. Open your online site first, or phones may not be able to open the code.</p>':'')+
    '<div class="row nop"><button onclick="print()">Print</button><a download="qr-'+u.id+'-'+u.u.replace(/[^\w-]/g,'_')+'.gif" href="'+img+'"><button type="button" class="s">Download</button></a><button class="s" onclick="closeM()">Close</button></div></div></div>';
};
})();
