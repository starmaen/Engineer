(function(g){
const r=n=>Math.round((n+Number.EPSILON)*100)/100, sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
function compute(S){
 const lots=[],bal={},docs=[],errors=[];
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
    o.lc.push(o.cost-before);if(need>0)errors.push({id:d.id,item:l.item,short:need});}
   o.cost=r(o.cost);
   if(d.type==='sell'){o.profit=r(goods-exp-o.cost);bal[d.party]=r((bal[d.party]||0)+goods-(+d.paid||0));}
   else{o.total=o.cost;o.profit=-o.cost;}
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
  if(d.type==='buy'){if(d.opening)add(d,'المخزون','رأس المال',d.cost);else{add(d,'المخزون',P,d.goods);add(d,'المخزون','الصندوق',d.exp);add(d,P,'الصندوق',d.paid)}}
  if(d.type==='sell'){add(d,P,'المبيعات',d.goods);add(d,'تكلفة المبيعات','المخزون',d.cost);add(d,'مصاريف البيع','الصندوق',d.exp);add(d,'الصندوق',P,d.paid)}
  if(d.type==='loss')add(d,'خسائر الإتلاف','المخزون',d.cost);
  if(d.type==='pay')d.dir==='in'?add(d,'الصندوق',P,d.paid):add(d,P,'الصندوق',d.paid)}
 return J}
const account=(J,a)=>r(J.reduce((s,x)=>s+(x[2]===a?x[4]:0)-(x[3]===a?x[4]:0),0));
// إقفال السنة: تدوير الأرصدة والمخزون وأرشفة القيود القديمة
function closeYear(S,date){if(S.docs.some(d=>d.date>date))throw Error('توجد قيود بعد تاريخ الإقفال');
 const c=compute(S),next=new Date(Date.parse(date)+864e5).toISOString().slice(0,10);let no=S.seq;
 const docs=c.lots.filter(l=>l.left>0).map(l=>({id:'o'+(++no),no,type:'buy',opening:true,date:next,wh:l.wh,party:l.party,paid:0,lines:[{item:l.item,qty:l.left,price:l.price}],expenses:[{name:'تكاليف مدورة',amount:(l.cost-l.price)*l.left}],files:[]}));
 return {...S,seq:no,openCash:account(journal(S),'الصندوق'),parties:S.parties.map(p=>({...p,opening:c.bal[p.id]})),docs,archive:[...(S.archive||[]),{date,docs:S.docs,openCash:S.openCash,parties:S.parties}]}}
g.Core={compute,journal,account,closeYear,r};
})(typeof window!=='undefined'?window:globalThis);
