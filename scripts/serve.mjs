import {createServer} from 'node:http';
import {stat, readFile} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const base = resolve(process.argv[2] || 'dist/site');
const port = Number(process.env.PORT || 4173);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.md':'text/markdown; charset=utf-8'};
const server=createServer(async (req,res)=>{
  try {
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    let f=resolve(base,'.'+pathname);
    if(f!==base && !f.startsWith(base+sep)){res.writeHead(403);res.end();return;}
    if((await stat(f)).isDirectory()) f=resolve(f,'index.html');
    const data=await readFile(f);
    res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Content-Length':data.length});
    res.end(req.method==='HEAD'?undefined:data);
  } catch {res.writeHead(404);res.end('Not found');}
});
server.listen(port,'127.0.0.1',()=>console.log(`MotionForge: http://127.0.0.1:${port}`));
