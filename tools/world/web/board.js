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
let data,selected='path',tab='board',variant='candidate',collapsed=new Set(),last='',dark=localStorage.theme?localStorage.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches
document.body.classList.toggle('dark',dark)
$('#mode').onclick=()=>{dark=!dark;localStorage.theme=dark?'dark':'light';document.body.classList.toggle('dark',dark);draw()}
$('#speed').onclick=()=>{$('#meter').hidden=!$('#meter').hidden;$('#speed').setAttribute('aria-expanded',!$('#meter').hidden)}
document.addEventListener('click',e=>{if(!e.target.closest('#speed,#meter')){$('#meter').hidden=true;$('#speed').setAttribute('aria-expanded',false)}})
function select(t){
 selected=t.id
 collapsed.delete(t.stage)
 showTask();list()
 if(innerWidth<=780)window.scrollTo({top:0,behavior:'smooth'})
 else $('.task.selected')?.scrollIntoView({block:'nearest'})
}
function showTask(recenter=true){
 const t=data?.tasks.find(t=>t.id===selected);if(!t)return
 $('h2').textContent=t.title;$('#note').textContent=t.notes
 if(t.id==='footage'||t.id==='bench'){const link=el('a','','View reference');link.href='https://unsplash.com/photos/a-modern-bus-stop-with-shade-and-benches-S1IE4JfODFw';link.target='_blank';link.rel='noopener';$('#note').append(' ',link)}
 const links=$('#links');links.replaceChildren()
 for(const [title,items] of [['Requires',t.deps.map(id=>data.tasks.find(u=>u.id===id))],['Unlocks',data.tasks.filter(u=>u.deps.includes(t.id))]]){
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
 const img=$('img'),src='/'+variant+'/'+t.view+'.jpg'
 if(img.getAttribute('src')!==src)img.src=src
 img.alt=(variant==='candidate'?'After':'Before')+' · '+t.title
 if(recenter)home();draw()
}
function list(){
 const out=$('#list');out.replaceChildren()
 function item(t,e){
  const b=el('button','task '+(t.id===selected?'selected ':'')+(e?'event ':'')+(t.stage==='Running'?'running':''))
  b.innerHTML=badge(e?.stage||t.stage);const name=el('span','',t.title);name.append(el('small','',e?e.stage+' · '+e.note:[t.owner||'Open',t.held?'Blocked by prerequisite':t.ready?(t.pool==='community'?'Open to contributors':'Ready'):t.deps.length?(t.deps.length-t.waiting.length)+' of '+t.deps.length+(t.deps.length===1?' prerequisite':' prerequisites'):''].filter(Boolean).join(' · ')));b.append(name)
  b.onclick=()=>select(t);out.append(b)
 }
 if(tab==='activity'){for(let e of data.history)item(data.tasks.find(t=>t.id===e.id),e);return}
 for(let stage of statuses){
  const rows=data.tasks.filter(t=>t.stage===stage);if(!rows.length)continue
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
function update(d,live){
 data=d
 $('#live').textContent=live?'Live':'Offline';$('#live').className=live?'ok':''
 const running=d.tasks.filter(t=>t.stage==='Running').length
 $('#speed').innerHTML=icon(paths.agents,17)+(live?running+' / '+d.limit+' agents':'Offline')
 $('#meter').replaceChildren(el('strong','',live?running+' of '+d.limit+' agents running':'Reconnecting'),el('span','',d.tasks.filter(t=>t.ready).length+' ready · '+d.tasks.filter(t=>t.stage==='Pending'&&!t.ready).length+' waiting for prerequisites'))
 if(!d.tasks.some(t=>t.id===selected))selected=d.tasks[0]?.id
 const next=JSON.stringify([d.tasks,d.history[0]?.seq]);if(last===next)return
 last=next;$('#progress').textContent=d.tasks.filter(t=>t.stage==='Done').length+' of '+d.tasks.length+' done'
 list();showTask(false)
}
const play=$('.play')
if(location.hostname==='127.0.0.1'||location.hostname.startsWith('100.')){
 play.textContent='Play';play.href=location.protocol+'//'+location.hostname+':4187/'
}
async function refresh(){
 try{
  const response=await fetch('/board.json',{cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw Error()
  const d=await response.json();update(d,true);localStorage.worldBoard=JSON.stringify(d)
 }catch{if(data)update(data,false);else $('#live').textContent='Reconnecting'}
 finally{setTimeout(refresh,document.hidden?90000:10000)}
}
refresh()
const cvs=$('canvas'),ctx=cvs.getContext('2d'),origin=[44.204,-424.847]
let map,centre=origin,scale=3.55,drag
const target=()=>data?.tasks.find(t=>t.id===selected)?.view==='bench'?[53.27,-431.38]:origin
function home(){scale=innerWidth<=780?2.8:3.55;centre=target();draw()}
function draw(){
 if(!map||!cvs.clientWidth)return
 const w=cvs.clientWidth,h=cvs.clientHeight,d=Math.min(2,devicePixelRatio)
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
 const [x,y]=xy(target()),s=data?.tasks.find(t=>t.id===selected)?.view==='bench'?'Platform bench':'Platform 3',size=ctx.measureText(s).width
 ctx.font='600 14px Inter';const width=ctx.measureText(s).width+26
 ctx.fillStyle='#20262b';ctx.beginPath();ctx.roundRect(x-width/2,y-53,width,32,8);ctx.fill();ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(s,x,y-32)
 ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fillStyle='#ffda39';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#21282c';ctx.stroke()
}
function zoom(f,x=cvs.clientWidth/2,y=cvs.clientHeight/2){
 const n=Math.max(.22,Math.min(14,scale*f));centre=[centre[0]+(x-cvs.clientWidth/2)*(1/scale-1/n),centre[1]+(y-cvs.clientHeight/2)*(1/scale-1/n)];scale=n;draw()
}
$('#plus').onclick=()=>zoom(1.6);$('#minus').onclick=()=>zoom(1/1.6);$('#home').onclick=home
cvs.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)}
cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...centre]}
cvs.onpointermove=e=>{if(drag){centre=[drag[2]-(e.clientX-drag[0])/scale,drag[3]-(e.clientY-drag[1])/scale];draw()}}
cvs.onlostpointercapture=()=>drag=null
new ResizeObserver(draw).observe(cvs)
fetch('/map.json').then(r=>r.json()).then(m=>{map=m;for(let l of [...m.streets,...m.areas,...m.blocks]){const x=l.p.map(p=>p[0]),z=l.p.map(p=>p[1]);l.box=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}home()})
if(localStorage.worldBoard)update(JSON.parse(localStorage.worldBoard),false)
