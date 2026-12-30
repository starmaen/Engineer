MENU.sync='🔄 المزامنة';
const enc64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
async function key(code){const b=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.replace(/[\s-]/g,'').toUpperCase()),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:new TextEncoder().encode('engineer-sync'),iterations:200000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(o,k){const iv=crypto.getRandomValues(new Uint8Array(12));return enc64(iv)+'.'+enc64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)))))}
async function unseal(t,k){const[iv,d]=t.split('.');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv)},k,bytes(d))))}
const pairCode=()=>localStorage.pair||=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
const shared=s=>{const{user,conflicts,...r}=s;return r};
// جهة الحاسوب
async function serve(body){const k=await key(pairCode()),req=await unseal(body,k);if(!S)throw 0;if(!await check())return seal({error:'ترخيص الحاسوب غير فعال'},k);
 S.syncId||=uid();const base=req.base?.syncId===S.syncId?req.base:{},r=Core.merge(base,S,req.state,DEF);S=r.state;await save();localStorage.synced=new Date().toLocaleString('en-GB');return seal({state:shared(S),conflicts:r.conflicts},k)}
if(window.desktop?.onSync)desktop.onSync(serve);
// جهة الهاتف
async function syncNow(){const ip=$('#ip').value.trim(),code=$('#pc').value.trim(),btn=$('#sb');if(!ip||!code)return alert('أدخل عنوان الحاسوب ورمز الربط');if(!await check())return alert('الترخيص غير فعال');
 localStorage.ip=ip;localStorage.pcCode=code;btn.disabled=true;btn.textContent='جارٍ المزامنة...';
 try{const k=await key(code),sent=JSON.stringify(S),base=await tx('readonly',s=>s.get('base')),res=await window.Capacitor.Plugins.CapacitorHttp.post({url:`http://${ip}:47321/sync`,headers:{'Content-Type':'text/plain'},data:await seal({base,state:shared(S)},k),responseType:'text',connectTimeout:10000,readTimeout:90000});
  if(res.status!==200)throw 0;const r=await unseal(res.data,k);if(r.error)return alert(r.error);if(JSON.stringify(S)!==sent)return alert('تغيرت البيانات أثناء المزامنة، أعد المحاولة');
  S={...migrate(r.state),user:S.user,conflicts:[...(S.conflicts||[]),...r.conflicts]};await save();await tx('readwrite',s=>s.put(shared(S),'base'));localStorage.synced=new Date().toLocaleString('en-GB');PAGES=[{}];AT=0;alert('تمت المزامنة'+(r.conflicts.length?` مع ${r.conflicts.length} قيد متعارض، راجعه`:''))}
 catch(e){alert('تعذرت المزامنة: تأكد من تشغيل برنامج الحاسوب، ومن الشبكة نفسها، ومن العنوان ورمز الربط')}finally{syncScreen()}}
const what=c=>c.kind==='docs'?`${title(c.data)} - ${c.data.date}`+(c.data.lines?': '+c.data.lines.map(l=>name('items',l.item)+' × '+l.qty).join('، '):': '+c.data.paid):c.data.name;
async function dropConflict(i){if(!confirm('حذف هذا القيد المتعارض؟'))return;S.conflicts.splice(i,1);await save();syncScreen()}
const exe='https://github.com/starmaen/Engineer/releases/latest/download/Engineer-Setup.exe';
function syncScreen(){const last=localStorage.synced||'لم تتم بعد';
 m.innerHTML=(window.desktop?`<div class="c"><b>هذا الحاسوب هو الأساس</b><br>أبقِ البرنامج مفتوحاً، وأدخل في الهاتف:<br>العنوان: <b>${esc(desktop.ips().join(' أو ')||'لا توجد شبكة')}</b><br>رمز الربط: <b>${pairCode()}</b><br>آخر مزامنة: ${last}<br><button onclick="localStorage.removeItem('pair');syncScreen()">تغيير الرمز</button> <button onclick="syncScreen()">تحديث</button></div>`
 :`<div class="c"><b>المزامنة مع الحاسوب</b><input id="ip" placeholder="عنوان الحاسوب 192.168.1.5" value="${esc(localStorage.ip||'')}" style="direction:ltr"><input id="pc" placeholder="رمز الربط" value="${esc(localStorage.pcCode||'')}" style="direction:ltr"><button id="sb" onclick="syncNow()">مزامنة الآن</button><br>آخر مزامنة: ${last}</div><div class="c">برنامج الحاسوب (ويندوز):${outBox(exe)}</div>`)
 +(S.conflicts||[]).map((c,i)=>`<div class="c">متعارض ولم يُرحّل: ${esc(what(c))} <button onclick="dropConflict(${i})">حذف</button></div>`).join('')}
const go9=go;go=t=>{if(t!=='sync')return go9(t);go9('set');syncScreen();set_('المزامنة',syncScreen)};
const restore0=restore;restore=async el=>{const before=S;await restore0(el);if(S===before)return;delete S.syncId;await save();await tx('readwrite',s=>s.delete('base'))};
