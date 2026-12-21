import './build.js'
import http from 'node:http'
import fs from 'node:fs'
if(fs.existsSync('.env')) process.loadEnvFile('.env')
const sqlite = !process.env.SUPABASE_URL && !process.env.SUPABASE_SERVICE_ROLE_KEY
let api
if(sqlite){
  const {localApi}=await import('./lib/local.js')
  fs.mkdirSync('.local',{recursive:true})
  api=localApi('.local/repair.sqlite')
}else{
  api=(await import('./api/repair.js')).default
}
http.createServer(async(req,res)=>{
 try{
 if(!['127.0.0.1:3030','localhost:3030'].includes(req.headers.host) ||
    (req.headers.origin && req.headers.origin!=='http://'+req.headers.host)){
   res.writeHead(403).end()
   return
 }
 const u=new URL(req.url,'http://localhost')
 if(u.pathname==='/api/repair'){
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>800000){res.writeHead(413).end();return}}
 req.body=JSON.parse(body||'{}');req.query=Object.fromEntries(u.searchParams)
 res.status=n=>{res.statusCode=n;return res}
 res.json=obj=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(obj))}
 return await api(req,res)
 }
 if(u.pathname!=='/'){res.writeHead(404).end();return}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(fs.readFileSync('dist/index.html'))
 }catch{if(!res.headersSent)res.writeHead(500);res.end()}
}).listen(3030,'127.0.0.1',()=>console.log('http://127.0.0.1:3030'))
