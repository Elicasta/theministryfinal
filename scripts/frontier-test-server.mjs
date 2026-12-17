import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.argv[2];
const {makeHandler}=await import(pathToFileURL(root+'/api/frontier.js'));
const rows={state:[{id:'frontier-2026',revision:0,cue:'welcome',bank:'departure',revealed:[],poll:null,poll_open:false,poll_reveal:false,game_code:null,timer_until:null}],attendees:[],questions:[],votes:[]};
const db=async(table,method,filters,body,prefer='')=>{
 const matches=x=>Object.entries(filters).filter(([,v])=>v.startsWith('eq.')||v.startsWith('in.')).every(([k,v])=>v.startsWith('eq.')?String(x[k])===v.slice(3):v.slice(4,-1).split(',').includes(String(x[k])));
 if(method==='GET')return structuredClone(rows[table].filter(matches));
 if(method==='PATCH'){const a=rows[table].filter(matches);a.forEach(x=>Object.assign(x,structuredClone(body)));return structuredClone(a)}
 const prior=rows[table].find(x=>table==='votes'?x.poll===body.poll&&x.voter===body.voter:table==='attendees'?x.token_hash===body.token_hash:x.id===body.id);
 if(prior){if(prefer.includes('merge-duplicates'))Object.assign(prior,body);return [structuredClone(prior)]}
 const x={...(table==='attendees'?{notes:{}}:table==='questions'?{status:'pending'}:{}),...body};rows[table].push(x);return [structuredClone(x)]
};
const handler=makeHandler(db,{FRONTIER_HOST_CODE:'test-only',SUPABASE_SERVICE_ROLE_KEY:'local-test'});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff':'font/woff'};
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/api/frontier'){
 let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};res.json=v=>{res.setHeader('content-type','application/json');res.end(JSON.stringify(v));return res};await handler(req,res);return;
 }
 let name=u.pathname;if(name==='/frontier'||name==='/frontier/')name='/frontier/index.html';
 const file=path.join(root,name);
 if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;res.end();return}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
}).listen(8765,'127.0.0.1',()=>console.log('Frontier test listening'));
