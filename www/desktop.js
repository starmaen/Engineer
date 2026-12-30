// يعمل فقط في نسخة ويندوز
if(window.desktop){(()=>{
 window.alert=t=>desktop.box(String(t),false);window.confirm=t=>desktop.box(String(t),true);
 window.Capacitor={Plugins:{Device:{getId:async()=>({identifier:desktop.id})},
  Filesystem:{writeFile:async o=>({uri:o})},
  Share:{share:async o=>{if(o.text)return copyText(o.text);const f=o.files[0],a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f.encoding?f.data:bytes(f.data)]));a.download=f.path;a.click()}}}};
 document.head.insertAdjacentHTML('beforeend','<style>body{max-width:1100px;margin:auto}nav button{flex:1 0 14%}.big{width:280px}#print{display:none}@media print{body{background:#fff;color:#000;max-width:none}body>*{display:none!important}body>#print{display:block!important}#print table{width:100%;border-collapse:collapse}#print td,#print th{border:1px solid #000;padding:5px;color:#000}#print thead{display:table-header-group}}</style>');
 document.body.insertAdjacentHTML('beforeend','<div id="print" dir="rtl"></div>');
 const print=h=>{$('#print').innerHTML=`<h2 style="text-align:center">${esc(S.company)}</h2>${h}<p>التوقيع: ....................</p>`;window.print()};
 share=async id=>print(body(S.docs.find(x=>x.id===id)));
 window.printReport=()=>print(`<h3>${RP.title} - ${RP.period}</h3>${RP.sum.map(([k,v])=>`<div><b>${k}:</b> ${n2(v)} ${esc(S.currency)}</div>`).join('')}<p>${esc(RP.note||'')}</p>`+table(RP.head,RP.body.map(r=>r.map(esc))));
 const base=rep;rep=()=>{base();m.insertAdjacentHTML('beforeend','<button onclick="printReport()">🖨️ طباعة التقرير</button>')};
})()}
