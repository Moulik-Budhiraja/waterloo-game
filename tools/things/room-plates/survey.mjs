// Run only against the private room draft. The model pass reads actual frames,
// not the population of the sign atlas. Coordinates stay in Room's local frame.
import {local} from '../../../src/geo.ts'
import {openings} from '../../../src/joints.ts'
import {candidates,thresholds,openings as surveyed,identified,frames,westFrames} from '../../../src/things/room-plates/inventory.ts'
import {stamp,checkLink} from '../../../src/things/room-plates/campus.ts'
import {site} from '../../../src/things/room-plates/floor.ts'
import {fixedSurface,bearing,overlaps,returns} from '../../../src/things/room-plates/support.ts'
import {turn,directory} from '../../../src/things/room-plates/layout.ts'
import {layout} from '../../../src/things/room-plates/print.ts'
import {readFileSync} from 'node:fs'
import {navigation} from '../../../tests/world.mjs'
const glyphs=JSON.parse(readFileSync('public/assets/things/room-plates/glyphs.json'))
const font=JSON.parse(readFileSync('public/assets/things/room-plates/inter.json'))
const measure=(s,cap)=>[...s].reduce((w,c)=>w+font.rows[c][0]*cap/font.cap,0)
const mm=n=>Math.round(n*1000)
const point=(x,z)=>[mm(x),mm(z)].join(',')
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const legalFunction=/^(study( room| lounge| [0-9]+)?|silent study|quiet study|group study|games( lounge)?|chapel|reading room|small gym|pool|studio [12]|office|laundry|watcard laundry|reception|voice studio|piano studio|practice|music library|electronic music|teaching|ensemble|dining room|prayer room|fireplace lounge|meeting room|seminar room|language lab|fitness centre|climbing wall|great hall|archive reading|lockers|arena|change rooms|third floor lounge)$/i

// Keep an audit row even when neither the sheet nor the model has a label.
// A pair of closed leaves sharing one jamb is a single span.
export function model(r){
  const lobbies=[],landings=[],seen=[],entries=candidates.get(r)??[],records=[]
  const labels=entries.filter(e=>e.role==='plate'||e.role==='label'&&e.width<=.41&&/^(?:[A-Z0-9]+ )?\d{3,5}[A-Z]?$/.test(e.text))
  for(const e of thresholds.get(r)??[]){
    if(seen.some(q=>q.origin===e.origin&&d(q,e)<.02&&Math.cos(q.a-e.a)>.99))continue
    seen.push({...e})
  }
  const frames=[]
  for(const t of seen){
    if(t.origin==='cad'){
      const twin=frames.find(q=>q.origin==='cad'&&q.a===t.a&&q.hinge*t.hinge<0&&q.width<1.4&&t.width<1.4&&
        Math.abs(d(t,q)-(t.width+q.width)/2)<.055&&Math.abs((t.x-q.x)*Math.sin(q.a)+(t.z-q.z)*Math.cos(q.a))<.02)
      if(twin){
        twin.x=(t.x+twin.x)/2;twin.z=(t.z+twin.z)/2;twin.width+=t.width;twin.hinge=0
        continue
      }
    }
    frames.push(t)
  }
  // An E2 teaching-space doorway is also represented in the CAD panels.
  // Keep its authored caption and the physically measured frame width.
  for(const lecture of frames.filter(t=>t.origin==='lecture')){
    const cad=frames.find(t=>t.origin==='cad'&&d(lecture,t)<.26)
    if(cad){lecture.width=cad.width;frames.splice(frames.indexOf(cad),1)}
  }
  const matched=new Set()
  for(const t of frames){
    const near=labels.filter(l=>{
      if(t.caption&&l.text!==t.caption)return false
      if(!t.caption&&t.origin!=='cad')return false
      const [u,v]=local(0,0,-t.a,l.x-t.x,l.z-t.z)
      return Math.abs(v)<.32&&Math.abs(u)<(t.caption?1.05:t.width/2+.49)&&
        (t.caption?Math.cos(l.yaw-t.a)>.999:Math.abs(Math.cos(l.yaw-t.a))>.999)
    })
    const label=near.length===1?near[0]:null
    if(label)matched.add(label)
    const a=label?.yaw??t.a,caption=t.caption||label?.text
    const key=t.origin+'@'+point(t.x,t.z)+','+mm(a)
    records.push({key,t:{...t,a0:t.a,a},caption,label,kind:'room'})
  }
  for(const door of openings(r.l,r.level)){
    const [x,z]=r.toRoom([door.x,door.z]),a=door.yaw+Math.PI-r.yaw
    if(r.ground&&door.label==='EXIT'&&door.official&&!lobbies.some(o=>d(o.t,{x,z})<4&&Math.cos(o.t.a-a)>.95)){
      lobbies.push({key:'lobby@'+point(x,z),kind:'directory',caption:'Directory',t:{x,z,a,y:door.y-r.y}})
    }
    const peer=r.plan.paths.find(p=>p.ends.includes(door))
    const key=(door.label==='EXIT'?'exit':'link')+'@'+point(x,z)
    records.push({key,t:{x,z,a,width:door.w,y:door.y-r.y},kind:'exit',caption:door.label==='EXIT'?'Exit':door.caption||door.label})
    if(peer)records.push({key:'paper-'+key,t:{x,z,a,width:door.w,y:door.y-r.y},kind:'paper',link:peer.line.name,
      caption:door.caption,side:r.l.b.ref,turn:'straight'})
  }
  for(const e of r.elevators.filter(e=>e.stops.includes(r.level))){
    const [x,z]=r.toRoom([e.x,e.z]),a=e.angle-r.yaw
    const key='bank@'+point(x,z)
    const t={x,z,a,width:1.6,y:0}
    records.push({key,t,caption:'Lift',kind:'lift'},{key:'plan-'+key,t,caption:'Lift',kind:'plan'})
  }
  // A modelled inter-storey flight can have a mid-landing and an
  // adjoining return. Only count the ends at finished floor elevation.
  for(const s of r.stairs){
    if(s.rise<1||s.lower===(s.upper??s.lower+1))continue
    const bottom=Math.abs(s.y-r.y)<.055,top=Math.abs(s.y+s.rise-r.y)<.055
    if(!bottom&&!top)continue
    const [x,z]=r.toRoom(bottom?s.bottom:s.top),[u,v]=r.toRoom(bottom?s.top:s.bottom)
    const a=Math.atan2(x-u,z-v),p=local(x,z,a,0,.72)
    if(!r.inside(...p)||r.barriers.blocked(...position(r,p),.27,1.56))continue
    if(landings.some(o=>d(o.t,{x,z})<=Math.max(1.8,s.width+.24)&&Math.cos(o.t.a-a)>.9))continue
    landings.push({key:'plan-stair@'+point(x,z),kind:'plan',caption:'Stair',t:{x,z,a,y:0}})
  }
  records.push(...landings,...lobbies)
  if(r.l.b.ref==='EIT'&&r.level===2)records.unshift({key:'physics-offices-north-lift',kind:'paper',link:'EIT-DC',
    side:'PHY',caption:'To the Davis Centre',via:'Lift to Level 3',turn:'right',t:{x:-21.75,z:75.56,a:0},
    fixed:site(-21.75,74.7625,0,.279,.216)})
  return {records,labels,unassigned:labels.filter(l=>!matched.has(l)).map(stamp)}
}

// Independently enumerate the DC construction log and fitted landing schedule.
// Duplicate OSM contacts on two edges describe one physical opening.
export function davisExpected(r){
  const keys=[],points=[]
  for(const e of surveyed.get(r)??[]){
    if(!identified(e)||points.some(o=>o.ref===e.ref&&o.name===e.name&&d(e,o)<.02))continue
    points.push(e)
    keys.push((e.ref??e.name)+'@'+e.x.toFixed(2)+','+e.z.toFixed(2))
  }
  for(const [number,x,z] of [['1925',-.206,17.226],['1926',-.206,18.894],['1927',-.202,20.853],
    ['1920',47.304,-21.219],['1921',48.955,-21.208],['1809',.648,30.454],['1810',43.942,30.571]]){
    const e=surveyed.get(r).find(o=>!o.ref&&!o.name&&d(o,{x,z})<.005)
    if(e)keys.push(number+'@'+e.x.toFixed(2)+','+e.z.toFixed(2))
  }
  for(const e of r.elevators){
    const ref={Library:'1819',Concourse:'1818'}[e.name]
    keys.push('lift-'+ref,'plan-'+ref)
  }
  for(const ref of ['1805','1806','1841A','1841B','1842A','1842B'])keys.push('stair-'+ref,'plan-'+ref)
  for(const id of ['east','west','north'])keys.push('directory-'+id,'exit-'+id)
  return [...keys,'library-west','library-east',...[...frames,...westFrames].map(f=>f.opening)]
}

function position(r,p){
  const [x,z]=r.world(...p)
  return [x,r.y+.14,z]
}
function findSite(r,o,prior){
  const {t,kind}=o
  const valid=s=>!prior.some(f=>overlaps(s,f.site))&&bearing(r,s)
  if(o.fixed)return valid(o.fixed)?o.fixed:null
  const {x,z,a,width}=t
  const [w,h]=kind==='paper'?[.279,.216]:kind==='plan'||kind==='directory'?[.9,.72]:[.24,.122]
  const panel=kind==='plan'||kind==='directory'
  const accept=(u,v,yaw)=>{
    const p=fixedSurface(r,u,v,yaw,.4)
    if(!p)return
    const s=site(...p,yaw,w,h)
    if(valid(s))return s
  }
  function nearby(anchor,radius){
    for(const s of returns(r,anchor,radius,w,h)){
      const [u,v]=local(0,0,-a,s.x-x,s.z-z)
      if(kind==='paper'||kind==='exit'){
        if(v<.08||Math.hypot(u,v)>2||Math.cos(a-s.a)<-.001)continue
      }
      const reader=local(s.x,s.z,s.a,0,.9)
      if(Math.hypot(reader[0]-anchor[0],reader[1]-anchor[1])>radius||!valid(s))continue
      let clear=true
      for(let j=1;j<10;j++){
        const [east,south]=r.world(anchor[0]+(reader[0]-anchor[0])*j/10,anchor[1]+(reader[1]-anchor[1])*j/10)
        if(r.barriers.blocked(east,r.y+.14,south,.27,1.56)){clear=false;break}
      }
      if(clear)return s
    }
  }
  if(kind==='directory'||o.caption==='Stair'){
    const anchor=local(x,z,a,0,.72)
    return nearby(anchor,2.22)
  }
  if(kind==='paper'||kind==='exit')return nearby(local(x,z,a,0,.96),1.98)
  if(kind==='lift'||kind==='plan'){
    // Return of a standard shaft, or the fixed cheek by its doors.
    for(const side of [1,-1])for(const span of [1.36,2.8]){
      for(const depth of (panel?[2.53,2.28,2.05,1.9,1.68,1.51,1.25]:[1.8,2.06,2.41,2.68])){
        const p=local(x,z,a,side*span,-depth)
        if(Math.hypot(p[0]-x,p[1]-z)>3)continue
        const s=accept(...p,a+side*Math.PI/2)
        if(s)return s
      }
    }
    return nearby([x,z],panel?2.52:1.87)
  }
  const latch=t.hinge?Math.sign(-t.hinge*Math.cos(t.a-(t.a0??t.a))):1
  for(const sign of [latch,-latch])for(let gap=150;gap<=600;gap+=10){
    const p=local(x,z,a,sign*(width/2+.0465+w/2+gap/1000),0)
    const s=accept(...p,a)
    if(s)return s
  }
  if(t.origin==='divider'){
    for(const side of [latch,-latch]){
      const s=site(...local(x,z,a,side*(width/2+.095),.1045),a,.24,.122,-side*.095)
      if(valid(s))return s
    }
  }
}

// Trace the first walking branch from the directory reader on the same
// floor. No public route is inferred for a locked office or another floor.
function listings(r,nav,s,faces){
  const {cell,point,mask,w}=nav,start=cell(...local(s.x,s.z,s.a,0,.9))
  if(mask[start]<=0)return []
  const queue=[start],parent=new Int32Array(mask.length).fill(-1)
  parent[start]=start
  for(let k=0;k<queue.length;k++){
    const i=queue[k]
    for(const j of [i+1,i-1,i-w,i+w])if(mask[j]===mask[start]&&parent[j]===-1){
      parent[j]=i;queue.push(j)
    }
  }
  const result=[]
  for(const f of faces){
    if(!f.numbered&&f.kind!=='lift'&&f.kind!=='stair'&&f.kind!=='room')continue
    const [x,z]=local(f.site.x,f.site.z,f.site.a,0,.9)
    let dest=cell(x,z)
    if(parent[dest]<0)continue
    const trail=[]
    while(dest!==start){trail.push(dest);dest=parent[dest]}
    if(trail.length<2)continue
    const [u,v]=point(trail[Math.max(0,trail.length-8)]),[X,Z]=point(start)
    const [right,back]=local(0,0,-s.a,u-X,v-Z)
    const first={left:'Left',right:'Right',straight:'Ahead','u-left':'Back','u-right':'Back'}[turn(Math.atan2(right,-back)*180/Math.PI)]
    const name=f.numbered?'Room':f.kind==='stair'?'Stair':f.text
    const number=f.numbered||f.kind==='stair'?f.text:''
    if(result.some(o=>o.number===number&&o.name===name&&o.first===first))continue
    const row={id:f.key,name,number,level:r.level,first}
    try{if(directory([row],measure).length===1)result.push(row)}catch{ /* unsplittable owner string */ }
  }
  return directory(result,measure).length===1?result:[]
}
export function fit(r,b,h,source){
  let nav
  const faces=[],errors=[],used=new Set()
  for(const o of source.records){
    const {key,t,kind,caption,link,turn,side,via,label}=o
    const gap=reason=>errors.push([key,reason])
    if(!caption){gap('unidentified');continue}
    if(Math.abs(t.y)>.01){gap('split datum');continue}
    let text=caption,numbered=false,role=kind
    if(kind==='room'){
      if(!label){gap('no unique printed approach');continue}
      if(used.has(label)||source.records.filter(x=>x.label===label).length!==1){gap('shared caption');continue}
      const raw=caption.startsWith(b.code+' ')?caption.slice(b.code.length+1):caption
      const found=h.find(raw,r.level)
      if(found.status==='found'&&found.record.number===raw&&found.record.parent===b.id){
        text=raw;numbered=true
      }else if(/^STAIR \d+[A-Z]?$/.test(caption)){role='stair';text=caption.slice(6)}
      else if(!legalFunction.test(caption)){gap('unresolved identity');continue}
      try{layout(text,c=>glyphs[c][0],role==='stair')}catch{gap('lettering');continue}
    }
    const f={key,kind:role,anchor:[t.x,t.z],text,side,link,turn,via,numbered:numbered||undefined}
    if(link&&!checkLink(r,f)){gap('no through route');continue}
    if(!text.match(/^[ -~]+$/)){gap('unsupported glyph');continue}
    const s=findSite(r,o,faces)
    if(!s){gap('no supported site');continue}
    if(kind==='directory'){
      if(['PSE','SLC','PAC'].includes(r.l.b.ref)){gap('existing kiosk');continue}
      nav??=navigation(r,.3)
      f.entries=listings(r,nav,s,faces)
      if(!f.entries.length||faces.filter(v=>v.kind==='directory').length>=4){gap('no complete directory bank');continue}
    }
    if(kind==='plan'){
      const axes=faces.filter(v=>v.kind==='plan').map(v=>v.site.a)
      if(new Set([...axes,s.a].map(a=>[Math.round(Math.sin(a)*1e5),Math.round(Math.cos(a)*1e5)].join())).size>4){
        gap('additional plan channel required');continue
      }
    }
    if(label){f.replace=stamp(label);used.add(label)}
    faces.push({...f,site:s})
  }
  return {faces,errors}
}

export function checkRoute(rooms){
  const legs=[]
  for(const [code,n,points] of [
    ['EIT',2,[[-38.9,113.43],[-21.52,96.4],[-22,86],[-21.75,75.6625],[-19.02,71.979]]],
    ['EIT',3,[[-19.02,71.979],[.7,90.145]]],['CIM',2,[[22,82.008],[37.305,58.7]]],['DC',2,[[37.095,32.5]]]
  ]){
    const r=rooms(code,n)
    const nav=navigation(r,.2),cells=points.map(pt=>nav.component(pt,.45))
    if(cells[0]<1||new Set(cells).size!==1)throw Error('Broken route '+code+' '+n+' '+cells)
    legs.push({code,n,points,cells})
  }
  return legs
}
