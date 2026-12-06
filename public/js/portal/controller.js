// CONTROLLER: reacts to clicks and forms, calls the model/API, then redraws the view. Also starts the app.
function applyAdv(tid,m){go(async()=>{let a=rnd(Math.min(bill(ten(tid),m).due,bal(tid,'adv')));if(a>0)await api('POST','/payments',{tid,m,a,d:today(),t:'apply'})}).then(()=>stmt(tid,m))}
function checkout(id){let dep=bal(id,'dep'),x=prompt(`Deposit held: ${P(dep)}\nAmount to deduct (damages, unpaid bills):`,'0');if(x===null)return;x=+x||0;if(x<0||x>dep)return alert('Deduction must be between 0 and the deposit held.');go(()=>api('POST','/tenants/'+id+'/checkout',{deduct:x}))}
function editRent(i){let v=prompt('New monthly rent (₱):',room(i).rent);if(v!==null&&+v>=0&&v.trim()!=='')go(()=>api('PUT','/rooms/'+i,{rent:+v}))}
function delMisc(i){go(()=>api('DELETE','/misc/'+i))}
function logout(){U=null;S=null;localStorage.removeItem('sb_user');localStorage.removeItem(TK);tab='in';R()}
function delExp(i){if(confirm('Remove this expense?'))go(()=>api('DELETE','/expenses/'+i))}
function setRole(id,r){go(()=>api('PUT','/users/'+id,{role:r}))}
function delUser(id){if(confirm('Remove this account?'))go(()=>api('DELETE','/users/'+id))}
const A={
async login(d){let r=await api('POST','/login',{u:d.u,p:d.p});localStorage.setItem(TK,r.token);U=r.user;localStorage.setItem('sb_user',U.u)},
async reg(d){let r=await api('POST','/register',d);localStorage.setItem(TK,r.token);U=r.user;page='dash';localStorage.setItem('sb_user',U.u)},
checkin:d=>api('POST','/tenants',d),
room:d=>api('POST','/rooms',d),
reading:d=>api('POST','/readings',d),
misc:d=>api('POST','/misc',d),
pay:d=>api('POST','/payments',d),
async edit(d){await api('PUT','/tenants/'+d.id,d);closeM()},
exp:d=>api('POST','/expenses',d),
rate:d=>api('POST','/rates',d)};
/* Google sign-in callback: Google gives us an ID token; the server verifies it and returns our own session token. */
async function gCb(resp){try{let d={credential:resp.credential};
if(tab=='up'){let f=document.getElementById('rf').elements;d.r=f.r.value;d.room=f.room.value;d.code=f.code.value;
if(d.r=='tenant'&&!d.room.trim())return alert('Enter your room number first, then press the Google button again.')}
let x=await api('POST','/google',d);localStorage.setItem(TK,x.token);U=x.user;localStorage.setItem('sb_user',U.u);page='dash';await load();R()}
catch(e){alert(e.message);if(/Register/.test(e.message)&&tab=='in'){tab='up';R()}}}
function H(n,e){e.preventDefault();let d=Object.fromEntries(new FormData(e.target));(async()=>{try{await A[n](d);if(U)await load();R()}catch(x){alert(x.message)}})();return false}
(async()=>{if(location.hash=='#register')tab='up';if(localStorage.getItem(TK)){try{U=(await api('GET','/me')).user;await load()}catch(x){U=null;S=null;localStorage.removeItem(TK);localStorage.removeItem('sb_user')}}R()})();