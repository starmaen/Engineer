const{app,BrowserWindow,ipcMain,dialog,Menu}=require('electron'),path=require('path');
if(!app.requestSingleInstanceLock())app.quit();
ipcMain.on('box',(e,text,ask)=>{const r=dialog.showMessageBoxSync(BrowserWindow.fromWebContents(e.sender),{message:text,title:'المهندس',buttons:ask?['نعم','لا']:['موافق'],cancelId:ask?1:0});e.returnValue=r===0});
app.whenReady().then(()=>{Menu.setApplicationMenu(null);const w=new BrowserWindow({width:1200,height:800,backgroundColor:'#0f1f3d',icon:path.join(__dirname,'icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:false}});
 w.loadFile(path.join(__dirname,'www','index.html'));w.webContents.on('will-navigate',e=>e.preventDefault());w.webContents.setWindowOpenHandler(()=>({action:'deny'}))});
app.on('window-all-closed',()=>app.quit());

const wait=new Map();let n=0;
ipcMain.on('sync-reply',(e,id,out)=>{const w=wait.get(id);wait.delete(id);if(w)out?w.ok(out):w.no()});
app.whenReady().then(()=>require('./server')(body=>new Promise((ok,no)=>{const w=BrowserWindow.getAllWindows()[0],id=++n;wait.set(id,{ok,no});w.webContents.send('sync',id,body);setTimeout(()=>{wait.delete(id);no()},60000)})).on('error',()=>dialog.showErrorBox('المهندس','تعذر تشغيل المزامنة: المنفذ 47321 مشغول')));
