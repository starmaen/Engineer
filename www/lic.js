const PLANS={T:['تجريبي 15 يوم',15],Y:['سنوي',365],P:['دائم',0]},EC={name:'ECDSA',namedCurve:'P-256'},SG={name:'ECDSA',hash:'SHA-256'};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
let DEV='',ACTIVE=null,signKey=null,taps=[];
async function deviceCode(){if(DEV)return DEV;let id;try{id=(await window.Capacitor.Plugins.Device.getId()).identifier}catch(e){id=localStorage.devid||=uid()+uid()}
 const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('engineer:'+id)));return DEV=[...h.slice(0,6)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase().match(/.{4}/g).join('-')}
async function readCode(code){try{const[p,s]=code.replace(/\s/g,'').split('.'),k=await crypto.subtle.importKey('spki',bytes(LK.pub),EC,false,['verify']);
 if(!await crypto.subtle.verify(SG,k,bytes(s),bytes(p)))return null;const[dev,plan,exp]=atob(p).split('|');return dev===await deviceCode()?{plan,exp}:null}catch(e){return null}}
async function check(){const l=localStorage.lic?await readCode(localStorage.lic):null,now=today();
 // منع إرجاع تاريخ الجهاز لتمديد المدة
 const seen=localStorage.seen||now,back=Date.parse(seen)-Date.parse(now)>1728e5;if(now>seen||!localStorage.seen)localStorage.seen=now;
 return ACTIVE=l&&(l.plan==='P'||(!back&&now<=l.exp))?l:null}
const baseSave=save;save=async()=>{if(!await check()){S=migrate(await tx('readonly',s=>s.get('state'))||{});alert('الترخيص غير فعال: يمكنك العرض والنسخ الاحتياطي فقط');throw Error('license')}return baseSave()};
async function copyText(t){try{await navigator.clipboard.writeText(t);alert('تم النسخ')}catch(e){alert('انسخ النص يدوياً بالضغط المطول')}}
async function shareText(t){try{await window.Capacitor.Plugins.Share.share({text:t})}catch(e){}}
const outBox=t=>`<textarea readonly rows="3" style="width:100%;direction:ltr">${esc(t)}</textarea><div class="g"><button onclick="copyText(this.parentElement.previousElementSibling.value)">نسخ</button><button onclick="shareText(this.parentElement.previousElementSibling.value)">مشاركة</button></div>`;
login=async()=>{document.body.classList.add('in');signKey=null;const l=await check(),u=S.user;
 m.innerHTML=`<img class="big" src="logo.png" onclick="tap()"><div class="c">${u?`<input id="un" placeholder="الاسم"><input id="pw" type="password" placeholder="الرقم السري"><button style="width:100%" onclick="enter()">الدخول</button>`:''}<button style="width:100%;margin-top:6px" onclick="register()">التسجيل / الترخيص</button></div><div class="c" style="text-align:center">${l?PLANS[l.plan][0]+(l.plan==='P'?'':' حتى '+l.exp):'غير مرخص'}</div>`};
async function register(){const d=await deviceCode();m.innerHTML=`<img class="big" src="logo.png"><div class="c">كود هاتفك، أرسله للمطور:${outBox(d)}</div><div class="c"><input id="code" placeholder="الصق كود التشغيل هنا" style="direction:ltr"><button onclick="activate()">تفعيل</button> <button onclick="login()">رجوع</button></div>`}
async function activate(){const c=$('#code').value.replace(/\s/g,''),l=await readCode(c);if(!l||(l.plan!=='P'&&today()>l.exp))return alert('الكود غير صالح لهذا الهاتف أو منتهي');
 localStorage.lic=c;await check();if(S.user)return login();
 m.innerHTML=`<img class="big" src="logo.png"><div class="c">تم التفعيل، أنشئ حسابك<input id="un" placeholder="الاسم"><input id="pw" type="password" placeholder="الرقم السري"><input id="p2" type="password" placeholder="تأكيد الرقم السري"><button onclick="enter()">حفظ ودخول</button></div>`}
function tap(){const n=Date.now();taps=[...taps.filter(t=>n-t<4000),n];if(taps.length<7)return;taps=[];
 m.innerHTML=`<div class="c"><b>دخول المطور</b><input id="de" type="email" placeholder="البريد"><input id="dp" type="password" placeholder="الرقم السري"><button onclick="devLogin()">دخول</button> <button onclick="login()">خروج</button></div>`}
async function devLogin(){try{const e=$('#de').value.trim().toLowerCase(),base=await crypto.subtle.importKey('raw',new TextEncoder().encode(e+'\n'+$('#dp').value),'PBKDF2',false,['deriveKey']),
 a=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(LK.salt),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']),raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(LK.iv)},a,bytes(LK.enc));
 signKey=await crypto.subtle.importKey('pkcs8',raw,EC,false,['sign']);devPanel()}catch(e){alert('البريد أو الرقم السري غير صحيح')}}
const archive=()=>JSON.parse(localStorage.devArchive||'[]');
function devPanel(last){m.innerHTML=`<div class="c"><b>توليد الأكواد</b><input id="cn" placeholder="اسم الزبون"><input id="cd" placeholder="كود هاتف الزبون" style="direction:ltr"><select id="pl">${opts(Object.entries(PLANS).map(([k,v])=>[k,v[0]]))}</select><button onclick="generate()">توليد</button> <button onclick="login()">خروج</button></div>${last?`<div class="c">كود التشغيل:${outBox(last)}</div>`:''}<b>الأرشيف</b> <button onclick="shareText(localStorage.devArchive||'[]')">تصدير</button>`
 +archive().reverse().map(x=>`<div class="c">${esc(x.name)} — ${PLANS[x.plan][0]}<br>الهاتف: ${esc(x.dev)}<br>من ${x.issued}${x.plan==='P'?'':' إلى '+x.exp}${outBox(x.code)}</div>`).join('')}
async function generate(){const nm=$('#cn').value.trim(),dev=$('#cd').value.trim().toUpperCase(),plan=$('#pl').value;if(!signKey||!nm||!/^[0-9A-F]{4}(-[0-9A-F]{4}){2}$/.test(dev))return alert('أدخل الاسم وكود الهاتف كاملاً');
 const x=new Date();x.setDate(x.getDate()+PLANS[plan][1]);const exp=plan==='P'?'-':x.toLocaleDateString('en-CA'),p=btoa(`${dev}|${plan}|${exp}`),code=p+'.'+b64(await crypto.subtle.sign(SG,signKey,bytes(p)));
 localStorage.devArchive=JSON.stringify([...archive(),{name:nm,dev,plan,issued:today(),exp,code}]);devPanel(code)}
const set3=set;set=()=>{set3();m.insertAdjacentHTML('afterbegin',`<div class="c">تغيير الرقم السري<input id="op0" type="password" placeholder="الحالي"><input id="np" type="password" placeholder="الجديد"><button onclick="changePw()">حفظ</button> <button onclick="login()">خروج من الحساب</button></div>`)};
async function changePw(){const n=$('#np').value;if(await hash(S.user.salt+$('#op0').value)!==S.user.hash||n.length<4)return alert('الرقم الحالي خطأ أو الجديد أقل من 4 خانات');const salt=uid();S.user={...S.user,salt,hash:await hash(salt+n)};await save();alert('تم التغيير')}
