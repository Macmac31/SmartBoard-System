// UTILS: small helpers (escape, money format, dates).
const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),
P=n=>'₱'+(+n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}),pad=n=>String(n).padStart(2,'0'),
mo=d=>d.getFullYear()+'-'+pad(d.getMonth()+1),today=()=>{let d=new Date();return mo(d)+'-'+pad(d.getDate())},
addm=(m,n)=>{let[y,x]=m.split('-').map(Number);return mo(new Date(y,x-1+n,1))},ML=m=>new Date(m+'-15').toLocaleString('en',{month:'long',year:'numeric'}),
hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)},K='smartboard_v1',CUR=mo(new Date());
