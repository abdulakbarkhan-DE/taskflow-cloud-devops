let state={projects:[],tasks:[]};
const $=id=>document.getElementById(id);
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
async function api(path,method='GET',body){const r=await fetch(path,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const data=await r.json();if(!r.ok)throw Error(data.error);return data;}
async function refresh(){state=await api('/api/state');render();}
function render(){
 $('dashboard').replaceChildren();
 for(const [label,value] of [['Total projects',state.projects.length],['Open tasks',state.tasks.filter(t=>t.status!=='done').length],['Completed',state.tasks.filter(t=>t.status==='done').length],['Completion rate',(state.tasks.length?Math.round(state.tasks.filter(t=>t.status==='done').length/state.tasks.length*100):0)+'%']]) {const card=el('article',null,'stat');card.append(el('span',label),el('strong',String(value)));$('dashboard').append(card);}
 $('project-list').replaceChildren();const previous=$('project').value;$('project').replaceChildren();
 for(const p of state.projects){$('project-list').append(el('p',p.name,'project'));const opt=el('option',p.name);opt.value=p.id;$('project').append(opt);}if(state.projects.some(p=>p.id===previous))$('project').value=previous;
 $('columns').replaceChildren();
 for(const [status,label] of [['todo','To do'],['doing','In progress'],['done','Done']]){
 const col=el('section',null,'column');const tasks=state.tasks.filter(t=>t.status===status&&t.title.toLowerCase().includes($('search').value.toLowerCase()));col.append(el('h3',`${label} · ${tasks.length}`));
 if(!tasks.length)col.append(el('p','No tasks here yet.','empty'));
 for(const task of tasks){const card=el('article',null,'task');card.append(el('span',task.priority==='high'?'HIGH PRIORITY':'TASK',task.priority==='high'?'priority':'eyebrow'),el('h4',task.title),el('p',state.projects.find(p=>p.id===task.projectId)?.name||''));const select=el('select');select.setAttribute('aria-label',`Status for ${task.title}`);for(const [v,l]of[['todo','To do'],['doing','In progress'],['done','Done']]){let o=el('option',l);o.value=v;select.append(o);}select.value=status;select.onchange=()=>action(()=>api('/api/tasks/'+task.id,'PATCH',{status:select.value}));const del=el('button','Delete','delete');del.onclick=()=>action(()=>api('/api/tasks/'+task.id,'DELETE'));card.append(select,del);col.append(card);}$('columns').append(col);}
}
async function action(fn){try{await fn();await refresh();$('message').textContent='Workspace saved.';}catch(e){$('message').textContent=e.message;}}
$('project-form').onsubmit=e=>{e.preventDefault();action(async()=>{await api('/api/projects','POST',{name:$('project-name').value});$('project-form').reset();});};
$('task-form').onsubmit=e=>{e.preventDefault();action(async()=>{await api('/api/tasks','POST',{title:$('title').value,projectId:$('project').value,priority:$('priority').value});$('title').value='';});};
$('search').oninput=render;
(async()=>{try{await refresh();const h=await api('/health');$('health').textContent='● System healthy';$('version').textContent=h.version;}catch(e){$('message').textContent=e.message;}})();
