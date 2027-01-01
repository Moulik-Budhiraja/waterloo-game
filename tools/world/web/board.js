const $=q=>document.querySelector(q), el=(tag,cls,txt)=>{let t=document.createElement(tag);t.className=cls||'';if(txt)t.textContent=txt;return t}
const paths={mode:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',home:'M12 2v4m0 12v4M2 12h4m12 0h4 M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0',full:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',down:'M6 9l6 6 6-6',agents:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4a3.5 3.5 0 0 1 0 6.6M17 13a5 5 0 0 1 5 5v2'}
const icon=(p,n=19)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+p+'"/></svg>'
for(let k of ['mode','home','full'])$('#'+k).innerHTML=icon(paths[k])
const statuses=['Running','In review','Blocked','Pending','Done']
const badges=['M12 3a9 9 0 1 1-8.7 6.7','M12 3v18a9 9 0 0 0 0-18','M8.5 12h7','', 'M8 12l3 3 5-6']
function badge(stage){
 const i=statuses.indexOf(stage)
 return icon((i?'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 ':'')+badges[i],20).replace('<svg ','<svg style="color:var(--'+['blue','gold','red','dim','green'][i]+')" ')
}
let theme
try{theme=localStorage.theme}catch{}
let data,version=0,selected='',tab='board',variant='candidate',collapsed=new Set(),last='',dark=theme?theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches
document.body.classList.toggle('dark',dark)
$('#mode').onclick=()=>{dark=!dark;try{localStorage.theme=dark?'dark':'light'}catch{}document.body.classList.toggle('dark',dark);draw()}
$('#speed').onclick=()=>{$('#meter').hidden=!$('#meter').hidden;$('#speed').setAttribute('aria-expanded',!$('#meter').hidden)}
document.addEventListener('click',e=>{if(!e.target.closest('#speed,#meter')){$('#meter').hidden=true;$('#speed').setAttribute('aria-expanded',false)}})
function select(t){
 selected=t.id;variant='candidate'
 document.body.classList.remove('overview')
 document.body.classList.toggle('located',!!place(t))
 history.replaceState(null,'','#'+encodeURIComponent(t.id))
 collapsed.delete(t.stage)
 showTask();list();loadReport(t.id)
 if(innerWidth<=780)window.scrollTo({top:0,behavior:'smooth'})
 else $('.task.selected')?.scrollIntoView({block:'nearest'})
}
onhashchange=()=>{
 const task=data?.tasks.find(t=>t.id===location.hash.slice(1))
 if(task){region=undefined;select(task)}
 else if(data)overview('city')
}
// The list leaves out every task's report. Fetch the one being read, and check
// it again whenever the list changes. A failed request waits for the next poll.
const reports=new Map()
function report(t){
 // An older board sends the reports with its list.
 if(t.notes!==undefined)return t
 const row=reports.get(t.id)
 return row?.report??{notes:row?.failed?'This report did not load. It will appear when the board reconnects.':'Loading the report'}
}
async function loadReport(id){
 if(data?.tasks.find(t=>t.id===id)?.notes!==undefined)return
 const row=reports.get(id)??{}
 reports.set(id,row)
 if(row.loading||row.version===version)return
 const wanted=version
 row.loading=true
 let changed
 try{
  const {text,tag}=await get('/task/'+id+'.json',row.tag)
  changed=text!==undefined
  if(changed)row.report=JSON.parse(text)
  row.tag=tag;row.version=wanted
 }catch{
  changed=!row.report&&!row.failed
  row.failed=true
 }
 row.loading=false
 if(changed&&selected===id)showTask(false)
 if(version!==wanted)loadReport(id)
}
let routines={}
fetch('/routines.json').then(r=>r.json()).then(rows=>{routines=rows;if(data)showTask(false)}).catch(()=>{})
function showTask(recenter=true){
 const t=data?.tasks.find(t=>t.id===selected);if(!t)return
 const {notes,comparison,refs}=report(t)
 document.body.classList.toggle('demo',!!t.demo)
 $('h2').textContent=t.title
 const note=$('#note')
 note.textContent=notes
 if(t.checks)note.textContent=t.stage==='Pending'||t.stage==='Running'?'A second agent checks the detail and wide views against real references and the surrounding scene.':notes
 if(t.needsDemo&&t.stage==='In review')note.prepend(el('strong','missing',t.demo?'Awaiting a second view':'Awaiting a demo image'))
 if(routines[t.id]){
  const rows=routines[t.id],details=el('details','catalog'),list=el('ul')
  details.append(el('summary','',rows.length+' proposed activities'),el('small','','Research only. Frequencies are estimates.'),list)
  for(const [role,action] of rows)list.append(el('li','',role+' · '+action))
  note.append(details)
 }
 if(!comparison&&t.demo&&refs?.[0]?.startsWith('https://')){
  const link=el('a','evidence','Reference')
  link.href=refs[0];link.target='_blank';link.rel='noopener';note.append(' ',link)
 }
 if(comparison){
  const row=el('div','evidence'),match=comparison.match(/https:\/\/[^\s]+/)
  row.textContent=comparison.replace(match?.[0]||'','').trim()
  if(match){const link=el('a','','Real-world reference');link.href=match[0];link.target='_blank';link.rel='noopener';row.append(' ',link)}
  note.append(row)
 }
 if(!place(t)&&!t.demo){
  const link=el('a','','Spring 2026 aerial')
  link.href='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537055,4813508,537115,4813568&bboxSR=26917&imageSR=26917&size=1200,1200&layers=show:44&format=jpg&f=image'
  link.target='_blank';link.rel='noopener'
  if(['scan','grass-mask','path'].includes(t.id))note.textContent='The bus lane shares the road surface through the crossing. Both paths follow the city aerial. Slopes and curb heights are estimates.'
  note.append(' ',link)
 }
 if(t.id==='footage'||t.id==='bench'){const link=el('a','','View reference');link.href='https://unsplash.com/photos/a-modern-bus-stop-with-shade-and-benches-S1IE4JfODFw';link.target='_blank';link.rel='noopener';$('#note').append(' ',link)}
 const links=$('#links');links.replaceChildren()
 for(const [title,items] of [['Repair',data.tasks.filter(q=>q.id===t.repair)],['Resolves',data.tasks.filter(q=>q.id===t.fixes)],['Visual review',data.tasks.filter(q=>q.id===t.audit)],['Checks',data.tasks.filter(q=>q.id===t.checks)],['Requires',t.deps.map(id=>data.tasks.find(u=>u.id===id))],['Unlocks',data.tasks.filter(u=>u.deps.includes(t.id))]]){
  if(!items.length)continue
  const row=el('div','relation');row.append(el('span','',title))
  for(const item of items){
   const b=el('button');b.innerHTML=badge(item.stage);b.append(item.title)
   b.title=item.stage;b.setAttribute('aria-label',item.title+' · '+item.stage);b.onclick=()=>select(item);row.append(b)
  }
  links.append(row)
 }
 if(t.stage==='Pending'&&t.pool!=='host'){
  const hint=el('div','relation')
  hint.append(el('span','',t.ready?'Claim':'After prerequisites'),el('code','','npm run world -- claim '+t.id))
  links.append(hint)
 }
 const previous=variant==='before'
 $('#before').textContent=t.demo?'Wide':'Before'
 $('#after').textContent=t.demo?'Detail':'After'
 $('.switch').hidden=!!t.demo&&!t.context
 $('#before').classList.toggle('chosen',previous)
 $('#after').classList.toggle('chosen',!previous)
 const img=$('img'),src=t.demo?(previous&&t.context||t.demo):'/'+variant+'/'+t.view+'.jpg?v=rail7'
 $('#caption').textContent=t.demo?(previous?'Wide view':'Detail'):(previous?'Before':'After')
 if((t.demo||!place(t))&&img.getAttribute('src')!==src){
  img.style.visibility='hidden'
  img.onload=()=>{img.style.visibility='visible'}
  img.src=src
 }
 img.alt=(t.demo?'Demo':variant==='candidate'?'After':'Before')+' · '+t.title
 if(recenter)home();draw()
}
function list(){
 const out=$('#list');out.replaceChildren()
 function item(t,e){
  const b=el('button','task '+(t.id===selected?'selected ':'')+(e?'event ':'')+(t.stage==='Running'?'running':''))
  b.innerHTML=badge(e?.stage||t.stage);const name=el('span','',t.title);name.append(el('small','',e?e.stage+' · '+e.note:[t.repair?'Repair · '+data.tasks.find(q=>q.id===t.repair)?.stage:t.demo?'View demo':t.owner||'Open',t.held?'Blocked by prerequisite':t.ready?(t.pool==='community'?'Open to contributors':'Ready'):t.deps.length?(t.deps.length-t.waiting.length)+' of '+t.deps.length+(t.deps.length===1?' prerequisite':' prerequisites'):''].filter(Boolean).join(' · ')));b.append(name)
  b.onclick=()=>select(t);out.append(b)
 }
 if(tab==='activity'){for(let e of data.history){const t=data.tasks.find(t=>t.id===e.id);if(t&&matches(t))item(t,e)}return}
 for(let stage of statuses){
  const rows=data.tasks.filter(t=>!t.archived&&t.stage===stage&&matches(t));if(!rows.length)continue
  const b=el('button','group'+(collapsed.has(stage)?' closed':''),stage)
  b.append(el('span','',String(rows.length)));b.insertAdjacentHTML('beforeend',icon(paths.down,16));b.setAttribute('aria-expanded',!collapsed.has(stage))
  b.onclick=()=>{if(collapsed.has(stage))collapsed.delete(stage);else collapsed.add(stage);list()};out.append(b)
  if(!collapsed.has(stage))for(let t of rows)item(t)
 }
}
for(let k of ['board','activity'])$('#'+k).onclick=()=>{tab=k;for(let b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.id===k);if(data)list()}
for(let k of ['before','after'])$('#'+k).onclick=()=>{variant=k==='after'?'candidate':'before';for(let b of document.querySelectorAll('.switch button'))b.classList.toggle('chosen',b.id===k);showTask(false)}
function expand(){const on=document.body.classList.toggle('expanded');$('#full').setAttribute('aria-label',on?'Close game capture':'Expand game capture');$('#full').innerHTML=icon(on?'M5 5l14 14M19 5L5 19':paths.full)}
$('img').onclick=$('#full').onclick=expand
onkeydown=e=>{if(e.key==='Escape'){if(document.body.classList.contains('expanded'))expand();$('#meter').hidden=true}}
function update(text,live){
 const changed=text!==last
 if(changed){data=JSON.parse(text);version++}
 const d=data
 $('#live').textContent=live?'Live':'Offline';$('#live').className=live?'ok':''
 const running=d.tasks.filter(t=>t.stage==='Running').length
 $('#speed').innerHTML=icon(paths.agents,17)+(live?running+(running===1?' agent':' agents'):'Offline')
 $('#meter').replaceChildren(el('strong','',live?running+' running on '+d.devices+(d.devices===1?' machine':' machines')+' · '+d.hostActive+' / '+d.hostLimit+' on Ralph':'Reconnecting'),el('span','',d.tasks.filter(t=>t.ready).length+' ready · '+d.tasks.filter(t=>t.stage==='Pending'&&!t.ready).length+' waiting for prerequisites'+(d.progress?' · '+(d.progress.items?d.progress.items+' wishlist items started · '+d.progress.specced+' specs written · '+d.progress.finished+' items built':d.progress.sectors+' blocks assigned')+' · '+d.progress.built+' visual changes accepted in the last hour':'')))
 if(!selected&&location.hash){
  const task=d.tasks.find(t=>t.id===location.hash.slice(1))
  if(task)select(task)
 }
 if(!d.tasks.some(t=>t.id===selected))selected=''
 if(!changed)return
 last=text
 $('#progress').textContent=d.progress?d.progress.done+' done · '+d.progress.hour+' in 1h':d.tasks.filter(t=>t.stage==='Done').length+' of '+d.tasks.length+' done'
 list();showTask(false);draw()
}
const play=$('.play')
if(location.hostname==='127.0.0.1'||location.hostname.startsWith('100.')){
 play.textContent='Play';play.href=location.protocol+'//'+location.hostname+':4187/'
}
// Ask for a file, or only whether it has changed when its tag is known. A slow
// connection can need more than ten seconds for the whole list, and a retry
// starts again from nothing, so give up only when nothing arrives for that long.
async function get(path,tag){
 const stop=new AbortController()
 let timer
 const wait=()=>{clearTimeout(timer);timer=setTimeout(()=>stop.abort(),10000)}
 wait()
 try{
  const response=await fetch(path,{cache:'no-store',headers:tag?{'if-none-match':tag}:{},signal:stop.signal})
  if(response.status===304)return {tag}
  if(!response.ok)throw Object.assign(Error(),{status:response.status})
  const reader=response.body.getReader(),decoder=new TextDecoder()
  let text=''
  for(;;){
   const {done,value}=await reader.read()
   if(done)return {text:text+decoder.decode(),tag:response.headers.get('etag')}
   wait()
   text+=decoder.decode(value,{stream:true})
  }
 }finally{clearTimeout(timer)}
}
// The board outgrew localStorage. A failed snapshot must not change live status.
// The name is older than the short list, so a new snapshot replaces a full one.
const snapshot='/board.json'
async function saveBoard(text){
 try{
  const cache=await caches.open('waterloo-board')
  await cache.put(snapshot,new Response(text,{headers:{'content-type':'application/json'}}))
  localStorage.removeItem('worldBoard')
 }catch{}
}
async function savedBoard(){
 try{
  const response=await (await caches.open('waterloo-board')).match(snapshot)
  if(response)return await response.text()
 }catch{}
 try{return localStorage.worldBoard}catch{}
}
let listTag
async function refresh(){
 try{
  // During a deployment, or through a mirror, the board can be older than this page.
  const next=await get('/page.json',listTag).catch(e=>{
   if(e.status===404)return get('/board.json')
   throw e
  })
  const text=next.text??last,previous=last
  update(text,true)
  listTag=next.tag
  if(last!==previous)void saveBoard(text)
  if(selected)loadReport(selected)
 }catch{
  const saved=last||await savedBoard()
  if(saved)update(saved,false)
  else $('#live').textContent='Reconnecting'
 }
 finally{setTimeout(refresh,document.hidden?90000:10000)}
}
refresh()
const cvs=$('canvas'),ctx=cvs.getContext('2d'),origin=[44.204,-424.847]
const places={
 'city-study-rates':['Student Life Centre',-293,-220],
 'city-home-rates':['Residences',-391,72],
 'city-dishes':['Ryan & Siegfried Halls',-391,72],
 'city-yard':['Residential lawn',631,-543],
 'city-dog':['Waterloo Park',854,353]
}
function place(t){
 if(t?.place)return t.place
 if(!places[t?.id])return
 const [name,x,z]=places[t.id];return {name,x,z}
}
function point(t){const p=place(t);return p?[p.x,p.z]:t?.view==='bench'?[53.27,-431.38]:origin}
let map,city,centre=[-381,-1305],scale=.05,drag,region,fit='city',pins=[]
const target=()=>point(data?.tasks.find(t=>t.id===selected))
function inside([x,z],p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function matches(t){return !region||inside(point(t),region.p)}
function overview(level,district){
 history.replaceState(null,'',location.pathname)
 selected='';region=district;fit=level
 if(document.body.classList.contains('expanded'))expand()
 document.body.classList.remove('located','demo');document.body.classList.add('overview')
 if(data)list()
 $('#list').scrollTop=0;$('aside').scrollTop=0
 home()
}
function home(){
 if(selected){fit='';centre=target();scale=place(data.tasks.find(t=>t.id===selected))?1.25:3.4}
 else if(!fit)fit='city'
 draw()
}
$('#city').onclick=()=>overview('city')
$('#campus').onclick=()=>overview('campus')
function frame(p,w,h){
 const x=p.map(q=>q[0]),z=p.map(q=>q[1])
 const a=Math.min(...x),b=Math.max(...x),c=Math.min(...z),d=Math.max(...z)
 scale=Math.min((w-36)/(b-a),Math.max(80,h-121)/(d-c))
 centre=[(a+b)/2,(c+d)/2+6/scale]
}
function draw(){
 if(!city||!map||!cvs.clientWidth)return
 const w=cvs.clientWidth,h=cvs.clientHeight,d=Math.min(2,devicePixelRatio)
 if(fit)frame(fit==='city'?city.city:fit==='campus'?[[-1320,-1180],[1320,1100]]:region.p,w,h)
 cvs.width=w*d;cvs.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 const xy=([x,z])=>[(x-centre[0])*scale+w/2,(z-centre[1])*scale+h/2]
 const color=(a,b)=>dark?b:a
 ctx.fillStyle=color('#e6ebde','#38473e');ctx.fillRect(0,0,w,h)
 const visible=({box:b})=>b[0]<centre[0]+w/scale/2&&b[2]>centre[0]-w/scale/2&&b[1]<centre[1]+h/scale/2&&b[3]>centre[1]-h/scale/2
 function path(p,paint,width=0,edge){
  ctx.beginPath();for(let pt of p)ctx.lineTo(...xy(pt))
  if(!width){ctx.closePath();ctx.fillStyle=paint;ctx.fill();if(!edge)return}
  ctx.strokeStyle=edge||paint;ctx.lineWidth=width||1;ctx.stroke()
 }
 if(scale<.42){
  ctx.fillStyle=color('#edf0ee','#20272c');ctx.fillRect(0,0,w,h)
  path(city.city,color('#dce3df','#394348'),0,color('#b2c0bb','#646e72'))
  for(const r of city.parks)path(r,color('#b7d7ac','#315a49'))
  ctx.lineJoin='round'
  for(let i=0;i<2;i++){
   ctx.beginPath()
   for(const p of city.roads[i]){ctx.moveTo(...xy(p[0]));for(let j=1;j<p.length;j++)ctx.lineTo(...xy(p[j]))}
   ctx.lineWidth=Math.max(i?1.85:.75,(i?14:7)*scale);ctx.strokeStyle=color('#fff',i?'#818c92':'#5d696e');ctx.stroke()
  }
  for(const area of city.districts){
   const tasks=data?.tasks.filter(t=>inside(point(t),area.p))
   if(area===region||tasks?.length)path(area.p,area===region?'#ffd43155':'#ddac192d',0,'#bc9617')
  }
  const labels=[['Uptown',1420,1190],['Conestoga',480,-3060],['Laurelwood',-3540,-680],['Eastbridge',3050,-4550],['Westvale',-1400,2850],['Beechwood',-1600,1060],['Northland',790,-4500],['Lexington',4030,-2790],['Erbsville',-5480,-1950],['Lincoln',3300,-1400]]
  ctx.textAlign='center';ctx.font='500 12px Inter'
  for(const [s,x,z] of labels){
   const [u,v]=xy([x,z])
   if(w<600&&['Northland','Lexington','Beechwood','Erbsville'].includes(s))continue
   ctx.lineWidth=3;ctx.strokeStyle=color('#eef1ec','#30393d');ctx.strokeText(s,u,v);ctx.fillStyle=color('#485657','#e0e8ec');ctx.fillText(s,u,v)
  }
 }
 if(scale>=.16){
 for(let a of map.areas.filter(visible)){
  const fill=({parking:color('#e0e0dc','#44484a'),paved:color('#efefea','#4d5052'),water:color('#afdaed','#305775'),grass:color('#cfe3bf','#344e3e'),wood:color('#b9d8ae','#294938')})[a.type]
  if(fill)path(a.p,fill)
 }
 const lines=map.streets.filter(visible)
 ctx.lineCap='round';ctx.lineJoin='round'
 for(let s of lines){
  if(s.type==='fence'||s.sky)continue
  const width=Math.max(1,scale*s.w)
  if(s.type==='rail'){path(s.p,color('#a5aaa6','#999e9d'),Math.max(2,scale*1.5));ctx.setLineDash([4,4]);path(s.p,color('#f5f5f1','#555d63'),Math.max(1,scale*.65));ctx.setLineDash([]);continue}
  path(s.p,s.type==='stream'?'#89bfd3':color('#ffffff','#61686b'),width)
 }
 for(let b of map.blocks.filter(visible)){
 const active=b.id===1035250376
 path(b.p,active?'#ffda49':color('#d1d4d1','#565e60'),0,active?'#b69419':color('#bcc2bf','#71787c'))
 }
 for(let [x,y,r] of map.trees){const [u,v]=xy([x,y]);if(u<-15||u>w+15||v<-15||v>h+15)continue;ctx.beginPath();ctx.arc(u,v,Math.min(14,Math.max(1,r*scale*.32)),0,Math.PI*2);ctx.fillStyle=color('#82af6e5e','#60906166');ctx.fill()}
 function txt(s,p,a=0){
  let [x,y]=xy(p);if(x<30||x>w-40||Math.hypot(x-w/2,y-h/2)<60)return
  if(y<13||y>h-13)return;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.textAlign='center';ctx.font='500 13px Inter';ctx.lineWidth=3;ctx.strokeStyle=color('#f6f6f2','#333a3e');ctx.strokeText(s,0,0);ctx.fillStyle=color('#586569','#e6e9eb');ctx.fillText(s,0,0);ctx.restore()
 }
 if(scale>1.2){txt('Transit Plaza Road',[94,-441],-.488);txt('Ring Road',[-27,-397],-.43);txt('Laurel Trail',[13,-464],.944);txt('East Campus 2',[110,-514]);txt('Path 3 East',[11,-411],-.35)}
 else {txt('Dana Porter Library',[-21,30]);txt('Davis Centre',[55,-254]);txt('Waterloo Park',[762,313]);txt('Student Life Centre',[-268,-228])}
 }
 pins=[]
 const tasks=data?.tasks.filter(t=>(!t.archived||t.id===selected)&&matches(t))||[]
 const current=tasks.find(t=>t.id===selected)
 for(const t of current?[current]:tasks){
  let [x,y]=xy(point(t))
  const existing=pins.find(p=>Math.hypot(p.x-x,p.y-y)<36)
  if(existing)existing.rows.push(t)
  else pins.push({x,y,rows:[t]})
 }
 ctx.textAlign='center';ctx.font='600 13px Inter'
 for(let {x,y,rows} of pins){
  const stage=statuses.find(s=>rows.some(t=>t.stage===s))
  const fill=['#3062b8','#a56903','#bf4935','#626f80','#12795e'][statuses.indexOf(stage)]
  if(current||pins.length===1){
   const s=current?(place(current)?.name||(current.view==='bench'?'Platform bench':'Platform 3')):'UW campus'
   const width=ctx.measureText(s).width+24
   ctx.fillStyle='#20262b';ctx.beginPath();ctx.roundRect(x-width/2,y-54,width,29,8);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(s,x,y-35)
  }
  ctx.beginPath();ctx.arc(x,y,rows.length>1?16:10,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='white';ctx.stroke()
  if(rows.length>1){ctx.fillStyle='white';ctx.fillText(rows.length,x,y+4)}
 }
 const running=tasks.filter(t=>t.stage==='Running').length,done=tasks.filter(t=>t.stage==='Done').length
 const summary=$('#region');summary.replaceChildren()
 if(!selected)summary.append(el('strong','',region?.name||'Waterloo'),el('small','',tasks.length?running+' running · '+done+' of '+tasks.length+' tasks done':'No work scheduled here yet'))
 for(const level of ['city','campus'])$('#'+level).classList.toggle('current',fit===level)
}
function zoom(f,x=cvs.clientWidth/2,y=cvs.clientHeight/2){
 fit="";const n=Math.max(.014,Math.min(14,scale*f));centre=[centre[0]+(x-cvs.clientWidth/2)*(1/scale-1/n),centre[1]+(y-cvs.clientHeight/2)*(1/scale-1/n)];scale=n;draw()
}
$('#plus').onclick=()=>zoom(1.6);$('#minus').onclick=()=>zoom(1/1.6);$('#home').onclick=home
cvs.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)}
cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...centre]}
cvs.onpointermove=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5){fit='';centre=[drag[2]-(e.clientX-drag[0])/scale,drag[3]-(e.clientY-drag[1])/scale];draw()}}
cvs.onpointerup=e=>{
 if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5)return
 const pin=pins.find(p=>Math.hypot(e.offsetX-p.x,e.offsetY-p.y)<20)
 if(pin){
  if(pin.rows.length>1&&scale<.16)return overview('campus')
  return select(pin.rows[0])
 }
 const pt=[centre[0]+(e.offsetX-cvs.clientWidth/2)/scale,centre[1]+(e.offsetY-cvs.clientHeight/2)/scale]
 const area=city?.districts.find(d=>inside(pt,d.p))
 if(area&&scale<.42)overview('district',area)
}
cvs.onlostpointercapture=()=>drag=null
new ResizeObserver(draw).observe(cvs)
Promise.all(['/map.json','/waterloo.json'].map(url=>fetch(url).then(r=>r.json()))).then(([m,c])=>{map=m;city=c;for(let l of [...m.streets,...m.areas,...m.blocks]){const x=l.p.map(p=>p[0]),z=l.p.map(p=>p[1]);l.box=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}home()})
