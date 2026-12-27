(function(g){
const r=n=>Math.round((n+Number.EPSILON)*100)/100, sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
function compute(S){
 const lots=[],bal={},docs=[],errors=[];
 for(const d of [...S.docs].sort((a,b)=>a.date.localeCompare(b.date)||a.no-b.no)){
  const goods=r(sum(d.lines||[],l=>l.qty*l.price)), exp=r(sum(d.expenses||[],e=>e.amount));
  const o={...d,goods,exp,total:d.type==='pay'?+d.paid:goods,cost:0,profit:0};
  if(d.type==='buy'){
   o.cost=r(goods+exp);
   for(const l of d.lines){const share=goods?(l.qty*l.price)/goods:0;
    lots.push({item:l.item,wh:d.wh,party:d.party,left:+l.qty,price:+l.price,cost:+l.price+exp*share/l.qty});}
   bal[d.party]=r((bal[d.party]||0)-goods+(+d.paid||0));
  } else if(d.type==='sell'||d.type==='loss'){
   for(const l of d.lines){let need=+l.qty;
    for(const t of lots){if(need<=0)break;if(t.item!==l.item||t.wh!==d.wh||t.left<=0)continue;
     const q=Math.min(t.left,need);t.left=r(t.left-q);need=r(need-q);o.cost+=q*t.cost;}
    if(need>0)errors.push({id:d.id,item:l.item,short:need});}
   o.cost=r(o.cost);
   if(d.type==='sell'){o.profit=r(goods-exp-o.cost);bal[d.party]=r((bal[d.party]||0)+goods-(+d.paid||0));}
   else{o.total=o.cost;o.profit=-o.cost;}
  } else if(d.type==='pay'){bal[d.party]=r((bal[d.party]||0)+(d.dir==='in'?-1:1)*d.paid);}
  docs.push(o);
 }
 for(const p of S.parties)bal[p.id]=r((bal[p.id]||0)+(+p.opening||0));
 return {lots,bal,docs,errors};
}
g.Core={compute,r};
})(typeof window!=='undefined'?window:globalThis);
