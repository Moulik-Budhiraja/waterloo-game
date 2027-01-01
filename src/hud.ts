import {mounted,layoutCode,localLabel} from './things/campus-building-registry/presentation.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {copy,fixed,english,phrase,revision,scale} from './things/localized-text-system/screen.ts'
import {CENTER,RADIUS,edgeRadius,insideWorld,PARK_REACH,clamp,midpoint,distSq,type Pt,type Ring} from './geo.ts'
import {mapAreas,type Campus} from './data.ts'
import type {Plan} from './layout.ts'
import type {Room} from './room.ts'
import type {Portal} from './links.ts'
import {onStair,stairLength,type Walker} from './physics.ts'
export const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
export type Destination={label:string,text?:Reference,x:number,z:number,yaw:number,pitch:number}
function destination(text:Reference){return {text,label:english(text)}}
const location=(name:string)=>ref('map.location.name',{name:literal(name)})
// Keep localized proper names where the catalogue still matches the registry.
function campusDestination(key:Parameters<typeof mounted>[0],translation?:Reference){
  const name=mounted(key).short
  return destination(translation&&english(translation)===name?translation:location(name))
}
export const places:Destination[]=[
  {...campusDestination('arts-quad',fixed('map.location.quad')),x:57.8,z:58.1,yaw:1.438,pitch:.084},
  {...destination(fixed('map.location.shops')),x:268.4,z:-239.2,yaw:.534,pitch:.069},
  {...campusDestination('PSE'),x:161.3,z:-371.445,yaw:-3.427,pitch:.024},
  {...campusDestination('DC',fixed('map.location.davis')),x:21.41,z:-319.976,yaw:1.833,pitch:-.112},
  {...campusDestination('SLC',fixed('map.location.student')),x:-240.469,z:-259.437,yaw:1.801,pitch:-.074},
  {...campusDestination('laurel-creek',fixed('map.location.creek')),x:-217,z:-25.8,yaw:-1.76,pitch:.31},
  {...destination(fixed('map.location.park')),x:839.99,z:336.23,yaw:.71057,pitch:.093},
  {...campusDestination('WFF',fixed('map.location.field')),x:-630.98,z:-460.478,yaw:.10777,pitch:-.013},
  {...destination(fixed('map.location.lake')),x:1087.094,z:376.925,yaw:-2.77439,pitch:.07},
  {...destination(fixed('map.location.perimeter')),x:1219.8,z:505.07,yaw:1.353,pitch:-.167}
]
const atlasWidth=2*(RADIUS+PARK_REACH+167),mapWidth=2949,mapShift=117
const outline:Ring=[]
for(let i=0;i<512;){
  const a=i*Math.PI/256,x=Math.cos(a),z=Math.sin(a)
  const r=edgeRadius(CENTER[0]+x,CENTER[1]+z)
  outline.push([r*x,r*z])
  // Resolve the short curves along Albert and Bricker without adding points elsewhere.
  i+=(i>=18&&i<25)||(i>=491&&i<496) ? .125 : 1
}
const ink='#1c2928',yellow='#ffcf36'
const innerRadius=Math.sqrt(Math.min(...outline.map((point,i)=>distSq(0,0,point,outline[(i+1)%outline.length]))))
type Label={p:Pt,text:string}
function sameLabels(a:Label[],b:Label[]){
  if(a.length!==b.length)return false
  for(let i=0;i<a.length;i++){
    const {text,p}=a[i],old=b[i]
    if(text!==old.text||p[0]!==old.p[0]||p[1]!==old.p[1])return false
  }
  return true
}
type Marker={x:number,z:number}
function connects(r:Room,e:Portal){
  return r.l===e.owner&&r.level===e.level||!!r.joined&&r.joined.l===e.owner&&r.joined.level===e.level
}
function nearest(floors:Room[],p:Walker,items:(room:Room)=>Marker[]|undefined){
  let best:Marker|undefined,distance=Infinity
  for(const floor of floors){
    const markers=items(floor)
    if(!markers)continue
    for(const marker of markers){
      const d=Math.hypot(marker.x-p.x,marker.z-p.z)
      if(d<distance){distance=d;best=marker}
    }
  }
  return best
}
// Room fitting and passage streaming can edit existing arrays in place.
// Compare and update one flat snapshot, without rebuilding polygons or labels.
function sameInterior(previous:unknown[],r:Room,onBridge:boolean){
  let i=0,same=true
  function check(value:unknown){
    if(previous[i]!==value){previous[i]=value;same=false}
    i++
  }
  function ring(points:Ring){
    check(points.length)
    for(const p of points){check(p[0]);check(p[1])}
  }
  function markers(items:Marker[]){
    check(items.length)
    for(const m of items){check(m.x);check(m.z)}
  }
  function floor(q:Room){
    check(q);check(q.l);check(q.level);check(q.world);check(q.origin?.[0]);check(q.origin?.[1]);check(q.yaw)
    ring(q.outer)
    check(q.annexes?.length)
    if(q.annexes)for(const wing of q.annexes)ring(wing)
    check(q.holes.length)
    for(const hole of q.holes)ring(hole)
    check(q.marks.length)
    for(const m of q.marks){check(m[0]);check(m[1]);check(m[2]);check(m[3]);check(m[4])}
    check(q.stairs.length)
    for(const {bottom,top,width,arc} of q.stairs){
      check(bottom[0]);check(bottom[1]);check(top[0]);check(top[1]);check(width);check(!!arc)
      if(arc){check(arc.center[0]);check(arc.center[1]);check(arc.radius);check(arc.start);check(arc.sweep)}
    }
    if(!onBridge){
      check(q.ground)
      if(q.ground)markers(q.l.doors)
      markers(q.elevators)
    }
  }
  check(onBridge);check(!!r.l.b.shop);check(r.joined)
  floor(r)
  if(r.joined)floor(r.joined)
  for(const path of r.plan.paths){
    if(!path.ends.some(e=>connects(r,e)))continue
    check(path.width);ring(path.points)
    for(const e of path.ends){check(e.owner);check(e.level);check(e.x);check(e.z);check(e.caption??e.label)}
  }
  if(i!==previous.length){previous.length=i;same=false}
  return same
}
export function line(g:CanvasRenderingContext2D,p:Ring,closed=false) {
  g.beginPath();g.moveTo(p[0][0],p[0][1])
  for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
  if(closed)g.closePath()
}
function drawMap(c:HTMLCanvasElement,data:Campus){
  const g=c.getContext('2d')!
  g.fillStyle=ink;g.fillRect(0,0,c.width,c.height)
  g.translate(c.width/2,c.height/2)
  g.scale(c.width/atlasWidth,c.height/atlasWidth)
  g.translate(-CENTER[0],-CENTER[1])
  g.lineCap='round';g.lineJoin='round'
  for(const a of mapAreas(data)){
    if(a.type==='district')continue
    g.fillStyle=({grass:'#31443a',wood:'#385041',pitch:'#374e41',parking:'#2b3938',water:'#3c6c78'} as Record<string,string>)[a.type]||'#273737'
    line(g,a.p,true);g.fill()
  }
  for(const s of data.streets){
    if(['fence','hedge','retaining_wall'].includes(s.type))continue
    g.strokeStyle=({stream:'#50808a',rail:'#808682',road:'#818880',service:'#56635f',aisle:'#3e4e49'} as Record<string,string>)[s.type]||'#596c64'
    g.lineWidth=Math.max(1,s.w*(s.type==='road'?.81:.73))
    line(g,s.p);g.stroke()
  }
  for(const b of data.blocks){
    if(b.lifted&&b.ref!=='M4')continue
    line(g,b.p,true);g.fillStyle=b.visit?'#97a29b':'#657672';g.fill()
    g.lineWidth=1;g.strokeStyle=ink;g.stroke()
  }
}
function cursor(g:CanvasRenderingContext2D,angle:number,s:number){
  g.save();g.rotate(angle);g.scale(s,s)
  line(g,[[0,-12],[10,10],[0,6],[-10,10]],true)
  g.strokeStyle='#101a1e';g.lineWidth=2.4;g.lineJoin='round';g.stroke();g.fillStyle=yellow;g.fill();g.restore()
}
export class Hud {
  lift?:import('./lift.ts').LiftPanel
  ui?:import('./things/ui-framework/index.ts').Diagnostics
  recordInput?:(kind:string)=>void
  atlas=document.createElement('canvas')
  mini=el<HTMLCanvasElement>('mini')
  chart=el('chart')
  full=el<HTMLCanvasElement>('full')
  name=document.querySelector('h1')!
  labels:Label[]=[]
  cam=0
  paused=false
  title=''
  active=0
  data:Campus
  feedback?:import('./things/ui-framework/index.ts').Ui['feedback']
  private marked?:string
  mapEvent?:(event:'open'|'close'|'weather'|'back'|'clear'|'pin'|'travel'|'failed'|'cancel')=>void
  private pinGeneration=0
  private pinText?:[Reference,Reference]
  private targets:{row:HTMLButtonElement,pin:HTMLButtonElement,text:Reference}[]=[]
  private metres=200
  private titleRevision=-1
  private titleText?:Reference
  private radar?:{p:Walker,room?:Room,onBridge:boolean}
  private interior:unknown[]=[]
  private radarFrame?:{x:number,z:number,yaw:number,span:number,labels?:Label[],version:number,size:number,lang?:string,
    context:CanvasRenderingContext2D,width:number,height:number,atlas:HTMLCanvasElement,sourceWidth:number,sourceHeight:number,
    fonts?:Promise<FontFaceSet>}
  private canvasChanges?:MutationObserver
  controlsText?:()=>void
  private writePin(){
    if(!this.pinText)return
    const [meta,name]=this.pinText.map(phrase)
    if(el('pinMeta').textContent!==meta)el('pinMeta').textContent=meta
    if(el('pinName').textContent!==name)el('pinName').textContent=name
  }
  rejectPin(){
    this.pinText=[fixed('map.pin.retry'),fixed('map.pin.stale')]
    this.writePin()
  }
  private writeTitle(){
    const title=phrase(this.titleText??location(this.title))
    this.name.textContent=el('overlay').hidden?title:copy('map.page.title')
    this.titleRevision=revision()
    const description=phrase(ref(this.radar?.room?'map.radar.indoors':'map.radar.outdoors',{place:literal(title)}))
    // Icon layers own the button's aria-describedby, which takes precedence
    // over aria-description. Keep the orientation on the visible place too.
    el('map').setAttribute('aria-description',description)
    if(el('overlay').hidden)this.name.setAttribute('aria-description',description)
    else this.name.removeAttribute('aria-description')
  }
  refreshText(){
    for(const {row,pin,text} of this.targets){
      const label=phrase(text)
      if(row.lastChild!.nodeValue!==label)row.lastChild!.nodeValue=label
      row.ariaLabel=pin.title=pin.ariaLabel=label
    }
    el('scale').textContent=phrase(ref('map.page.scale',{metres:this.metres}))
    this.writePin()
    if(this.radar){
      this.writeTitle()
      const {p,room,onBridge}=this.radar
      this.radarFrame=undefined
      this.drawRadar(p,this.cam,room,onBridge)
    }
    this.lift?.refreshText()
    this.controlsText?.()
  }
  mark?:(x:number,z:number)=>(Destination&{offset:number})|undefined
  preview?:<T>(target:Pt,query:()=>T)=>Promise<T|undefined>
  clearPin(){
    this.marked=undefined
    this.pinGeneration++
    this.pinText=undefined
    el('pin').hidden=el('pinTravel').hidden=true
    el('conditions').hidden=false
    el('depart').onclick=null
  }
  private permitted:()=>boolean
  private teleport:(i:number,destination?:Destination)=>void
  campusLabels(plan?:Plan){
    const labels:Label[]=[]
    for(const b of this.data.blocks){
      if(!b.ref||b.ref.length>=5||b.lifted&&b.ref!=='M4')continue
      const record=plan&&localLabel(plan,b)
      labels.push({p:midpoint(b.p),text:record?.code??layoutCode(b.ref)})
    }
    if(!sameLabels(labels,this.labels))this.labels=labels
  }
  constructor(data:Campus,teleport:(i:number,destination?:Destination)=>void,show:()=>void,permitted=()=>true,mapBlocks=data.blocks,mobile=false) {
    this.permitted=permitted
    this.teleport=teleport
    this.data=data
    this.atlas.width=this.atlas.height=mobile?2048:4096
    drawMap(this.atlas,{...data,blocks:mapBlocks})
    // Assigning the same backing dimensions also clears a canvas.
    const reset=()=>{this.radarFrame=undefined}
    if(typeof MutationObserver!=='undefined')this.canvasChanges=new MutationObserver(reset)
    for(const canvas of [this.mini,this.atlas]){
      canvas.addEventListener('contextrestored',reset)
      this.canvasChanges?.observe(canvas,{attributes:true,attributeFilter:['width','height']})
    }
    this.campusLabels()
    el('pause').onclick=el('map').onclick=el('resume').onclick=show
    el('clearPin').onclick=()=>{if(permitted()){this.clearPin();this.mapEvent?.('clear')}}
    this.full.onclick=e=>this.dropPin(e.clientX,e.clientY)
    for(const [i,v] of places.entries()){
      const row=document.createElement('button'),pin=document.createElement('button')
      const digit=(i+1)%10
      const num=document.createElement('span')
      num.className='num';num.textContent=String(digit);num.setAttribute('aria-hidden','true')
      row.append(num,document.createTextNode(v.label))
      this.targets.push({row,pin,text:v.text??location(v.label)})
      row.dataset.place=pin.dataset.place=String(i)
      row.ariaLabel=v.label
      pin.className='num';pin.textContent=String(digit);pin.title=v.label;pin.ariaLabel=v.label;pin.tabIndex=-1
      pin.style.left=(50+100*(v.x-CENTER[0]-mapShift)/mapWidth)+'%'
      pin.style.top=(50+100*(v.z-CENTER[1])/mapWidth)+'%'
      row.onmouseenter=pin.onmouseenter=pin.onfocus=row.onfocus=()=>this.highlight(i)
      row.onclick=pin.onclick=()=>permitted()&&teleport(i)
      document.querySelector('nav')!.append(row);this.chart.append(pin)
    }
  }
  cancelPreview(){this.pinGeneration++}
  async dropPin(clientX:number,clientY:number){
    if(!this.permitted()||!el('weather').hidden)return
    const r=this.full.getBoundingClientRect()
    if(!r.width||!r.height)return
    const x=CENTER[0]+mapShift+((clientX-r.left)/r.width-.5)*mapWidth
    const z=CENTER[1]+((clientY-r.top)/r.height-.5)*mapWidth
    const generation=++this.pinGeneration,pin=el('pin')
    el('depart').hidden=true
    el('depart').onclick=null
    const mark=()=>this.mark?.(x,z)
    const q=this.preview?await this.preview([x,z],mark).catch(e=>{if(e.name!=='AbortError')console.error(e)}):mark()
    if(!this.permitted()||generation!==this.pinGeneration||!el('weather').hidden||el('overlay').inert)return
    pin.hidden=!q
    el('conditions').hidden=true
    el('pinTravel').hidden=false
    el('depart').hidden=!q
    el('depart').onclick=q?()=>this.permitted()&&generation===this.pinGeneration&&this.teleport(-1,q):null
    this.pinText=q?[q.offset?ref('map.pin.offset',{metres:q.offset}):fixed('map.pin.dropped'),q.text??location(q.label)]:
      [fixed('map.pin.retry'),fixed(insideWorld(x,z)?'map.pin.blocked':'map.pin.outside')]
    this.writePin()
    const key=q&&JSON.stringify([q.x,q.z])
    if(!q||key!==this.marked)this.feedback?.('map','pin',q?'waypoint':'error')
    this.marked=key||undefined
    this.mapEvent?.('pin')
    if(!q)return
    pin.style.left=50+100*(q.x-CENTER[0]-mapShift)/mapWidth+'%'
    pin.style.top=50+100*(q.z-CENTER[1])/mapWidth+'%'
    this.orientPin()
  }
  highlight(i:number) {
    this.active=i
    for(const node of document.querySelectorAll<HTMLElement>('[data-place]'))node.classList.toggle('highlight',Number(node.dataset.place)===i)
  }
  orientPin(){
    const pin=el('pin')
    if(pin.hidden)return
    // Keep the usual bearings when they fit. In a cluster the free gap
    // can lie between them, or just beyond the normal tip-to-head reach.
    const chart=this.chart.getBoundingClientRect()
    const x=chart.left+chart.width*parseFloat(pin.style.left)/100
    const y=chart.top+chart.height*parseFloat(pin.style.top)/100
    const discs=Array.from(this.chart.querySelectorAll('button'),b=>{
      const r=b.getBoundingClientRect()
      return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2}
    })
    const radius=pin.offsetWidth/2
    const reach=radius*Math.SQRT2,width=innerWidth,height=innerHeight
    function clearance(angle:number,d:number){
      const a=angle*Math.PI/180,u=x+d*Math.sin(a),v=y-d*Math.cos(a)
      return Math.min(u,v,width-u,height-v,...discs.map(b=>Math.hypot(b.x-u,b.y-v)-b.r))-radius
    }
    function place(angle:number,d:number){
      pin.style.transform='translate(-50%,-50%) rotate('+angle+'deg) translateY(-'+d+'px) rotate(-45deg)'
      if(d===reach)pin.style.removeProperty('--stem')
      else pin.style.setProperty('--stem',d+'px')
    }
    for(const angle of [0,180,90,-90,45,-45,135,-135]){
      if(clearance(angle,reach)>2)return place(angle,reach)
    }
    const maxExtension=64
    for(let extra=0;extra<=maxExtension;extra+=2){
      const d=reach+extra
      let best=0,gap=-Infinity
      for(let angle=0;angle<360;angle+=5){
        const space=clearance(angle,d)
        if(space>gap){best=angle;gap=space}
      }
      if(gap>=2||extra===maxExtension)return place(best,d)
    }
  }
  pins(size:number){
    const buttons=Array.from(this.chart.querySelectorAll('button'))
    const pts=places.map(v=>[(v.x-CENTER[0]-mapShift)*size/mapWidth,(v.z-CENTER[1])*size/mapWidth])
    const gap=buttons[0].offsetWidth+3
    for(let k=0;k<10;k++)for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
      const a=pts[i],b=pts[j],dx=b[0]-a[0],dz=b[1]-a[1]
      const d=Math.hypot(dx,dz)
      if(!d||d>=gap)continue
      const q=(gap-d)*.5/d
      b[0]+=q*dx;b[1]+=q*dz;a[0]-=q*dx;a[1]-=q*dz
    }
    buttons.forEach((b,i)=>{
      b.style.left=50+100*pts[i][0]/size+'%'
      b.style.top=50+100*pts[i][1]/size+'%'
    })
  }
  // A single passive observer can reconcile overlays even on a cached chart
  // frame or a feature restart. The canvases and input remain owned by Hud.
  readonly mapProjection={east:CENTER[0]+mapShift,south:CENTER[1],width:mapWidth,radarWidth:208}
  private mapDraw?:()=>void
  mapPose?:Readonly<{x:number,z:number,yaw:number,indoors:boolean}>
  bindMapDraw(draw:()=>void){
    if(this.mapDraw)throw Error('Map drawing observer already bound')
    this.mapDraw=draw
    return ()=>{if(this.mapDraw===draw)this.mapDraw=undefined}
  }
  private mapFrame=''
  map(p:Walker) {
    const opening=el('overlay').hidden
    if(opening){this.name.textContent=copy('map.page.title');this.name.removeAttribute('aria-description')}
    if(opening){document.body.classList.add('paused');el('overlay').hidden=false;this.mapEvent?.('open')}
    const size=this.chart.clientWidth
    this.mapPose={x:p.x,z:p.z,yaw:this.cam,indoors:this.mapPose?.indoors??false}
    if(!size)return this.mapDraw?.()
    const frame=[size,devicePixelRatio,innerWidth,innerHeight,p.x,p.z,this.cam,el('weather').hidden].join('/')
    if(this.mapEvent&&!opening&&frame===this.mapFrame)return this.mapDraw?.()
    this.mapFrame=frame
    this.full.width=this.full.height=Math.ceil(size*Math.min(2,devicePixelRatio))
    this.full.style.width=this.full.style.height='100%'
    const w=this.full.width,g=this.full.getContext('2d')!,f=w/mapWidth
    g.translate(w/2,w/2);g.scale(f,f)
    g.translate(-mapShift,0)
    g.drawImage(this.atlas,-atlasWidth/2,-atlasWidth/2,atlasWidth,atlasWidth)
    g.strokeStyle='#ffcf3677';g.lineWidth=1.5;line(g,outline,true);g.stroke()
    g.translate(p.x-CENTER[0],p.z-CENTER[1])
    cursor(g,-this.cam,clamp(1.18*Math.min(2,devicePixelRatio)/f,.7,12))
    this.pins(size)
    this.orientPin()
    const metres=size<530?500:200
    el('scale').style.width=(metres*size/mapWidth)+'px'
    this.metres=metres
    el('scale').textContent=phrase(ref('map.page.scale',{metres}))
    if(opening||!this.mapEvent)this.highlight(places.map(a=>Math.hypot(a.x-p.x,a.z-p.z)).reduce((j,d,i,a)=>d<a[j]?i:j,0))
    this.mapDraw?.()
  }
  resume(){
    this.clearPin()
    document.body.classList.remove('paused');el('overlay').hidden=true;this.writeTitle()
    this.mapEvent?.('close')
    el('scene').focus({preventScroll:true})
  }
  private waiting=false
  // The ground ahead is late. Shares the world edge notice and its placing.
  wait(on:boolean){
    if(this.waiting===on)return
    this.waiting=on
    const box=el('boundary'),[edge,late]=box.children as unknown as HTMLElement[]
    edge.hidden=on;late.hidden=!on;box.hidden=!on
  }
  draw(p:Walker,yaw:number,title:string,room?:Room,onBridge=false,text?:Reference){
    this.cam=yaw
    const changed=this.title!==title||this.titleText?.key!==text?.key||this.titleRevision!==revision()||this.radar?.room!==room
    this.radar={p,room,onBridge}
    if(changed){
      this.title=title;this.titleText=text
      this.writeTitle()
      el('place').classList.toggle('campus-title',text?.key==='map.location.campus')
    }
    if(!this.waiting)el('boundary').hidden=insideWorld(p.x,p.z,4)
    this.drawRadar(p,yaw,room,onBridge)
  }
  private drawRadar(p:Walker,yaw:number,room:Room|undefined,onBridge:boolean){
    const g=this.mini.getContext('2d')!,w=this.mini.width,span=this.mapProjection.radarWidth,s=w/span
    const old=this.canvasChanges?.takeRecords().length?undefined:this.radarFrame
    const atlas=this.atlas,version=revision(),size=scale(),fonts=document.fonts?.ready,lang=document.documentElement?.lang
    const cacheable=(room||!onBridge)&&document.fonts?.status!=='loading'&&!g.isContextLost?.()
    if(!room)this.interior.length=0
    const unchanged=cacheable&&room&&sameInterior(this.interior,room,onBridge)
    const labels=cacheable&&!room&&old?.labels&&sameLabels(this.labels,old.labels)?old.labels:undefined
    if((unchanged||labels)&&old&&old.context===g&&old.width===w&&old.height===this.mini.height&&old.span===span&&
      old.atlas===atlas&&old.sourceWidth===atlas.width&&old.sourceHeight===atlas.height&&
      old.version===version&&old.size===size&&old.lang===lang&&old.fonts===fonts&&old.x===p.x&&old.z===p.z&&old.yaw===yaw)
      return this.publishRadar(p,yaw,!!room)
    this.radarFrame=undefined
    g.save()
    g.fillStyle=ink;g.fillRect(0,0,w,w)
    g.translate(w/2,w/2);g.scale(s,s)
    g.save();g.rotate(yaw)
    if(room)this.indoor(g,p,yaw,room,onBridge)
    else {
    g.translate(CENTER[0]-p.x,CENTER[1]-p.z)
    // Crop the source before rotating so a moving map is a small canvas blit.
    const u=p.x-CENTER[0],v=p.z-CENTER[1],f=this.atlas.width/atlasWidth
    g.drawImage(this.atlas,(u+atlasWidth/2-156)*f,(v+atlasWidth/2-156)*f,312*f,312*f,u-156,v-156,312,312)
    // Bound the entire rotated square, including the longest miter and
    // two pixels of antialiasing, against the nearest boundary segment.
    const reach=span*Math.SQRT1_2+.8*Math.max(1,g.miterLimit)+2/s
    if(this.mini.height!==w||s<=0||!(Math.hypot(u,v)+reach<innerRadius)){
      g.strokeStyle=yellow;g.lineWidth=1.6;line(g,outline,true);g.stroke()
    }
    g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.font='700 '+13*scale()+'px Inter,sans-serif';g.strokeStyle=ink;g.lineWidth=3
    for(const {p:pt,text} of this.labels){
      const d=Math.hypot(pt[0]-p.x,pt[1]-p.z)
      if(d>97||d<16)continue
      g.save();g.translate(pt[0]-CENTER[0],pt[1]-CENTER[1]);g.rotate(-yaw)
      g.strokeText(text,0,0);g.fillText(text,0,0);g.restore()
    }
    }
    g.restore()
    cursor(g,0,1.19)
    g.rotate(yaw);g.translate(0,-(101-10*scale()));g.rotate(-yaw)
    g.beginPath();g.arc(0,0,9.65*scale(),0,Math.PI*2);g.fillStyle=ink;g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 '+12*scale()+'px Inter,sans-serif';g.fillText(copy('map.radar.north'),0,0)
    g.restore()
    if(cacheable)this.radarFrame={x:p.x,z:p.z,yaw,span,version,size,lang,fonts,context:g,width:w,height:this.mini.height,
      atlas,sourceWidth:atlas.width,sourceHeight:atlas.height,labels:room?undefined:labels??this.labels.map(({p,text})=>({p:[...p],text}))}
    this.publishRadar(p,yaw,!!room||onBridge)
  }
  private publishRadar(p:Walker,yaw:number,indoors:boolean){
    this.mapPose={x:p.x,z:p.z,yaw,indoors}
    this.mapDraw?.()
  }
  indoor(g:CanvasRenderingContext2D,p:Walker,yaw:number,r:Room,onBridge:boolean){
    const zoom=r.l.b.shop?6.4:3.16
    g.scale(zoom,zoom);g.translate(-p.x,-p.z)
    g.lineCap='square'
    function poly(room:Room,q:Ring,col:string) {
      line(g,q.map(v=>room.world(...v)),true)
      g.fillStyle=col;g.fill();g.strokeStyle='#bdc8b9';g.lineWidth=1.9/zoom;g.stroke()
    }
    const floors=r.joined?[r,r.joined]:[r]
    for(const room of floors){
      poly(room,room.outer,'#465755')
      if(room.annexes)for(const wing of room.annexes)poly(room,wing,'#465755')
      for(const hole of room.holes)poly(room,hole,ink)
    }
    // Real corridors continue past the end of the current building outline.
    for(const path of r.plan.paths){
      if(!path.ends.some(e=>connects(r,e)))continue
      line(g,path.points)
      g.lineWidth=path.width+.44;g.lineJoin='round';g.strokeStyle='#bdc8b9';g.stroke()
      g.lineWidth=path.width-.56;g.strokeStyle='#505e58';g.stroke()
    }
    for(const room of floors)for(const [x,z,u,v,h] of room.marks){
      if(Math.abs((x+u)*.5-p.x)>52||Math.abs((z+v)*.5-p.z)>52)continue
      g.beginPath();g.moveTo(x,z);g.lineTo(u,v)
      g.lineWidth=h>2.48?2.05/zoom:h>1.67?.542:.681
      g.strokeStyle=h>2.48?'#c7cebf':h>1.67?'#94a29c':'#697b73'
      g.stroke()
    }
    for(const q of floors)for(const flight of q.stairs) {
      const [x,z]=flight.bottom,[u,v]=flight.top
      if(Math.hypot((u+x)*.5-p.x,(v+z)*.5-p.z)>49)continue
      const w=flight.width*.87,len=Math.hypot(x-u,z-v)
      if(flight.arc){
        const length=stairLength(flight),n=Math.ceil(length/.363)
        g.save()
        line(g,Array.from({length:n+1},(_,i)=>onStair(flight,i*length/n)))
        g.strokeStyle='#806e47';g.lineWidth=w;g.stroke()
        g.lineWidth=.77/zoom;g.strokeStyle='#e4c77d'
        for(let j=0;j<n;j+=2){
          line(g,[-.5,.5].map(i=>onStair(flight,length*j/n,w*i)));g.stroke()
        }
        line(g,[flight.top,onStair(flight,length-.975,-w/2),onStair(flight,length-.975,w/2)],true)
        g.fillStyle=yellow;g.fill();g.restore()
        continue
      }
      g.save();g.translate(x,z);g.rotate(Math.atan2(v-z,u-x))
      g.fillStyle='#806e47';g.fillRect(.12,-w/2,len-.24,w)
      g.lineWidth=.77/zoom;g.strokeStyle='#e4c77d'
      for(let d=.36;d<len;d+=.68)g.strokeRect(d,-w/2,.076,w)
      line(g,[[len-.11,0],[len-1.262,-w/2],[len-1.262,w/2]],true)
      g.fillStyle=yellow;g.fill()
      g.restore()
    }
    const label=(text:string,x:number,z:number,bg:string,fg:string)=>{
      const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)*zoom
      if(d<14)return
      g.save()
      g.font='700 '+11*scale()+'px Inter,sans-serif';g.textAlign='center';g.textBaseline='middle'
      const w=g.measureText(text).width+8
      const reach=Math.max(0,Math.min(78,99-Math.hypot(w/2,8*scale())))
      const k=Math.min(1,reach/d)
      g.translate(p.x+dx*k,p.z+dz*k);g.rotate(-yaw);g.scale(1/zoom,1/zoom)
      g.fillStyle=bg;g.fillRect(-w/2,-8*scale(),w,16*scale())
      g.fillStyle=fg;g.fillText(text,0,0)
      g.restore()
    }
    if(!onBridge){
      const door=nearest(floors,p,q=>q.ground?q.l.doors:undefined)
      const lift=nearest(floors,p,q=>q.elevators)
      if(door)label(copy('map.radar.exit'),door.x,door.z,'#207259','#f3fcf6')
      if(lift)label('↕',lift.x,lift.z,yellow,ink)
    }
    for(const path of r.plan.paths){
      if(!path.ends.some(e=>connects(r,e)))continue
      for(let i=0;i<2;i++){
        const e=path.ends[i]
        if(onBridge)label(path.ends[1-i].caption??path.ends[1-i].label,e.x,e.z,'#33434a','#fff')
        else if(connects(r,e)&&Math.hypot(e.x-p.x,e.z-p.z)<27)
          label(e.caption??e.label,e.x,e.z,'#33434a','#fff')
      }
    }
  }
}
