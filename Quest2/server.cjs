const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const dir=path.join(__dirname,'site');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.wav':'audio/wav','.mp3':'audio/mpeg','.mp4':'video/mp4'};
http.createServer((req,res)=>{
  let name;
  try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}
  const f=path.resolve(dir,'.'+(name==='/'?'/index.html':name));
  if(!f.startsWith(dir+path.sep)){res.writeHead(403).end();return}
  fs.stat(f,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404).end();return}
    let start=0,end=stat.size-1;
    const headers={'Content-Type':mime[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'};
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){
      start=Number(range[1]);if(range[2])end=Math.min(end,Number(range[2]));
      if(start>end){res.writeHead(416).end();return}
      headers['Content-Range']='bytes '+start+'-'+end+'/'+stat.size;
    }
    res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1});
    if(req.method==='HEAD'){res.end();return}
    const stream=fs.createReadStream(f,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
  });
}).listen(8181,'127.0.0.1',()=>console.log('Prison Break is running. Open http://localhost:8181 in Quest Browser. Keep this window open.'));
