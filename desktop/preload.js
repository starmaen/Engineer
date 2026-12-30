const{contextBridge,ipcRenderer}=require('electron'),{execSync}=require('child_process'),os=require('os');
let id;try{id=execSync('reg query HKLM\\SOFTWARE\\Microsoft\\Cryptography /v MachineGuid',{windowsHide:true}).toString().trim().split(/\s+/).pop()}catch(e){id=os.hostname()+os.userInfo().username}
contextBridge.exposeInMainWorld('desktop',{id,box:(t,a)=>ipcRenderer.sendSync('box',t,a)});
