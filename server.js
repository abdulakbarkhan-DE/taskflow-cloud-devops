const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dataFile = process.env.DATA_FILE || path.join(__dirname, 'data', 'store.json');
function createApp(file = dataFile) {
  fs.mkdirSync(path.dirname(file), {recursive:true});
  const load = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {projects:[], tasks:[]};
  const save = data => { fs.writeFileSync(file+'.tmp', JSON.stringify(data)); fs.renameSync(file+'.tmp', file); };
  return http.createServer(async (req,res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, body) => {res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'}); res.end(JSON.stringify(body));};
    try {
      if(url.pathname === '/health') return send(200,{status:'ok',version:process.env.RELEASE_VERSION || '1.0.0'});
      if(url.pathname.startsWith('/api/')) {
        const data = load();
        if(req.method === 'GET' && url.pathname === '/api/state') return send(200,data);
        if(req.method === 'GET' && url.pathname === '/api/summary') { const done=data.tasks.filter(t=>t.status==='done').length; return send(200,{projects:data.projects.length,tasks:data.tasks.length,completed:done,completionRate:data.tasks.length?Math.round(done/data.tasks.length*100):0}); }
        let raw=''; for await(const chunk of req) {raw+=chunk; if(raw.length>16384) return send(413,{error:'Request too large'});}
        const body=raw?JSON.parse(raw):{};
        if(req.method==='POST' && url.pathname==='/api/projects') {
          if(typeof body.name!=='string'||!body.name.trim()||body.name.length>100) return send(400,{error:'Project name required (max 100 characters)'});
          const project={id:crypto.randomUUID(), name:body.name.trim()}; data.projects.push(project); save(data); return send(201,project);
        }
        if(req.method==='POST' && url.pathname==='/api/tasks') {
          if(typeof body.title!=='string'||!body.title.trim()||body.title.length>200) return send(400,{error:'Task title required (max 200 characters)'});
          if(!data.projects.some(p=>p.id===body.projectId)) return send(400,{error:'Select an existing project'});
          const task={id:crypto.randomUUID(),title:body.title.trim(),projectId:body.projectId,status:'todo',priority:body.priority==='high'?'high':'normal'};
          data.tasks.push(task); save(data); return send(201,task);
        }
        const match=url.pathname.match(/^\/api\/tasks\/([\w-]+)$/);
        if(match && req.method==='PATCH') {
          const task=data.tasks.find(t=>t.id===match[1]); if(!task) return send(404,{error:'Task not found'});
          if(!['todo','doing','done'].includes(body.status)) return send(400,{error:'Invalid status'});
          task.status=body.status; save(data); return send(200,task);
        }
        if(match && req.method==='DELETE') {const before=data.tasks.length; data.tasks=data.tasks.filter(t=>t.id!==match[1]); if(before===data.tasks.length)return send(404,{error:'Task not found'}); save(data);return send(200,{deleted:true});}
        return send(404,{error:'Not found'});
      }
      if(req.method!=='GET')return send(405,{error:'Method not allowed'});
      const assets={'/':'index.html','/app.js':'app.js','/style.css':'style.css'};
      if(!assets[url.pathname])return send(404,{error:'Not found'});
      res.writeHead(200,{'Content-Type':url.pathname.endsWith('.js')?'text/javascript':url.pathname.endsWith('.css')?'text/css':'text/html','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'"});
      res.end(fs.readFileSync(path.join(__dirname,'public',assets[url.pathname])));
    } catch(e) {send(e instanceof SyntaxError?400:500,{error:e instanceof SyntaxError?'Invalid JSON':'Internal server error'}); console.error(e.message);}
  });
}
if(require.main===module)createApp().listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('TaskFlow listening'));
module.exports={createApp};
