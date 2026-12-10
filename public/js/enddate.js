// End date of each stay: 1 month to start, plus 1 month for every month of rent covered by
// the advance, the deposit, or rent paid after the first month. Nobody is checked out automatically.
(function(){
function stay(t){
  var rent=bill(t,CUR).rent;if(!rent||t.out)return null;
  var L=S.ledger.filter(function(x){return x.tid==t.id}),cash={},paid=0;
  L.forEach(function(x){if(x.t=='rent')cash[x.m]=(cash[x.m]||0)+x.a});
  // a payment covers utilities and other charges first; only the rest counts as rent
  Object.keys(cash).forEach(function(m){var b=bill(t,m);paid+=Math.max(0,Math.min(b.rent,cash[m]-(b.total-b.rent)))});
  var months=1+Math.floor((sm(L,'advance')+sm(L,'deposit')+Math.max(0,paid-rent))/rent+.001);
  var p=t.in.split('-').map(Number),end=new Date(p[0],p[1]-1+months,1),last=new Date(end.getFullYear(),end.getMonth()+1,0).getDate();
  end.setDate(Math.min(p[2],last));   // Jan 31 + 1 month = end of February
  var left=Math.round((end-new Date(today()+'T00:00'))/864e5);
  return {months:months,end:end,left:left,
    text:end.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}),
    note:left<0?'Ended '+(-left)+' day(s) ago':left==0?'Ends today':left+' day(s) left',
    color:left<0?'#c0392b':left<=7?'#b7791f':'inherit'};
}
var mine=V.mine,tenants=V.tenants;
V.mine=function(){
  var t=U.tid?ten(U.tid):null,s=t&&stay(t);
  return (s?'<div class="card"><h3>Your stay is covered until '+s.text+'</h3><p style="margin:0;color:'+s.color+'"><b>'+s.note+'</b>. To extend, pay another month of rent.</p></div>':'')+mine();
};
V.tenants=function(){
  var rows=S.tenants.map(function(t){return {t:t,s:stay(t)}}).filter(function(x){return x.s}).sort(function(a,b){return a.s.left-b.s.left});
  return (rows.length?'<div class="card"><h3>Stay end dates</h3><div class="tw"><table><tr><th>Tenant<th>Room<th>Months covered<th>Ends<th>Status</tr>'+rows.map(function(x){
    return '<tr><td>'+E(x.t.n)+'<td>'+E(String(room(x.t.room).no))+'<td>'+x.s.months+'<td>'+x.s.text+'<td style="color:'+x.s.color+'"><b>'+x.s.note+'</b>'}).join('')+'</table></div></div>':'')+tenants();
};
})();
