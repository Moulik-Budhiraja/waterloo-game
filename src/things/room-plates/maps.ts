import {DataTexture,RedFormat,RGFormat,RGBAFormat,LinearFilter,LinearMipmapLinearFilter} from 'three'
import {bounds,local,type Pt,type Ring} from '../../geo.ts'
import {annex as renisonAnnex,renison} from '../../west-renison-plan.ts'
import {davisPit} from '../../davis-plan.ts'
import type {Room} from '../../room.ts'
import type {Mark} from './floor.ts'
import {projection,directory,samplePlan,type Entry} from './layout.ts'

export type Substitute='rectangle'|'rotated'|'first'|'last'|'department'|'washroom'|'stair'|'paper'
const quarter=Math.PI/2
const headings=['east','west','north']
// First branch from the entrance, facing into the lobby. In particular,
// approaching from the west reverses the turns at the two gallery mouths.
export function destinations(entrance:string,marks:Mark[]){
  const result:Entry[]=[]
  function add(name:string,number:string,turns:string[],level=1){
    const first=turns[headings.indexOf(entrance)]
    if(!first)throw Error('Unknown entrance '+entrance)
    result.push({id:name+number,level,name,number,first})
  }
  const north=['Right','Left','Left'],library=['Left','Right','Ahead']
  add('Library lower','1819',library,0)
  add('Davis Library','',library)
  add('Library lift','1819',library)
  add('Atrium','1800',['Ahead','Ahead','Ahead'])
  add('Concourse lift','1818',['Right','Left','Ahead'])
  for(const [number,name] of [['1301','Fishbowl'],['1302','Colloquium'],['1304','Theatre'],
    ['1350','Lecture hall'],['1351','Lecture hall'],['1934','Washroom'],['1935','Washroom'],
    ['1568','Meeting room'],['1566','Circulation']]){
    const room=(number==='1350'?marks.find(m=>m.key==='1842E-outer'):undefined)??marks.find(m=>m.text===number)
    if(number==='1350'&&room?.text==='')continue
    if(!room?.room)throw Error('No directory match '+number)
    add(name,room.text,number==='1350'?['Right','Left','Left']:number==='1351'?['Right','Left','Ahead']:
      number.startsWith('15')?library:north)
  }
  for(const m of marks){
    if(m.kind==='washroom'&&m.text.startsWith('192'))
      add(['1925','1926'].includes(m.text)?'All-gender WC':'Washroom',m.text,library)
    if(m.room&&m.text.startsWith('13')&&/^13(0[7-9]|1[0-6])$/.test(m.text))
      add(m.text==='1316'?'ICR Demonstration':'North corridor',m.text,north)
    if(m.room&&m.text.includes('Study Room'))add(m.text.replace('Quiet ',''),'',library)
  }
  return result
}

export type Font={cap:number,rows:Record<string,[number,string]>}
function painter(font:Font){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d',{willReadFrequently:true})!
  g.scale(1016/900,1016/720)
  g.translate(4*900/1016,4*720/1016)
  g.fillStyle='black';g.fillRect(-4,-4,910,730)
  g.lineJoin='round'
  // Use the game's measured Inter Bold outlines, with their actual
  // advances, counters and descenders. Matches the offline print checks.
  const paths=new Map<string,Path2D>()
  const measure=(s:string,cap:number)=>[...s].reduce((w,c)=>w+font.rows[c][0],0)*cap/font.cap
  function text(s:string,x:number,y:number,cap=10,fill='white',align:CanvasTextAlign='left'){
    const k=cap/font.cap,w=measure(s,cap)
    g.save()
    g.translate(x-(align==='center'?w/2:align==='right'?w:0),y+cap/2)
    g.scale(k,-k)
    g.fillStyle=fill
    for(const c of s){
      const [advance,outline]=font.rows[c]
      if(!paths.has(c))paths.set(c,new Path2D(outline))
      g.fill(paths.get(c)!)
      g.translate(advance,0)
    }
    g.restore()
  }
  function rect(x:number,y:number,w:number,h:number,colour:string){
    g.fillStyle=colour;g.fillRect(x,y,w,h)
  }
  function line(points:Ring,width=2,colour='white',closed=false,fill?:string){
    g.beginPath()
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
    if(closed)g.closePath()
    if(fill){g.fillStyle=fill;g.fill()}
    if(width){g.lineWidth=width;g.strokeStyle=colour;g.stroke()}
  }
  return {g,text,rect,line,measure}
}
type Page=ReturnType<typeof painter>
function list(page:Page,entries:Entry[],number:number,extra:string,code='DC'){
  const {rect,text,measure}=page
  const bank=directory(entries,measure)
  const rows=bank[number]
  if(!rows)throw Error('Missing directory panel')
  text(code,30,53,27)
  text('Directory',Math.max(103,54+measure(code,27)),53,23)
  text(extra,870,53,14,'white','right')
  rect(30,83,840,3,'white')
  for(const [i,row] of rows.entries()){
    const x=i<20?30:460,y=90+30*(i%20)
    if(i%2===0)rect(x,y,410,30,'#1a1a1a')
    row.forEach((cell,j)=>text(cell,x+[2,32,262,336][j],y+14,14))
  }
  return rows
}

// Common geometry in native floor metres. No image or tracing from the PDF.
// Each shared orientation is drawn only once. The marker is an independent
// vector anchored to the actual landing, never to the moving camera.
function drawPlan(p:Page,r:Room,angle:number,marks:Mark[],test=false){
  const {text,rect,line,g}=p
  const hall=marks.find(m=>m.key==='1842E-outer')?.text??'1350'
  const boxes:number[][]=[]
  const map=test?samplePlan(angle):projection(r.outer,marks[0].anchor,angle)
  const at=(pt:Pt):Pt=>{const [x,y]=map.point(pt);return [450+x,300-y]}
  if(test){
    line([[30,30],[870,30],[870,570],[30,570]],2,'white',true,'#1a1a1a')
    line([[450,300],[510,300],[510,270]],3)
    rect(503,263,14,14,'white')
  }else{
    line(r.outer.map(at),2,'white',true,'#888888')
    for(const hole of r.holes)line(hole.map(at),2,'white',true,'black')
    for(const side of [-1,1])line(davisPit(side).map(at),2,'white',true,'#363636')
    for(const room of r.plan.data.rooms){
      const ring=room.p.map(pt=>r.toRoom(pt))
      if(ring.length<3||ring.some(([x,z])=>z>34)||room.usage==='corridor'||room.name==='atrium')continue
      const [x,z,u,v]=bounds(ring)
      if(!r.inside((x+u)/2,(z+v)/2))continue
      line(ring.map(at),2,'#cccccc',true,room.usage==='lecture'?'#303030':'#1e1e1e')
    }
    // Dashed west hoarding. Never suggest a through route to MC.
    const closed:Ring=[[-40.799,-86],[-40.799,-76],[-65.4,-76],[-65.4,-86]]
    g.setLineDash([6,5]);line(closed.map(at),2,'white',true,'#141414');g.setLineDash([])
    for(const f of r.stairs.slice(0,2)){
      const [x,z]=r.toRoom(f.bottom),[u,v]=r.toRoom(f.top)
      line([[x,z-.8],[u,v-.8],[u,v+.8],[x,z+.8]].map(q=>at(q as Pt)),2,'white',true,'black')
    }
    // Reserve each annotation before printing. Use keyed symbols for tight
    // clusters and a common legend outside the plan.
    const discs=marks.filter(m=>m.kind==='plan'&&Math.abs(m.site.a-angle)<.01).map(({site:s})=>{
      const [x,y]=at(local(s.x,s.z,s.a,0,.9))
      return [x-10,y-10,20,20]
    })
    function label(pt:Pt,label:string,cap=10){
      const [x,y]=at(pt),w=Math.max(14,p.measure(label,cap)+5),h=14
      for(const [u,v] of [[0,0],[0,-20],[0,20],[-23,0],[23,0],[0,40],[0,-40],[-42,0],[42,0]]){
        const left=x+u-w/2,top=y+v-h/2
        if(left<26||left+w>874||top<19||top+h>582||
          [...discs,...boxes].some(([a,b,c,d])=>left<a+c+4&&a<left+w+4&&top<b+d+4&&b<top+h+4))continue
        if(u||v)line([[x,y],[x+u,y+v]],1.5)
        boxes.push([left,top,w,h])
        rect(left,top,w,h,'black')
        text(label,x+u,y+v,cap,'white','center')
        return
      }
      throw Error('Plan label collision '+label)
    }
    for(const m of marks.filter(m=>m.kind==='lift'))label(m.anchor,m.text==='1819'?'L2':'L1')
    for(const m of marks.filter(m=>m.kind==='stair'&&m.landing))label(m.anchor,'S')
    for(const pt of r.entrances)label(pt,'X')
    label([18,-78],'WC')
    label([-.22,18],'WC')
    label([48,-20],'WC')
    if(hall)label([55,-59.5],hall,12)
    label([-11,-59.5],'1351',12)
    label([21.7,-43],'Atrium',12)
    label([21,-56],'1301')
    label([16,-65],'1302')
    label([28,-68],'1304')
    label([22,8],'Library',12)
    label([23,-85],'1307 - 1316')
    label([-6,-18],'1540 - 1561')
    label([50,-30],'A - E')
    label([-50,-81],'Closed')
    // North relative to the panel's right/up axes, including DC yaw.
    const t=angle+r.yaw,x=808,y=123
    g.save();g.translate(x,y);g.rotate(t)
    line([[0,-28],[13,16],[0,8],[-13,16]],2,'white',true,'white')
    line([[0,-18],[9,12],[0,6]],0,'black',true,'black')
    g.restore()
    text('N',x,y+42,14,'white','center')
    text('DC',31,58,34)
    text('FLOOR',32,106,14)
    text('01',30,158,48)
    rect(31,201,91,3,'white')
    text('Main',32,230,13)
    text('level',32,254,13)
    text('S',768,335,14);text('Stairs',802,335,10)
    text('X',768,375,14);text('Exit',802,375,10)
    text('WC',763,416,10);text('Washroom',797,416,10)
  }
  rect(30,592,840,3,'white')
  for(const [i,[key,title,sub]] of [
    ['L1','Concourse lift','Levels 1 / 2 / 3'],['L2','Library lift','Main / Lower  -  Accessible'],
    ['DC','Lecture halls',hall?hall+' / 1351':'1351']].entries()){
    const x=30+i*290
    text(key,x,635,18)
    text(title,x+57,631,14)
    text(sub,x+57,666,10,'#cccccc')
  }
  // The red leader terminates immediately below this type block.
  text('You Are',30,454,15)
  text('Here',30,485,21)
  return boxes
}
export function artwork(r:Room,marks:Mark[],font:Font,fixture?:Substitute){
  const textures:DataTexture[]=[],annotations:number[][][]=[]
  const metadata:{page:number,rows:string[][]}[]=[]
  for(let layer=0;layer<2;layer++){
    const pixels=new Uint8Array(1024*1024*4)
    for(let i=0;i<4;i++){
      if(i===3&&!fixture)continue
      const p=painter(font)
      if(!layer)annotations[i]=drawPlan(p,r,[0,-quarter,quarter,fixture==='rotated'?quarter:0][i],marks,i===3)
      else if(i<3)metadata.push({page:i,rows:list(p,destinations(headings[i],marks),0,'Level 1   /   '+headings[i]+' entrance')})
      else if(fixture==='first'||fixture==='last'){
        const entries=Array.from({length:41},(_,j)=>({name:'Room '+String(j+1).padStart(2,'0'),level:1,
          first:'Right',number:String(1001+j),id:String(j)}))
        const page=fixture==='first'?0:1
        metadata.push({page:i,rows:list(p,entries,page,'Panel '+(page+1)+' / 2')})
      }
      const data=p.g.getImageData(0,0,1024,1024).data
      for(let k=0;k<data.length;k+=4)pixels[k+i]=data[k]
      p.g.canvas.width=p.g.canvas.height=0
    }
    const t=new DataTexture(pixels,1024,1024)
    t.generateMipmaps=true;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter
    t.needsUpdate=true
    textures.push(t)
  }
  return {textures,metadata,annotations}
}
// Try a direct leader first, then an elbow that clears every label.
function leader(disc:Pt,boxes:number[][]):Pt{
  const first:Pt=[135,511],end:Pt=[450+disc[0],300-disc[1]]
  function clear([x,y]:Pt,[u,v]:Pt){
    const steps=Math.ceil(Math.hypot(x-u,y-v)/2)
    for(let i=0;i<=steps;i++){
      const p=x+(u-x)*i/steps,q=y+(v-y)*i/steps
      if(boxes.some(([a,b,w,h])=>p>a-3&&p<a+w+3&&q>b-3&&q<b+h+3))return false
    }
    return true
  }
  const mid:Pt=[(first[0]+end[0])/2,(first[1]+end[1])/2]
  if(clear(first,end))return mid
  let best:Pt|undefined,cost=Infinity
  for(let d=0;d<=600;d+=12){
    for(const dir of [-1,1])for(const [u,v] of [[end[0]+d*dir,511],[135,end[1]+d*dir],[mid[0]+d*dir,mid[1]],[mid[0],mid[1]+d*dir]]){
      const distance=Math.hypot(u-first[0],v-first[1])+Math.hypot(u-end[0],v-end[1])
      if(distance<cost&&u>130&&u<751&&v>25&&v<580&&clear([u,v],end)&&clear(first,[u,v])){
        cost=distance;best=[u,v]
      }
    }
  }
  if(best)return best
  throw Error('No clear leader '+disc)
}
export function panelFace(r:Room,m:Mark,fixture?:Substitute,annotations:number[][][]=[]){
  if(m.kind==='directory')return {page:fixture?7:4+headings.indexOf(m.text)}
  const {x,z,a}=m.site,reader=local(x,z,a,0,.9)
  const map=fixture?samplePlan(fixture==='rotated'?quarter:0):projection(r.outer,reader,a)
  const {scale,width,height,disc}=map
  const page=fixture?3:Math.abs(a)<.1?0:a<0?1:2
  const elbow=leader(disc,annotations[page]??[])
  const base=[0,-quarter,quarter,a][page]
  const canonical=fixture?map:projection(r.outer,reader,base)
  // Undo the small off-axis wall angle for the shared linework only.
  const delta=a-base,k=canonical.scale/map.scale
  const rotation=[Math.cos(delta)*k,Math.sin(delta)*k]
  return {page,scale,width,height,disc,reader,elbow,rotation,branch:'branch' in map?map.branch:null}
}

// Share a channel per reader orientation, even across separate banks. Only
// architectural linework is printed. Unverified rooms get no invented paths.
// The Renison builder adds the detached lower east slab via its own
// inside() predicate, outside Room.outer and the standard annex list.
const annexes=(r:Room)=>r.l.b.id===renison&&r.level===0?[renisonAnnex]:r.annexes??[]
const orientation=(a:number)=>Math.round(Math.cos(a)*1e5)+','+Math.round(Math.sin(a)*1e5)
export function campusPlans(r:Room,marks:Mark[],font:Font,code:string){
  const plans=marks.filter(m=>m.kind==='plan')
  const directories=marks.filter(m=>m.kind==='directory')
  const axes=[...new Set(plans.map(m=>orientation(m.site.a)))]
  if(axes.length>4)throw Error('Plan orientation overflow '+code)
  const channels=axes.length<=1?1:axes.length<=2?2:4
  const bytes=new Uint8Array(channels*1024*1024)
  for(const [channel,key] of axes.entries()){
    const {g,text,line,rect}=painter(font)
    const {x,z,a}=plans.find(m=>orientation(m.site.a)===key)!.site
    const map=projection(r.outer,local(x,z,a,0,.9),a,annexes(r))
    const at=(p:Pt):Pt=>{const [u,v]=map.point(p);return [450+u,300-v]}
    for(const ring of [r.outer,...annexes(r)])line(ring.map(at),2,'white',true,'#242424')
    for(const hole of r.holes)line(hole.map(at),2,'#aaaaaa',true,'black')
    for(const [x1,z1,x2,z2,height] of r.marks){
      if(height<2.3)continue
      line([at(r.toRoom([x1,z1])),at(r.toRoom([x2,z2]))],2,'#a6a6a6')
    }
    const labels:number[][]=[]
    function pin(p:Pt,s:string){
      const [x,y]=at(p),w=8+s.length*10
      if(x-w/2<8||x+w/2>892||y<14||y>573||labels.some(([u,v,d])=>Math.abs(x-u)<(d+w)/2+4&&Math.abs(y-v)<23))return
      labels.push([x,y,w])
      rect(x-w/2,y-9,w,18,'#101010');text(s,x,y,10,'white','center')
    }
    for(const m of plans)if(m.text==='Stair')pin(m.anchor,'S')
    for(const e of r.elevators)if(e.stops.includes(r.level))pin(r.toRoom([e.x,e.z]),'L')
    for(const m of marks.filter(m=>m.kind==='exit'||m.kind==='stair'))pin(m.anchor,m.kind==='stair'?'S':m.text==='Exit'?'E':m.text)
    for(const m of marks.filter(m=>m.room))pin(m.anchor,m.text)
    const dx=Math.sin(r.yaw+a),dy=-Math.cos(r.yaw+a)
    line([[816,654],[816+dx*26,654+dy*26]],3)
    text('N',816+dx*42,654+dy*42,14,'white','center')
    text(code+'    /    Level '+r.level,30,630,22)
    text('You Are Here',30,672,15)
    text('L   Lift      S   Stair      E   Exit',382,632,14)
    text('Partial plan',382,672,12,'#cccccc')
    const data=g.getImageData(0,0,1024,1024).data
    for(let k=0;k<data.length;k+=4)bytes[k/4*channels+channel]=data[k]
    g.canvas.width=g.canvas.height=0
  }
  const texture=new DataTexture(bytes,1024,1024,channels===1?RedFormat:channels===2?RGFormat:RGBAFormat)
  texture.generateMipmaps=true;texture.minFilter=LinearMipmapLinearFilter;texture.magFilter=LinearFilter
  texture.needsUpdate=true
  const textures=[texture],metadata:{page:number,rows:string[][]}[]=[]
  if(directories.length){
    const channels=directories.length<=1?1:directories.length<=2?2:4
    const data=new Uint8Array(1024*1024*channels)
    directories.forEach((m,i)=>{
      const p=painter(font)
      metadata.push({page:i,rows:list(p,m.face!.entries!,0,'Level '+r.level+'   /   Selected destinations',code)})
      const pixels=p.g.getImageData(0,0,1024,1024).data
      for(let j=0;j<pixels.length;j+=4)data[j/4*channels+i]=pixels[j]
      p.g.canvas.width=p.g.canvas.height=0
    })
    const board=new DataTexture(data,1024,1024,channels===1?RedFormat:channels===2?RGFormat:RGBAFormat)
    board.generateMipmaps=true;board.minFilter=LinearMipmapLinearFilter;board.magFilter=LinearFilter
    board.needsUpdate=true
    textures.push(board)
  }
  return {textures,metadata,annotations:[]}
}
export function campusPanel(r:Room,m:Mark,marks:Mark[]):ReturnType<typeof panelFace>{
  if(m.kind==='directory')return {page:4+marks.filter(v=>v.kind==='directory').indexOf(m)}
  const {x,z,a}=m.site,reader=local(x,z,a,0,.9)
  const {scale,width,height,disc}=projection(r.outer,reader,a,annexes(r))
  const axes=[...new Set(marks.filter(m=>m.kind==='plan').map(m=>orientation(m.site.a)))]
  // Pages 8..11 use the campus legend below the drawing.
  return {page:8+axes.indexOf(orientation(a)),scale,width,height,disc,reader,
    elbow:[450+disc[0],580],rotation:[1,0],branch:null}
}
