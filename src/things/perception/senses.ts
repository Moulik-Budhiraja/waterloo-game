export type Vec={x:number,y:number,z:number}
export type Pose=Vec & {world:string,yaw?:number,pitch?:number,eye?:Vec,stance?:'seated'|'prone',sleep?:boolean,blind?:boolean,deaf?:boolean,unconscious?:boolean,camera?:boolean,mic?:boolean,night?:number,horizontal?:number,vertical?:number,max?:number,revision?:number,level?:number}
type Detail='motion'|'appearance'|'face'|'action'|'print'|'plate'
export type Point=Vec & {role:string,detail?:Detail,value?:string,normal?:Vec,mask?:boolean,V?:number,index?:number,length?:number}
export type Sound=Vec & {kind:string,R?:number,subtype?:string,words?:string,voice?:string}
/** `routine` marks a noise of everyday use, like a latch. People react to it, and nobody remembers it. */
export type Sample={routine?:boolean,motionRevision?:number,world:string,revision:number,level?:number,place?:string,actor?:string,participants?:string[],action?:string,required?:string[],points:Point[],sound?:Sound}
export type Event=Sample & {owner:string,serial:number,time:number}
const materials={clear:[.8,4],tinted:[.5,4],leaves:[.6,0],person:[0,0],post:[0,2],door:[0,8],panel:[0,8],wall:[0,16],floor:[0,24],terrain:[0,24],open:[1,0]}
export type Layer={id:string,kind:keyof typeof materials}
export type Scene={sky?:string,ambient?:number,sheltered?:boolean,altitude?:number,light?:(p:Vec)=>number,shadow?:(p:Vec)=>boolean,
 lamps?:(Vec & {radius?:number,output?:number,off?:boolean,beam?:(p:Vec)=>boolean})[],hits:(a:Vec,b:Vec)=>Layer[]}
const ranges=new Map(Object.entries({fabric:2,bag:2,quiet:2,quietStep:2,walk:6,walking:6,latch:6,run:12,running:12,conversation:12,impact:16,bodilyImpact:16,shout:32,glass:32,brokenGlass:32,forced:32,forcedDoor:32,saw:64,horn:64,crash:64,vehicleImpact:64,siren:128,gunshot:512,explosion:512}))
export const clamp=(v:number,max=1)=>Math.min(max,Math.max(0,v))
export const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export const valid=(p:Vec)=>!!p&&[p.x,p.y,p.z].every(x=>Number.isFinite(x)&&Math.abs(x)<Number.MAX_SAFE_INTEGER-1024)
export const range=(s:Sound)=>clamp(s.R??ranges.get(s.kind)??NaN,512)
export function validate(e:Sample){
 const key=(v:unknown)=>typeof v==='string'&&v.length>0
 const text=(v:unknown)=>v===undefined||typeof v==='string'
 return !!e&&key(e.world)&&Number.isSafeInteger(e.revision)&&e.revision>=0&&Array.isArray(e.points)&&
  text(e.place)&&text(e.action)&&(e.routine===undefined||typeof e.routine==='boolean')&&(!e.actor||key(e.actor))&&
  (!e.participants||Array.isArray(e.participants)&&e.participants.every(key))&&
  (!e.required||Array.isArray(e.required)&&e.required.every(key))&&
  (e.points.length>0||!!e.sound)&&e.points.every(p=>valid(p)&&key(p.role)&&text(p.value)&&
   (!p.normal||valid(p.normal))&&Number.isFinite(p.V??1)&&
   ['motion','appearance','face','action','print','plate'].includes(p.detail??'motion')&&
   (p.detail!=='plate'||Number.isInteger(p.length)&&Number.isInteger(p.index)&&(p.index??-1)>=0&&(p.index??0)<(p.length??0)&&(p.length??0)<=32))&&
  new Set(e.points.map(p=>p.role)).size===e.points.length&&(!e.sound||valid(e.sound)&&key(e.sound.kind)&&
   text(e.sound.subtype)&&text(e.sound.words)&&text(e.sound.voice)&&Number.isFinite(range(e.sound)))
}
export const head=(o:Pose)=>o.eye??{x:o.x,y:o.y+(o.stance==='prone'?.25:o.stance==='seated'?1.15:1.58),z:o.z}
const degrees=Math.PI/180
function path(scene:Scene,a:Vec,b:Vec){
 const layers=[...new Map(scene.hits(a,b).map(l=>[l.id,l])).values()]
 let transmission=1,loss=0
 for(const l of layers){const [t,c]=materials[l.kind];transmission*=t;loss+=c}
 return {layers,transmission,loss}
}
export function light(scene:Scene,p:Vec){
 if(scene.light)return clamp(scene.light(p))
 let L=clamp(((scene.altitude??-6)+6)/16)*(scene.shadow?.(p)?.5:1)
 for(const lamp of scene.lamps??[]){
  if(lamp.off||lamp.beam&&!lamp.beam(p)||!path(scene,lamp,p).transmission)continue
  const radius=lamp.radius??10
  if(radius>0)L=Math.max(L,clamp(lamp.output??1)*clamp(1-distance(lamp,p)/radius))
 }
 return L
}
export type Facts={visible?:{place?:string,action?:string,points:{role:string,value?:string}[],plate?:string[]},heard?:{kind:string,sector?:number,band:number,subtype?:string,words?:string,voice?:string}}
export function resolve(o:Pose,e:Sample,scene:Scene,debug?:unknown[]):Facts{
 const a=head(o),max=o.max??Infinity,h=o.horizontal??55,v=o.vertical??45
 if(!valid(a)||!valid(o)||!Number.isFinite(o.pitch??0)||o.world!==e.world||o.unconscious||!(h>=0&&h<=180&&v>=0&&v<=90&&max>=0)||o.max!==undefined&&!Number.isFinite(max))return {}
 const sky=scene.sheltered?'Clear':scene.sky,W=sky==='Fog'?.5:sky==='Rain'||sky==='Snow'?.75:1
 const facts:Facts={},points:NonNullable<Facts['visible']>['points']=[]
 let common:ReturnType<typeof path>|undefined
 function ray(p:Vec){
  const s=e.sound
  if(!s||p.x!==s.x||p.y!==s.y||p.z!==s.z)return path(scene,a,p)
  return common??=path(scene,a,p)
 }
 let plate:string[]|undefined
 for(const p of [...e.points].sort((a,b)=>a.role.localeCompare(b.role))){
  const x=p.x-a.x,y=p.y-a.y,z=p.z-a.z,r=Math.hypot(x,z),d=Math.hypot(x,y,z)
  const yaw=r?Math.atan2(-x,-z)-(o.yaw??0):0
  const angles=!d||Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))<=h*degrees&&Math.abs(Math.atan2(y,r)-(o.pitch??0))<=v*degrees
  if(!debug&&(!angles||d>Math.min(40,max)||o.blind||o.sleep||!Number.isFinite(o.yaw)))continue
  const {layers,transmission}=ray(p),visibility=clamp(p.V??1),q=transmission?Math.max(light(scene,p),Number.isFinite(o.night)?clamp(o.night!):0)*visibility*W*transmission:0
  const detail=p.detail??'motion',n=p.normal
  const oriented=!['face','print','plate'].includes(detail)||!!n&&Math.hypot(n.x,n.y,n.z)>0&&-(x*n.x+y*n.y+z*n.z)>=.5*d*Math.hypot(n.x,n.y,n.z)
  const limit=Math.min(max,detail==='motion'?4+36*q:detail==='appearance'?20*q:detail==='print'||detail==='plate'&&(p.index??-1)<(p.length??0)-2?5*q:10*q)
  const seen=!o.sleep&&!o.blind&&Number.isFinite(o.yaw)&&angles&&oriented&&!(p.mask&&detail==='face')&&visibility>0&&transmission>0&&(q>0||detail==='motion')&&d<=limit
  debug?.push({role:p.role,d,layers,q,angles,oriented,limit,seen})
  if(!seen)continue
  if(detail==='plate'){
   if(p.length&&p.length<=32&&p.index!==undefined&&p.index>=0&&p.index<p.length)(plate??=Array(p.length).fill(''))[p.index]=p.value?.slice(0,1)??''
  }else points.push({role:p.role,value:p.value})
 }
 if(points.length||plate){
  const required=e.action==='shove'||e.action==='strike'?['contact','torso','other']:e.action==='transfer'?['hand','object']:e.required
  const complete=required?.length&&required.every(k=>points.some(p=>p.role===k)&&
   (e.action!=='transfer'||e.points.find(p=>p.role===k)?.detail==='action'))
  facts.visible={points,plate,place:e.place,action:complete?e.action:undefined}
 }
 const s=e.sound
 if(s&&!o.deaf&&(!o.camera||o.mic)){
  const d=distance(a,s),{layers,loss}=ray(s),R=range(s)
  const cost=clamp(d+loss+(sky==='Rain'?2:sky==='Snow'?1:0)+clamp(scene.ambient??0,512)+(o.sleep?32:0),513)
  const heard=R>0&&cost<=R&&d<=max
  debug?.push({d,cost,R,layers,heard})
  if(heard){
   const x=s.x-a.x,z=s.z-a.z
   facts.heard={kind:s.kind,sector:x||z?Math.floor(Math.atan2(x,-z)/(45*degrees)+8.5)%8:undefined,band:d<=4?0:d<=16?1:d<=64?2:3}
   if(cost<=R/2)Object.assign(facts.heard,{subtype:s.subtype,words:s.words,voice:s.voice})
  }
 }
 return facts
}
