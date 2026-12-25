import {immutable,roadRow,type Vec} from './models.ts'
import {parked,busRows,type Layover} from '../../terminal-plan.ts'
import {cars,seatRows,deck} from '../../light-rail.ts'
import {ride} from '../../cycle-parking.ts'
import {axleHeight} from '../../buses.ts'
import {local} from '../../geo.ts'
import {occupancy} from './occupancy.ts'

export const vehicleId=(provider:string,key:string)=>JSON.stringify(['waterloo-walk',provider,key])
type Place={key:string,section:number,at:Vec,passage:string}
type Passage={key:string,section:number,at:Vec,leaves:number}
export type Layout={model:string,sections:number[],parts:string[],places:Place[],passages:Passage[],wheels:Vec[],power:string}
export function layout(row:Layout){
  const r=structuredClone(row)
  const fail=(field:string)=>{throw Error(r.model+' '+field)}
  const unique=(keys:string[])=>keys.every(Boolean)&&new Set(keys).size===keys.length
  if(!r.model||!r.power||!r.sections.length||!r.sections.every(Number.isFinite))fail('sections')
  if(!unique(r.parts)||!r.parts.includes('body'))fail('parts')
  if(!unique(r.places.map(s=>s.key))||!unique(r.passages.map(s=>s.key)))fail('places')
  const point=(v:Vec)=>v.length===3&&v.every(Number.isFinite)
  for(const s of [...r.places,...r.passages]){
    if(!point(s.at)||!Number.isInteger(s.section)||s.section<0||s.section>=r.sections.length)fail(s.key)
  }
  for(const s of r.places)if(!r.passages.some(p=>p.key===s.passage))fail(s.key+'.path')
  for(const p of r.passages)if(!Number.isInteger(p.leaves)||p.leaves<0)fail(p.key+'.leaves')
  if(!r.wheels.every(point)||!unique(r.wheels.map(v=>v.join())))fail('wheels')
  return immutable(r)
}
export function road(body:number,paired=false){
  const row=roadRow(body)
  const wheels=row.wheels.map(w=>row.parts.find(p=>p.key===w.key)!.position)
  const parts=row.parts.map(p=>p.key)
  if(paired)for(const [x,y,z] of wheels.filter(v=>v[2]>0)){
    wheels.push([x-Math.sign(x)*.30,y,z])
    parts.push('wheel-rear-'+(x<0?'left':'right')+'-inner')
  }
  const at=(key:string)=>row.sockets.find(p=>p.key===key)!.position
  return layout({model:paired?'pickup':row.model,sections:[0],parts,wheels,power:'handling',
    places:row.places.map(p=>({key:p.key,section:0,at:at(p.pose),passage:p.passage})),
    passages:row.passages.map(p=>({key:p.key,section:0,at:at(p.hinge),leaves:1}))})
}
export function bus(t:Layover){
  const places:Place[]=[]
  for(const r of busRows(t))for(let j=0;j<r.n;j++){
    const [u,v]=local(r.u,r.v,r.a,(j-(r.n-1)/2)*(r.fold?.489:.428),.021)
    places.push({key:'seat-'+places.length,section:0,at:[u,r.y,v],passage:'door-0'})
  }
  const wheels:Vec[]=[]
  const {w}=t
  for(const u of t.go?[w-2.798,-w+4.189,-w+2.689]:[w-2.633,-w+3.341]){
    for(const sign of [-1,1])wheels.push([u,axleHeight(t,u,sign),sign*1.276])
  }
  return layout({model:t.go?'coach':'grt',sections:[0],power:'diesel',wheels,
    parts:['body','power',...wheels.map((_,i)=>'wheel-'+i),...t.doors.map((_,i)=>'door-'+i)],places,
    passages:t.doors.map((u,i)=>({key:'door-'+i,section:0,at:[u,0,1.3],leaves:2}))})
}
export function rail(expanded=false){
  const passages:Passage[]=[]
  cars.forEach(({gap,door},i)=>{
    if(gap)for(const side of [-1,1])passages.push({key:i+'/'+side,section:i,at:[door,deck,side*1.3],leaves:2})
  })
  const places:Place[]=[]
  for(const {i,u,facing} of seatRows)for(const v of [-.527,.527]){
    places.push({key:'seat-'+places.length,section:i,at:[u+.123*facing,deck+.044,v],passage:(i===2?1:i)+'/1'})
  }
  // Future capacity uses isolated manifest slots, never extra physical chairs.
  if(expanded)for(let n=places.length;n<200;n++){
    const i=n%5
    places.push({key:(n<56?'seat-':'stand-')+n,section:i,at:[(Math.floor(n/15)-6)*.3,deck,(n%3-1)*.45],passage:(i===2?1:i)+'/1'})
  }
  return layout({model:expanded?'ion-capacity':'ion',sections:cars.map(c=>c.offset),power:'external',wheels:[],
    parts:['body','cab','pantograph',...cars.map((_,i)=>'section-'+i),...passages.map(p=>'door-'+p.key)],places,passages})
}
export const bicycle=layout({model:'bicycle',power:'pedal',sections:[0],wheels:[[...ride.front],[...ride.rear]],
  parts:['body','frame','fork','bars','wheel-front','wheel-rear','saddle','drivetrain'],
  places:[{key:'saddle',section:0,at:[...ride.seat],passage:'mount'}],passages:[{key:'mount',section:0,at:[...ride.seat],leaves:0}]})
// tools/cycle-models.py uses different axle, seat and footrest positions
// for the motorbike. It carries a second passenger behind the operator.
export const motorcycle=layout({model:'motorcycle',power:'petrol',sections:[0],
  wheels:[[0,.326,-.745],[0,.326,.745]],parts:[...bicycle.parts,'power','saddle-rear'],
  passages:[{key:'mount',section:0,at:[0,.69,.222],leaves:0}],
  places:[{key:'saddle',section:0,at:[0,.69,.222],passage:'mount'},
    {key:'saddle-rear',section:0,at:[0,.769,.525],passage:'mount'}]})
export const layouts=[0,1,2,3].map(i=>road(i)).concat(bicycle,motorcycle,rail(),bus(parked[0]),bus(parked[3]))

// The route owner supplies position samples. A transfer invalidates its old
// generation but leaves all section-local supports and cargo on the unit.
export function route(id:string,row:Layout,x:number,owner:string){
  const seats=occupancy(),loads=new Map<string,number>(),failed=new Set<string>()
  let authority=1,remote=false,time=0,speed=0
  function board(actor:string,place:string,clear:()=>boolean){
    const p=row.places.find(p=>p.key===place)
    if(!p)return false
    const t=seats.reserve({actor,id,place,passage:p.passage,exit:false},clear)
    return !!t&&seats.commit(t,clear)
  }
  return {board,
    replace(from:string,to:string,permitted:boolean){
      const prior=seats.occupant(from)
      if(!prior||prior.place!=='driver'||speed||!permitted||!to||seats.occupant(to))return false
      const t=seats.reserve({...prior,exit:true},()=>true)
      return !!t&&seats.commit(t,()=>true)&&board(to,'driver',()=>true)
    },
    secure(key:string,kg:number,limits:[number,number]){
      if(!key||loads.has(key)||![kg,...limits].every(Number.isFinite)||kg<=0||kg>Math.min(...limits))return false
      loads.set(key,kg);return true
    },
    fail(key:string){if(row.parts.includes(key))failed.add(key)},
    advance(generation:number,at:number,velocity:number){
      if(generation!==authority||at<time||![at,velocity,x+(at-time)*velocity].every(Number.isFinite))return false
      speed=velocity;x+=(at-time)*velocity;time=at;return true
    },
    handoff(generation:number,away:boolean){
      if(authority!==generation||remote===away)return false
      remote=away;authority++;return true
    },
    read:()=>immutable({id,owner,x,authority,remote,time,speed,loads:[...loads],failed:[...failed],
      sections:row.sections.map(offset=>x+offset),...seats.manifest(id)})}
}

export function couplings(){
  const parent=new Map<string,string>()
  return {link(a:string,b:string){
    if(!a||!b||parent.has(b)||[...parent.values()].includes(a))return false
    for(let k:string|undefined=a;k;k=parent.get(k))if(k===b)return false
    parent.set(b,a);return true
  },release:(b:string)=>parent.delete(b),parent:(b:string)=>parent.get(b)}
}
