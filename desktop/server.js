// خادم المزامنة: ينقل نصاً مشفراً فقط
module.exports=(handle,port=47321)=>require('http').createServer((q,s)=>{if(q.method!=='POST'||q.url!=='/sync'){s.writeHead(404);return s.end()}
 let n=0;const a=[];q.on('data',c=>{n+=c.length;if(n>1e8)q.destroy();else a.push(c)});q.on('end',async()=>{try{const r=await handle(Buffer.concat(a).toString());s.end(r)}catch(e){s.writeHead(403);s.end()}})}).listen(port,'0.0.0.0');
