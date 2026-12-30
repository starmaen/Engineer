const{app,BrowserWindow,ipcMain,dialog,Menu}=require('electron'),path=require('path');
if(!app.requestSingleInstanceLock())app.quit();
ipcMain.on('box',(e,text,ask)=>{const r=dialog.showMessageBoxSync(BrowserWindow.fromWebContents(e.sender),{message:text,title:'المهندس',buttons:ask?['نعم','لا']:['موافق'],cancelId:ask?1:0});e.returnValue=r===0});
app.whenReady().then(()=>{Menu.setApplicationMenu(null);const w=new BrowserWindow({width:1200,height:800,backgroundColor:'#0f1f3d',icon:path.join(__dirname,'icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:false}});
 w.loadFile(path.join(__dirname,'www','index.html'));w.webContents.on('will-navigate',e=>e.preventDefault());w.webContents.setWindowOpenHandler(()=>({action:'deny'}))});
app.on('window-all-closed',()=>app.quit());
