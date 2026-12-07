#!/usr/bin/env node
// Accra Runner server: serves the game files AND a small leaderboard API. No dependencies.
//   node server.js            (PORT=8000 by default)   then open http://localhost:8000
// Phones on the same Wi-Fi can open http://<your-laptop-ip>:8000 (the addresses are printed below) -> shared class high-score board.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const PORT=+process.env.PORT||8000, ROOT=__dirname, FILE=path.join(ROOT,'scores.json'), KEEP=100, MAXSCORE=5e6;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.txt':'text/plain','.css':'text/css'};
let scores=[];try{scores=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){}
let saveT=null;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{const tmp=FILE+'.tmp';fs.writeFile(tmp,JSON.stringify(scores),err=>{if(!err)fs.rename(tmp,FILE,()=>{})})},200)};
const lastPost=new Map();                                   // ip -> time of last submission (1 per 2 s)
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store'});res.end(code===204?'':JSON.stringify(obj))};
http.createServer((req,res)=>{
  const u=new URL(req.url,'http://x');
  if(u.pathname==='/api/scores'){
    if(req.method==='OPTIONS')return send(res,204);
    if(req.method==='GET'){const n=Math.max(1,Math.min(50,+u.searchParams.get('limit')||10));return send(res,200,scores.slice(0,n))}
    if(req.method==='POST'){
      let b='';req.on('data',c=>{b+=c;if(b.length>2000)req.destroy()});
      req.on('end',()=>{try{
        const d=JSON.parse(b),score=Math.floor(+d.score),coins=Math.max(0,Math.floor(+d.coins)||0);
        const name=String(d.name||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)||'Runner';
        if(!Number.isFinite(score)||score<0||score>MAXSCORE)return send(res,400,{error:'bad score'});
        const ip=req.socket.remoteAddress,now=Date.now();
        if(now-(lastPost.get(ip)||0)<2000)return send(res,429,{error:'slow down'});lastPost.set(ip,now);
        const e={name,score,coins,t:now};scores.push(e);scores.sort((a,c)=>c.score-a.score||a.t-c.t);
        const rank=scores.indexOf(e)+1;scores=scores.slice(0,KEEP);save();send(res,200,{ok:true,rank});
      }catch(e){send(res,400,{error:'bad request'})}});
      return;
    }
    return send(res,405,{error:'method not allowed'});
  }
  let p=decodeURIComponent(u.pathname);if(p==='/')p='/index.html';
  const f=path.normalize(path.join(ROOT,p));
  if(!f.startsWith(ROOT+path.sep)||['scores.json','server.js'].includes(path.basename(f))){res.writeHead(403);return res.end('forbidden')}
  fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end('not found')}res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});res.end(data)});
}).listen(PORT,'0.0.0.0',()=>{
  console.log('Accra Runner running:\n  http://localhost:'+PORT);
  for(const a of Object.values(os.networkInterfaces()).flat())if(a&&a.family==='IPv4'&&!a.internal)console.log('  http://'+a.address+':'+PORT+'   (phones on the same Wi-Fi)');
  console.log('Scores are saved in scores.json');
});
