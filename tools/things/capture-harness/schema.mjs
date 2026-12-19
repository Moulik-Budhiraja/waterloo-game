import {readFileSync} from 'node:fs'
import {insideWorld} from '../../../src/geo.ts'

const gates=['game','fonts','terrain','pose']
const keys=/^(Key[WASDEFJMPRT]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Tab|Enter|Escape|Digit[0-9])$/
const id=x=>typeof x==='string'&&/^[a-z0-9-]{1,64}$/.test(x)
const tuple=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(Number.isFinite)
const range=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
const yaw=x=>x>=-Math.PI&&x<Math.PI?x:((x%(2*Math.PI)+3*Math.PI)%(2*Math.PI))-Math.PI

// JSON.parse supplies syntax checking. Walk the tokens before duplicate members are lost.
export function parse(source){
 const value=JSON.parse(source),stack=[]
 for(const [token] of source.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)){
  if(token==='{')stack.push(new Set())
  else if(token==='}')stack.pop()
  else if(token.endsWith(':')){
   const key=JSON.parse(token.slice(0,-1)),seen=stack.at(-1)
   if(seen.has(key))throw Error(value?.id+' duplicate field '+key)
   seen.add(key)
  }
 }
 return value
}
export function select(file,name){
 const text=readFileSync(file,'utf8')
 const cases=file.endsWith('.json')?[parse(text)]:Array.from(text.matchAll(/^ *```capture[ \t]*\r?\n([\s\S]*?)^ *```[ \t]*\r?$/gm),m=>parse(m[1]))
 const byId=new Map()
 for(const c of cases){
  if(!id(c?.id)||byId.has(c.id))throw Error('Invalid or duplicate case id '+c?.id)
  byId.set(c.id,c)
 }
 if(!byId.has(name))throw Error('Unknown case '+name)
 return byId.get(name)
}
export function validate(data){
 function check(ok,path){if(!ok)throw Error((data?.id??'case')+' invalid '+path)}
 function object(x,path,fields){
  check(x&&Object.getPrototypeOf(x)===Object.prototype,path)
  if(fields)for(const key of Object.keys(x))check(fields.split(' ').includes(key),path+'.'+key)
 }
 function json(x,path){
  if(Array.isArray(x)){for(let i=0;i<x.length;i++)json(x[i],path+'['+i+']')}
  else if(x&&typeof x==='object'){object(x,path);for(const k of Object.keys(x))json(x[k],path+'.'+k)}
  else check(x===null||['boolean','string'].includes(typeof x)||Number.isFinite(x),path)
 }
 json(data,'case')
 const c=structuredClone(data)
 object(c,'case','version id device viewport pose level when sky seed wait fixtures ticks inputs cameras stills video')
 check(c.version===1,'version')
 check(id(c.id),'id')
 check(['desktop','phone'].includes(c.device),'device')
 check(tuple(c.viewport,2)&&c.viewport.every(v=>range(v,320,4096)&&v%2===0),'viewport')
 check(tuple(c.pose,4)&&insideWorld(...c.pose.slice(0,2))&&c.pose[3]>=-.38&&c.pose[3]<=1.22,'pose')
 c.pose[2]=yaw(c.pose[2])
 if('level'in c)check(id(c.level),'level')
 check(typeof c.when==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:00[+-]\d\d:\d\d$/.test(c.when)&&Number.isFinite(Date.parse(c.when)),'when')
 const local=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto',dateStyle:'short',timeStyle:'medium',hourCycle:'h23'})
 check(local.format(Date.parse(c.when)).replace(' ','T')===c.when.slice(0,19),'when')
 check(['Clear','Partly cloudy','Overcast','Fog','Rain','Snow'].includes(c.sky),'sky')
 check(range(c.seed,0,4294967295),'seed')
 check(Array.isArray(c.wait)&&gates.every(g=>c.wait.includes(g))&&new Set(c.wait).size===c.wait.length&&
  c.wait.every(x=>gates.includes(x)||typeof x==='string'&&x.split('/').length===2&&x.split('/').every(id)),'wait')
 if('fixtures'in c){object(c.fixtures,'fixtures');for(const k in c.fixtures)check(id(k),'fixtures.'+k)}
 check(range(c.ticks,2,216000)&&!(c.ticks%2),'ticks')
 check(Array.isArray(c.stills)&&c.stills.length&&c.stills.every((v,i)=>range(v,0,c.ticks)&&(!i||v>c.stills[i-1])),'stills')
 check(typeof c.video==='boolean','video')
 check(Array.isArray(c.cameras)&&range(c.cameras.length,1,8),'cameras')
 const names=new Set()
 for(const [i,v] of c.cameras.entries()){
  const path='cameras['+i+']'
  object(v,path,v?.type==='player'?'id type':v?.type==='follow'?'id type target offset angles track':'id type at angles track')
  check(id(v.id)&&!names.has(v.id),path+'.id');names.add(v.id)
  if(v.type==='player')continue
  if(v.type==='follow'){
   check(tuple(v.offset,3),path+'.offset')
   check(v.target==='player'||typeof v.target==='string'&&v.target.split('/').length===2&&v.target.split('/').every(id),path+'.target')
  }else{
   check(v.type==='fixed',path+'.type')
   check(tuple(v.at,3),path+'.at')
  }
  if('track'in v){
   check(Array.isArray(v.track),path+'.track')
   for(const [j,t] of v.track.entries()){
    check(tuple(t,3)&&range(t[0],0,c.ticks)&&(!j||t[0]>v.track[j-1][0])&&Math.abs(t[2])<=Math.PI/2,path+'.track['+j+']')
    t[1]=yaw(t[1])
   }
  }
  check(tuple(v.angles,2)&&Math.abs(v.angles[1])<=Math.PI/2,path+'.angles')
  v.angles[0]=yaw(v.angles[0])
 }
 c.cameras.sort((a,b)=>Number(b.type==='player')-Number(a.type==='player')||(a.id<b.id?-1:1))
 check(Array.isArray(c.inputs),'inputs')
 const held=new Set()
 for(const [i,e] of c.inputs.entries()){
  const path='inputs['+i+']'
  check(Array.isArray(e)&&range(e[0],0,c.ticks-1)&&(!i||e[0]>=c.inputs[i-1][0]),path+'.tick')
  const [,op,k,x,y]=e
  if(op==='clear'){check(e.length===2,path);held.clear();continue}
  if(op==='look'||op==='wheel'){check(tuple(e.slice(2),op==='look'?2:1),path);continue}
  const key=op==='down'||op==='up',button=['buttonDown','buttonUp'].includes(op)
  if(key)check(e.length===3&&typeof k==='string'&&keys.test(k),path+'.code')
  else{
   check(button||['touchStart','touchMove','touchEnd','touchCancel'].includes(op),path+'.operation')
   check(e.length===5&&range(k,0,button?2:Number.MAX_SAFE_INTEGER)&&Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<c.viewport[0]&&y<c.viewport[1],path)
  }
  const label=(key?'key':button?'mouse':'touch')+k,start=['down','buttonDown','touchStart'].includes(op)
  check(held.has(label)!==start,path+'.transition')
  if(start)held.add(label)
  else if(op!=='touchMove')held.delete(label)
 }
 check(!held.size,'inputs held at end')
 return c
}
