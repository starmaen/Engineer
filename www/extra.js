Object.assign(TABS,{open:'أول المدة',acc:'المحاسبة'});DEF.openCash=0;DEF.archive=[];
const hash=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).join('.');
function login(){document.body.classList.add('in');const u=S.user;
 m.innerHTML=`<img class="big" src="logo.png"><div class="c"><input id="un" placeholder="الاسم"><input id="pw" type="password" placeholder="الرقم السري">${u?'':'<input id="p2" type="password" placeholder="تأكيد الرقم السري">'}<button style="width:100%" onclick="enter()">${u?'الدخول':'التسجيل والدخول'}</button><button style="width:100%;margin-top:6px" onclick="alert('الترخيص سيُفعّل في مرحلة لاحقة')">الترخيص</button></div>`}
async function enter(){const n=$('#un').value.trim(),p=$('#pw').value;
 if(!S.user){if(!n||p.length<4||p!==$('#p2').value)return alert('أدخل الاسم ورقماً سرياً من 4 خانات على الأقل ومتطابقاً');const salt=uid();S.user={name:n,salt,hash:await hash(salt+p)};await save()}
 else if(n!==S.user.name||await hash(S.user.salt+p)!==S.user.hash)return alert('الاسم أو الرقم السري غير صحيح');
 document.body.classList.remove('in');go('buy')}
const baseGo=go,baseForm=form,baseRep=rep;
go=t=>{if(t==='open'){baseGo('buy');D.opening=true;return form()}if(t==='acc'){baseGo('buy');return acc()}baseGo(t)};
form=()=>{baseForm();if(D.opening){m.querySelector('b').textContent='بضاعة أول المدة';const s=m.querySelectorAll('select')[1];s.outerHTML=''}
 if(D.method==='تقسيط'&&['buy','sell'].includes(D.type)&&!D.opening)m.lastElementChild.insertAdjacentHTML('beforebegin',`<div class="c">الأقساط<div class="g"><input id="id" type="date"><input id="iv" type="number" placeholder="القيمة"><button onclick="addInst()">+</button></div>${(D.inst||[]).map(x=>`<div>${x.date}: ${x.amount}</div>`).join('')}</div>`);
 const sel=[...m.querySelectorAll('select')].find(s=>s.value===D.method);if(sel)sel.onchange=()=>{D.method=sel.value;form()}};
function addInst(){const date=$('#id').value,amount=+$('#iv').value;if(date&&amount>0){(D.inst??=[]).push({date,amount});form()}}
post=async()=>{if(!D.lines.length||(D.type!=='loss'&&!D.opening&&!D.party))return alert('اختر العميل وأضف المواد');
 const edit=!!D.id,d={...D,id:D.id||uid(),no:D.no||S.seq+1},docs=edit?S.docs.map(x=>x.id===d.id?d:x):[...S.docs,d];
 if(Core.compute({...S,docs}).errors.length)return alert('الكمية غير متوفرة أو أن التعديل يؤثر على مبيعات لاحقة');
 S.docs=docs;if(!edit)S.seq++;await save();alert('تم الترحيل');go('rep')};
function edit(id){D=structuredClone(S.docs.find(x=>x.id===id));form()}
async function cancel(id){const docs=S.docs.map(x=>x.id===id?{...x,void:true}:x);if(Core.compute({...S,docs}).errors.length)return alert('لا يمكن الإلغاء: بضاعتها مباعة');if(!confirm('إلغاء القيد؟'))return;S.docs=docs;await save();rep()}
rep=(f,t)=>{baseRep(f,t);const c=Core.compute(S),R={};
 for(const d of c.docs.filter(x=>(!f||x.date>=f)&&(!t||x.date<=t)))(d.lines||[]).forEach((l,i)=>{const x=R[l.item]??={buy:0,sell:0,loss:0,profit:0};x[d.type]+=+l.qty;if(d.type==='sell'){const v=l.qty*l.price;x.profit+=v-d.lc[i]-(d.goods?d.exp*v/d.goods:0)}if(d.type==='loss')x.profit-=d.lc[i]});
 m.insertAdjacentHTML('beforeend','<b>حسب المادة</b>'+table(['المادة','وارد','مباع','تالف','الربح'],Object.entries(R).map(([k,x])=>[esc(name('items',k)),x.buy,x.sell,x.loss,Core.r(x.profit)]))
 +'<b>الفواتير</b>'+table(['رقم','النوع','إجراء'],c.docs.map(d=>[d.no,d.opening?'أول المدة':TABS[d.type],(d.type!=='pay'?`<button onclick="edit('${d.id}')">تعديل</button> <button onclick="share('${d.id}')">طباعة</button> `:'')+`<button onclick="cancel('${d.id}')">إلغاء</button>`]))
 +'<b>الأقساط المستحقة</b>'+table(['التاريخ','العميل','القيمة',''],c.docs.filter(d=>d.method==='تقسيط').flatMap(d=>(d.inst||[]).map((x,i)=>[x.date,esc(name('parties',d.party)),x.amount,x.done?'مسدد':`<button onclick="payInst('${d.id}',${i})">تسديد</button>`]))))};
async function payInst(id,i){const d=S.docs.find(x=>x.id===id),x=d.inst[i];if(!confirm('تسديد '+x.amount+'؟'))return;x.done=true;S.docs.push({id:uid(),no:++S.seq,type:'pay',date:today(),party:d.party,paid:x.amount,dir:d.type==='sell'?'in':'out',ref:'قسط فاتورة '+d.no});await save();rep()}
async function share(id){const d=Core.compute(S).docs.find(x=>x.id===id),html=`<html dir="rtl"><meta charset="utf-8"><style>td,th{border:1px solid #000;padding:6px}table{width:100%;border-collapse:collapse}</style><h2>${esc(S.company)}</h2><h3>فاتورة ${TABS[d.type]} رقم ${d.no} - ${d.date}</h3><p>${esc(name('parties',d.party))}</p><table><tr><th>المادة<th>الكمية<th>السعر<th>الإجمالي</tr>${d.lines.map(l=>`<tr><td>${esc(name('items',l.item))}<td>${l.qty}<td>${l.price}<td>${Core.r(l.qty*l.price)}</tr>`).join('')}</table><h3>الإجمالي: ${d.total}</h3>`;
 const{Filesystem:F,Share}=window.Capacitor.Plugins,r=await F.writeFile({path:`invoice-${d.no}.html`,data:html,directory:'CACHE',encoding:'utf8'});await Share.share({files:[r.uri]})}
function acc(){const J=Core.journal(S),nm=a=>a.startsWith('ع:')?esc(name('parties',a.slice(2))):a;
 m.innerHTML=`<div class="c">رصيد الصندوق: <b>${Core.account(J,'الصندوق')}</b><input type="number" value="${S.openCash}" onchange="S.openCash=+this.value;save().then(acc)"><small>صندوق أول المدة</small></div><b>ميزان المراجعة</b>`
 +table(['الحساب','الرصيد (+ مدين / - دائن)'],[...new Set(J.flatMap(x=>[x[2],x[3]]))].map(a=>[nm(a),Core.account(J,a)]))+'<b>دفتر اليومية</b>'+table(['التاريخ','رقم','مدين','دائن','المبلغ'],J.map(x=>[x[0],x[1],nm(x[2]),nm(x[3]),x[4]]))
 +`<div class="c">إقفال السنة المالية<input type="date" id="cd"><button onclick="closing()">إقفال وتدوير</button></div>`}
async function closing(){const date=$('#cd').value;if(!date||!confirm('خذ نسخة احتياطية أولاً. متابعة الإقفال؟'))return;try{S=Core.closeYear(S,date);await save();acc()}catch(e){alert(e.message)}}
