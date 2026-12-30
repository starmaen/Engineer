// صفحات متعددة مفتوحة معاً، ولكل صفحة مسودتها
let PAGES=[{}],AT=0;
const dirty=p=>p.d&&(p.d.lines?.length||p.d.paid);
const label=p=>p.d?(p.d.type==='pay'?'سند '+(p.d.dir==='in'?'قبض':'صرف'):'فاتورة '+TABS[p.d.type])+(p.d.party?' - '+name('parties',p.d.party):''):p.label||'صفحة';
function bar(){$('#tabs').innerHTML=PAGES.map((p,i)=>`<span class="${i===AT?'on':''}"><button onclick="openPage(${i})">${esc(label(p))}</button>${PAGES.length>1?`<button onclick="closePage(${i})">×</button>`:''}</span>`).join('')+'<button onclick="newPage()">＋</button>'}
const set_=(label,show,d=null)=>{Object.assign(PAGES[AT],{label,show,d});bar()};
function openPage(i){AT=i;PAGES[i].show?.();bar()}
function newPage(){PAGES.push({});AT=PAGES.length-1;go('buy')}
function closePage(i){if(dirty(PAGES[i])&&!confirm('في الصفحة بيانات غير مرحّلة، إغلاقها؟'))return;PAGES.splice(i,1);if(i<AT||AT>=PAGES.length)AT--;openPage(AT)}
function nav(k){if(dirty(PAGES[AT])){PAGES.push({});AT=PAGES.length-1}go(k)}
const draft=d=>set_('',()=>{D=d;d.type==='pay'?voucher():form();bar()},d);
const go0=go,edit0=edit,list0=list,details0=details;
go=t=>{if(t==='rep')F={...F};go0(t);for(const b of $('#nav').querySelectorAll('button'))b.setAttribute('onclick',b.getAttribute('onclick').replace('go(','nav('));
 if(['buy','sell','loss','sret','bret','open','in','out'].includes(t))return draft(D);
 const f=F;set_(MENU[t],t==='rep'?()=>{F=f;rep()}:()=>{const keep=PAGES[AT];go(t);PAGES[AT]=keep;bar()})};
edit=id=>{edit0(id);draft(D)};
list=types=>{list0(types);set_('قائمة',()=>list(types))};
details=id=>{details0(id);const d=S.docs.find(x=>x.id===id);set_(title(d)+' '+serial(d),()=>details(id))};
const login0=login;login=()=>{PAGES=[{}];AT=0;return login0()};
