import type {Point} from '../audio-system/index.ts'
import type {Event,Vec} from '../physics-and-ragdoll/service.ts'
import type {MaterialImpacts} from './index.ts'

export type Contact={
  serial:number,actor:string,pair:string,parts:readonly [string,string],materials:readonly [string,string],
  point:Point,level:number,normal:Vec,time:number,mass:number,episode?:string,player?:boolean
}
export type Notice={kind:string,id?:string,event?:Event,material?:string}
const result=(ok:boolean,reason:string)=>Object.freeze({ok,reason})
export const name=(s:unknown):s is string=>typeof s==='string'&&!!s.trim()
const two=(a:readonly string[])=>Array.isArray(a)&&a.length===2&&name(a[0])&&name(a[1])

export function registration(bank:MaterialImpacts,owner:string,generation:number,token:number,release:()=>void){
  let serial=0,disposed=false
  const prefix=JSON.stringify([owner,generation,token])
  const pairs=new Map<string,number>()
  const parent=(id:string)=>JSON.stringify([prefix,id])
  function report(r:Contact,closing?:number,speeds?:[number,number]){
    if(disposed)return result(false,'disposed')
    if(!r||!Number.isSafeInteger(r.serial)||r.serial<=serial)return result(false,'serial')
    if(!name(r.actor)||!name(r.pair)||!two(r.parts)||!two(r.materials)||!r.point||
      !Array.isArray(r.normal)||r.normal.length!==3||!Math.hypot(...r.normal)||
      ![r.time,r.level,r.mass,...r.normal,r.point.x,r.point.y,r.point.z].every(Number.isFinite)||
      r.time<0||r.mass<=0||r.point.shell!==undefined&&!name(r.point.shell)||
      r.player!==undefined&&typeof r.player!=='boolean')return result(false,'contact')
    if(r.episode!==undefined)return result(false,name(r.episode)?'solver':'episode')
    const {x,y,z,shell}=r.point
    const faces=r.materials.map((raw,i)=>bank.resolve({owner,id:i?r.pair:r.actor,generation},r.parts[i],[x,y,z],raw))
    const base={actor:JSON.stringify([owner,generation,r.actor]),point:{x,y,z,shell},time:r.time,level:r.level,
      normal:r.normal,parts:[...r.parts],raw:[...r.materials],player:!!r.player,owner,
      pair:[faces[0].material,faces[1].material] as const,inferred:faces.map(f=>f.inferred)}
    if(speeds){
      const [slip,travel]=speeds
      const step=Math.round(r.time*120)
      if(!Number.isSafeInteger(step)||![slip,travel].every(Number.isFinite)||slip<0||travel<0||
        r.time<(pairs.get(r.pair)??0))return result(false,'motion')
      const sample=structuredClone({...base,parent:parent(r.pair),step,mass:r.mass,slip,travel})
      bank.submitContact(()=>{if(!disposed)bank.motion(sample)})
      pairs.set(r.pair,r.time)
    }else{
      if(closing===undefined||!Number.isFinite(closing)||closing<0)return result(false,'hit')
      const energy=.5*r.mass*closing**2
      if(!Number.isFinite(energy))return result(false,'hit')
      const hit=structuredClone({...base,key:JSON.stringify([owner,r.actor,token,r.serial]),closing,energy})
      bank.submitContact(()=>{if(!disposed)bank.inject(hit)})
    }
    serial=r.serial
    return result(true,'queued')
  }
  return Object.freeze({
    hit:(r:Contact&{closing:number})=>report(r,r?.closing),
    motion:(r:Contact&{slip:number,travel:number})=>report(r,undefined,[r?.slip,r?.travel]),
    forward(n:Notice){
      const e=n?.event
      if(disposed||n?.kind!=='impact'||!e?.episode||!n.id||!e.b)return result(false,'notice')
      const side=e.a.id===n.id?0:e.b.id===n.id?1:-1
      if(side<0)return result(false,'side')
      // The original face is already captured by physics. An annotation, even
      // after contactEnd, has no authority to start another voice.
      return Object.freeze({ok:true,reason:'solver',episode:e.episode,side,material:n.material??e.materials?.[Number(side)]})
    },
    end(pair:string,time:number){
      if(disposed||!Number.isFinite(time)||time<(pairs.get(pair)??Infinity)||!pairs.delete(pair))return result(false,'pair')
      bank.submitContact(()=>bank.endMotion(parent(pair),time))
      return result(true,'end')
    },
    dispose(){
      if(disposed)return
      disposed=true
      release()
      for(const [pair,time] of pairs)bank.endMotion(parent(pair),time)
      pairs.clear()
    }
  })
}
export type ImpactPort=ReturnType<typeof registration>
