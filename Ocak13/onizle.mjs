// Serve only the standalone build, on this machine.
import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
const file=new URL('../Kul-Gecidi-XIII.html',import.meta.url)
const {size}=statSync(file)
const server=createServer((req,res)=>{
 if(!['HEAD','GET'].includes(req.method)||req.url!=='/'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':size,'Cache-Control':'no-store'})
 if(req.method==='HEAD'){res.end();return}
 createReadStream(file).pipe(res)
})
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
