require('../www/core.js');const a=require('assert');
const S={parties:[{id:'s'},{id:'c'}],docs:[
{id:1,no:1,type:'buy',date:'2026-01-01',wh:'w',party:'s',paid:500,lines:[{item:'x',qty:10,price:100}],expenses:[{amount:100}]},
{id:2,no:2,type:'sell',date:'2026-01-02',wh:'w',party:'c',paid:0,lines:[{item:'x',qty:4,price:150}],expenses:[{amount:20}]},
{id:3,no:3,type:'loss',date:'2026-01-03',wh:'w',lines:[{item:'x',qty:1,price:0}]}]};
const c=Core.compute(S);
a.equal(c.docs[1].profit,140);a.equal(c.lots[0].left,5);a.equal(c.bal.s,-500);a.equal(c.bal.c,600);a.equal(c.docs[2].profit,-110);a.equal(c.errors.length,0);
console.log('OK');
const F={seq:3,openCash:1000,parties:S.parties,docs:S.docs},J=Core.journal(F),N=Core.closeYear(F,'2026-12-31');
a.equal(Core.account(J,'الصندوق'),380);a.equal(Core.account(J,'المخزون'),550);
a.equal(Core.account(Core.journal(N),'المخزون'),550);a.equal(N.openCash,380);a.equal(Core.compute(N).bal.c,600);console.log('OK close');
const R={parties:[{id:'s'},{id:'c'}],docs:[...S.docs,{id:4,no:4,type:'sret',date:'2026-01-04',wh:'w',party:'c',lines:[{item:'x',qty:1,price:150}]},{id:5,no:5,type:'bret',date:'2026-01-05',wh:'w',party:'s',lines:[{item:'x',qty:2,price:100}]}]},Q=Core.compute(R);
a.equal(Q.errors.length,0);a.equal(Q.bal.c,450);a.equal(Q.bal.s,-300);
const TB=Core.journal(R),names=[...new Set(TB.flatMap(x=>[x[2],x[3]]))];a.equal(Core.r(names.reduce((s,n)=>s+Core.account(TB,n),0)),0);
a.equal(Core.account(TB,'المخزون'),Core.r(Q.lots.reduce((s,l)=>s+l.left*l.cost,0)));console.log('OK returns');
const def={items:[],parties:[],cats:[],docs:[],warehouses:['w'],company:'m',openCash:0},buy={id:'b',no:1,type:'buy',date:'2026-01-01',wh:'w',party:'s',lines:[{item:'x',qty:5,price:10}]},sale=(id,q)=>({id,no:2,type:'sell',date:'2026-01-02',wh:'w',party:'c',lines:[{item:'x',qty:q,price:20}]});
const base={...def,items:[{id:'x',name:'x'},{id:'z',name:'z'}],docs:[buy],seq:1},pc={...base,docs:[buy,sale('p',4)],seq:2};
let M=Core.merge(base,pc,{...base,items:[{id:'x',name:'new'}],docs:[buy,sale('h',1),{...sale('h2',3),no:3}],seq:3},def);
a.deepEqual(M.state.docs.map(d=>d.id+d.no),['b1','p2','h3']);a.equal(M.conflicts.length,1);a.equal(M.state.items.length,1);a.equal(M.state.items[0].name,'new');
a.equal(Core.merge(base,M.state,{...base,docs:[buy,sale('h',1)]},def).state.docs.length,3);console.log('OK merge');
