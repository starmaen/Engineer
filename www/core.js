(function(g){
const r=n=>Math.round((n+Number.EPSILON)*100)/100, sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
function compute(S){
 const sold={},lots=[],bal={},docs=[],errors=[];
 for(const d of S.docs.filter(x=>!x.void).sort((a,b)=>a.date.localeCompare(b.date)||a.no-b.no)){
  const goods=r(sum(d.lines||[],l=>l.qty*l.price)), exp=r(sum(d.expenses||[],e=>e.amount));
  const o={...d,goods,exp,total:d.type==='pay'?+d.paid:goods,cost:0,profit:0};
  if(d.type==='buy'){
   o.cost=r(goods+exp);
   for(const l of d.lines){const share=goods?(l.qty*l.price)/goods:0;
    lots.push({item:l.item,wh:d.wh,party:d.party,left:+l.qty,price:+l.price,cost:+l.price+exp*share/l.qty});}
   if(!d.opening)bal[d.party]=r((bal[d.party]||0)-goods+(+d.paid||0));
  } else if(d.type==='sell'||d.type==='loss'){
   o.lc=[];for(const l of d.lines){let need=+l.qty;const before=o.cost;
    for(const t of lots){if(need<=0)break;if(t.item!==l.item||t.wh!==d.wh||t.left<=0)continue;
     const q=Math.min(t.left,need);t.left=r(t.left-q);need=r(need-q);o.cost+=q*t.cost;}
    o.lc.push(o.cost-before);if(d.type==='sell'){const h=sold[d.party+'|'+l.item]??={qty:0,cost:0};h.qty=r(h.qty+ +l.qty-need);h.cost+=o.cost-before;h.from=[...lots].reverse().find(t=>t.item===l.item&&t.left>=0)?.party;}if(need>0)errors.push({id:d.id,item:l.item,short:need});}
   o.cost=r(o.cost);
   if(d.type==='sell'){o.profit=r(goods-exp-o.cost);bal[d.party]=r((bal[d.party]||0)+goods-(+d.paid||0));}
   else{o.total=o.cost;o.profit=-o.cost;}
  } else if(d.type==='bret'){
   for(const l of d.lines){let need=+l.qty;for(const t of lots){if(need<=0)break;if(t.item!==l.item||t.wh!==d.wh||t.party!==d.party||t.left<=0)continue;const q=Math.min(t.left,need);t.left=r(t.left-q);need=r(need-q);o.cost+=q*t.cost;}if(need>0)errors.push({id:d.id});}
   o.cost=r(o.cost);o.profit=r(goods-o.cost);bal[d.party]=r((bal[d.party]||0)+goods-(+d.paid||0));
  } else if(d.type==='sret'){o.lc=[];
   for(const l of d.lines){const h=sold[d.party+'|'+l.item];if(!h||h.qty<l.qty){errors.push({id:d.id});o.lc.push(0);continue;}const u=h.cost/h.qty;h.qty=r(h.qty-l.qty);h.cost-=u*l.qty;o.cost+=u*l.qty;o.lc.push(u*l.qty);lots.push({item:l.item,wh:d.wh,party:h.from,left:+l.qty,price:u,cost:u});}
   o.cost=r(o.cost);o.profit=r(o.cost-goods);bal[d.party]=r((bal[d.party]||0)-goods+(+d.paid||0));
  } else if(d.type==='pay'){bal[d.party]=r((bal[d.party]||0)+(d.dir==='in'?-1:1)*d.paid);}
  docs.push(o);
 }
 for(const p of S.parties)bal[p.id]=r((bal[p.id]||0)+(+p.opening||0));
 return {lots,bal,docs,errors};
}
// قيود اليومية المزدوجة: [تاريخ، رقم، مدين، دائن، مبلغ]
function journal(S){const J=[],add=(d,a,b,v)=>{v=r(+v||0);if(v)J.push(v>0?[d.date,d.no,a,b,v]:[d.date,d.no,b,a,-v])},o={date:'',no:0};
 add(o,'الصندوق','رأس المال',S.openCash);for(const p of S.parties)add(o,'ع:'+p.id,'رأس المال',p.opening);
 for(const d of compute(S).docs){const P='ع:'+d.party;
  if(d.type==='buy'){if(d.opening)add(d,'المخزون','رأس المال',d.cost);else{add(d,'المخزون',P,d.goods);add(d,'المخزون',d.expFrom||'الصندوق',d.exp);add(d,P,'الصندوق',d.paid)}}
  if(d.type==='sell'){add(d,P,'المبيعات',d.goods);add(d,'تكلفة المبيعات','المخزون',d.cost);add(d,'مصاريف البيع','الصندوق',d.exp);add(d,'الصندوق',P,d.paid)}
  if(d.type==='loss')add(d,'خسائر الإتلاف','المخزون',d.cost);
  if(d.type==='bret'){add(d,P,'المخزون',d.goods);add(d,'فروقات المرتجعات','المخزون',d.cost-d.goods);add(d,'الصندوق',P,d.paid)}
  if(d.type==='sret'){add(d,'مرتجع المبيعات',P,d.goods);add(d,'المخزون','تكلفة المبيعات',d.cost);add(d,P,'الصندوق',d.paid)}
  if(d.type==='pay'){const C=!d.method||d.method==='نقدي'?'الصندوق':d.method,A=d.party?P:'حساب: '+d.person;d.dir==='in'?add(d,C,A,d.paid):add(d,A,C,d.paid)}}
 return J}
const account=(J,a)=>r(J.reduce((s,x)=>s+(x[2]===a?x[4]:0)-(x[3]===a?x[4]:0),0));
// إقفال السنة: تدوير الأرصدة والمخزون وأرشفة القيود القديمة
function closeYear(S,date){if(S.docs.some(d=>d.date>date))throw Error('توجد قيود بعد تاريخ الإقفال');
 const c=compute(S),next=new Date(Date.parse(date)+864e5).toISOString().slice(0,10);let no=S.seq;
 const docs=c.lots.filter(l=>l.left>0).map(l=>({id:'o'+(++no),no,type:'buy',opening:true,date:next,wh:l.wh,party:l.party,paid:0,lines:[{item:l.item,qty:l.left,price:l.price}],expenses:[{name:'تكاليف مدورة',amount:(l.cost-l.price)*l.left}],files:[]}));
 return {...S,seq:no,openCash:account(journal(S),'الصندوق'),parties:S.parties.map(p=>({...p,opening:c.bal[p.id]})),docs,archive:[...(S.archive||[]),{date,docs:S.docs,openCash:S.openCash,parties:S.parties}]}}
g.Core={compute,journal,account,closeYear,r};
})(typeof window!=='undefined'?window:globalThis);
