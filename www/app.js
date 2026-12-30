const DEF={v:1,company:'المهندس',seq:0,warehouses:['المستودع الرئيسي'],units:['كيس','طن','كغ','قطعة','متر','متر مربع','متر مكعب','صندوق','رصة'],buyExp:['أجور نقل','أجرة سائق','صيانة آليات','وقود','أجور عمال','عتالة','متفرقات'],sellExp:['وقود','أجور عمال','طعام','صيانة','أجرة سائق'],items:[],parties:[],docs:[]};
let S,db,D;const $=s=>document.querySelector(s),m=$('#m');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date().toLocaleDateString('en-CA');
const opts=(a,sel)=>a.map(x=>{const[v,t]=Array.isArray(x)?x:[x,x];return`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`}).join('');
const name=(a,id)=>(S[a].find(x=>x.id===id)||{}).name||'-';
const table=(h,rows)=>`<div class="c" style="overflow:auto"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
const tx=(mode,f)=>new Promise((ok,no)=>{const t=db.transaction('kv',mode),q=f(t.objectStore('kv'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)});
let save=()=>tx('readwrite',s=>s.put(S,'state'));
// الترقيات المستقبلية تضاف هنا دون حذف البيانات
const migrate=s=>({...structuredClone(DEF),...s});
const TABS={buy:'شراء',sell:'بيع',loss:'إتلاف',pay:'سند',stock:'المستودع',rep:'التقارير',party:'العملاء',item:'المواد',set:'الإعدادات'};
function go(t){$('#co').textContent=S.company+' · Engineer';$('#nav').innerHTML=Object.entries(TABS).map(([k,v])=>`<button onclick="go('${k}')">${v}</button>`).join('');
 if(['buy','sell','loss'].includes(t)){D={type:t,date:today(),wh:S.warehouses[0],lines:[],expenses:[],files:[],method:'نقدي'};return form()}({pay,stock,rep,party,item,set}[t])()}
function form(){const t=D.type,c=Core.compute(S),kind=t==='buy'?'مورد':'زبون';
 const total=D.lines.reduce((s,l)=>s+l.qty*l.price,0),ex=D.expenses.reduce((s,e)=>s+ +e.amount,0);
 m.innerHTML=`<div class="c"><b>فاتورة ${TABS[t]}</b><input type="date" value="${D.date}" onchange="D.date=this.value"><select onchange="D.wh=this.value;form()">${opts(S.warehouses,D.wh)}</select>
 ${t!=='loss'?`<select onchange="D.party=this.value">${opts([['',`اختر ال${kind}`],...S.parties.filter(p=>p.role===kind).map(p=>[p.id,p.name+' - '+p.kind])],D.party)}</select>`:''}</div>
 <div class="c"><select id="it" onchange="info()">${opts([['','اختر المادة'],...S.items.map(i=>[i.id,i.name+' ('+i.unit+')'])])}</select><small id="inf"></small><div class="g"><input id="q" type="number" placeholder="الكمية"><input id="p" type="number" placeholder="السعر الإفرادي" ${t==='loss'?'hidden':''}></div><button onclick="addLine()">+ إضافة مادة</button></div>
 ${table(['#','المادة','الكمية','السعر','الإجمالي',''],D.lines.map((l,i)=>[i+1,esc(name('items',l.item)),l.qty,l.price,Core.r(l.qty*l.price),`<button onclick="D.lines.splice(${i},1);form()">×</button>`]))}
 ${t!=='loss'?`<div class="c">مصاريف<div class="g"><select id="en">${opts(t==='buy'?S.buyExp:S.sellExp)}</select><input id="ea" type="number" placeholder="القيمة"><button onclick="addExp()">+</button></div>${D.expenses.map(e=>`<div>${esc(e.name)}: ${e.amount}</div>`).join('')}</div>
 <div class="c"><select onchange="D.method=this.value">${opts(['نقدي','تقسيط','دين'],D.method)}</select><input type="number" placeholder="المبلغ المدفوع" value="${D.paid??''}" onchange="D.paid=+this.value"><input placeholder="نوع ورقم الوثيقة وتاريخها / مواعيد الأقساط" value="${esc(D.ref)}" onchange="D.ref=this.value"></div>`:`<input placeholder="سبب الإتلاف واللجنة" onchange="D.ref=this.value">`}
 <div class="c">مرفقات (${D.files.length})<input type="file" accept="image/*,application/pdf" onchange="attach(this)"></div>
 <div class="c">البضاعة: <b>${Core.r(total)}</b> | المصاريف: ${Core.r(ex)} | ${t==='buy'?'التكلفة النهائية: <b>'+Core.r(total+ex):'الصافي: <b>'+Core.r(total-ex)}</b></div><button onclick="post()">ترحيل الفاتورة</button>`}
function info(){const id=$('#it').value,i=S.items.find(x=>x.id===id);if(!i)return;const l=Core.compute(S).lots.filter(x=>x.item===id&&x.wh===D.wh),a=l.filter(x=>x.left>0),last=l[l.length-1];
 $('#inf').textContent=`المتوفر: ${Core.r(a.reduce((s,x)=>s+x.left,0))} | آخر شراء: ${last?.price??'-'} | مع التكلفة: ${last?Core.r(last.cost):'-'} | سعر البيع: ${i.sale||'-'}`;if(D.type==='sell')$('#p').value=i.sale||''}
function addLine(){const item=$('#it').value,qty=+$('#q').value,price=+$('#p').value;if(!item||!(qty>0)||price<0)return alert('أكمل المادة والكمية');D.lines.push({item,qty,price});form()}
function addExp(){const a=+$('#ea').value;if(a>0){D.expenses.push({name:$('#en').value,amount:a});form()}}
function attach(el){const f=el.files[0];if(!f)return;const r=new FileReader;r.onload=()=>{D.files.push({name:f.name,data:r.result});form()};r.readAsDataURL(f)}
async function post(){if(!D.lines.length||(D.type!=='loss'&&!D.party))return alert('اختر العميل وأضف المواد');D.id=uid();D.no=S.seq+1;
 if(Core.compute({...S,docs:[...S.docs,D]}).errors.length)return alert('الكمية غير متوفرة في هذا المستودع بهذا التاريخ أو لاحقاً');
 S.docs.push(D);S.seq++;try{await save()}catch(e){S.docs.pop();S.seq--;return alert('فشل الحفظ')}alert('تم الترحيل');go('rep')}
function pay(){m.innerHTML=`<div class="c"><select id="pp">${opts(S.parties.map(p=>[p.id,p.name]))}</select><select id="dr">${opts([['in','قبض من زبون'],['out','دفع لمورد']])}</select><input id="am" type="number" placeholder="المبلغ"><input id="rf" placeholder="رقم الوثيقة ونوعها"><button onclick="addPay()">ترحيل السند</button></div>`}
async function addPay(){const party=$('#pp').value,paid=+$('#am').value;if(!party||!(paid>0))return;S.docs.push({id:uid(),no:++S.seq,type:'pay',date:today(),party,paid,dir:$('#dr').value,ref:$('#rf').value});await save();go('rep')}
function stock(){const g={};for(const l of Core.compute(S).lots){if(l.left<=0)continue;const k=[l.wh,l.item,l.party].join('|');g[k]??={...l,left:0,v:0,c:0};g[k].left+=l.left;g[k].v+=l.left*l.price;g[k].c+=l.left*l.cost}
 m.innerHTML=table(['المستودع','المادة','المورد','الباقي','قيمة الشراء','مع التكاليف'],Object.values(g).map(x=>[esc(x.wh),esc(name('items',x.item)),esc(name('parties',x.party)),Core.r(x.left),Core.r(x.v),Core.r(x.c)]))}
function rep(from='',to=''){const c=Core.compute(S),d=c.docs.filter(x=>(!from||x.date>=from)&&(!to||x.date<=to));
 m.innerHTML=`<div class="g"><input type="date" id="f" value="${from}"><input type="date" id="t" value="${to}"><button onclick="rep($('#f').value,$('#t').value)">عرض</button></div><div class="c">صافي الربح: <b>${Core.r(d.reduce((s,x)=>s+x.profit,0))}</b></div>`
 +table(['رقم','النوع','التاريخ','العميل','القيمة','الربح','مرفقات'],d.map(x=>[x.no,TABS[x.type],x.date,esc(name('parties',x.party)),x.total,x.type==='buy'||x.type==='pay'?'-':x.profit,(x.files||[]).map((f,i)=>`<button onclick="show('${x.id}',${i})">${i+1}</button>`).join('')]))
 +table(['العميل','الرصيد (+ لنا / - علينا)'],S.parties.map(p=>[esc(p.name),c.bal[p.id]]))+'<div id="view"></div>'}
function show(id,i){const f=S.docs.find(x=>x.id===id).files[i];$('#view').innerHTML=f.data.startsWith('data:image')?`<img style="width:100%" src="${esc(f.data)}">`:esc(f.name)}
function party(){m.innerHTML=`<div class="c"><select id="ro">${opts(['مورد','زبون'])}</select><select id="ki">${opts(['شركة','فرد'])}</select><input id="nm" placeholder="الاسم"><input id="cn" placeholder="اسم الشركة"><input id="ad" placeholder="العنوان المفصل"><input id="ph" placeholder="أرقام الهواتف"><input id="op" type="number" placeholder="رصيد أول المدة (+ لنا / - علينا)"><button onclick="addParty()">حفظ البطاقة</button></div>`+table(['الاسم','النوع','الشركة','العنوان','الهاتف'],S.parties.map(p=>[p.name,p.role+' / '+p.kind,p.company,p.address,p.phone].map(esc)))}
async function addParty(){const v=i=>$('#'+i).value.trim();if(!v('nm'))return;S.parties.push({id:uid(),role:v('ro'),kind:v('ki'),name:v('nm'),company:v('cn'),address:v('ad'),phone:v('ph'),opening:+v('op')});await save();party()}
function item(){m.innerHTML=`<div class="c"><input id="nm" placeholder="اسم المادة"><input id="cat" placeholder="الصنف"><select id="un">${opts(S.units)}</select><input id="sl" type="number" placeholder="سعر البيع"><button onclick="addItem()">حفظ المادة</button></div>`+table(['المادة','الصنف','الوحدة','سعر البيع'],S.items.map(i=>[esc(i.name),esc(i.cat),esc(i.unit),i.sale]))}
async function addItem(){const n=$('#nm').value.trim();if(!n)return;S.items.push({id:uid(),name:n,cat:$('#cat').value,unit:$('#un').value,sale:+$('#sl').value});await save();item()}
function set(){const L={warehouses:'مستودع',units:'وحدة قياس',buyExp:'مصروف شراء',sellExp:'مصروف بيع'};
 m.innerHTML=`<div class="c"><input value="${esc(S.company)}" onchange="S.company=this.value;save()"></div>`+Object.entries(L).map(([k,v])=>`<div class="c">${v}: ${S[k].map(esc).join('، ')}<div class="g"><input id="${k}"><button onclick="addTo('${k}')">+</button></div></div>`).join('')+`<div class="c"><button onclick="backup()">نسخة احتياطية</button> استعادة:<input type="file" onchange="restore(this)"></div><div class="c">المطور: Star Syria<br><a style="color:#e0a02a" href="mailto:starsyria2500@gmail.com">starsyria2500@gmail.com</a></div>`}
async function addTo(k){const v=$('#'+k).value.trim();if(v&&!S[k].includes(v)){S[k].push(v);await save();set()}}
async function backup(){const{Filesystem:F,Share}=window.Capacitor.Plugins;const r=await F.writeFile({path:`engineer-${today()}.json`,data:JSON.stringify(S),directory:'CACHE',encoding:'utf8'});await Share.share({files:[r.uri]})}
async function restore(el){try{const s=JSON.parse(await el.files[0].text());if(!Array.isArray(s.docs))throw 0;if(!confirm('استبدال البيانات الحالية؟'))return;S=migrate(s);await save();go('set')}catch(e){alert('ملف غير صالح')}}
const req=indexedDB.open('engineer',1);req.onupgradeneeded=()=>req.result.createObjectStore('kv');
req.onsuccess=async()=>{db=req.result;S=migrate(await tx('readonly',s=>s.get('state'))||{});if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r));login()};
