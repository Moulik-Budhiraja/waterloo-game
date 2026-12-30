import type {Furniture,Room,Pose,Vec} from '../furniture-asset-contract/index.ts'
import {candidate,storeFit} from './index.ts'
import type {Home} from './programme.ts'

type Preview=NonNullable<Home['preview']>
type Article=Parameters<Preview>[0][number]
type Patch={
  room:Room,pose:Pose,world:Vec,rating:number,dry:boolean,allowed:boolean,returnPath:boolean,
  power?:{connected:boolean,watts:number,cable:number,bend:number},
  shelf?:{inside:Vec,bay:string,playTop:boolean,withdrawal:boolean}
}
export type Bay={
  id:string,kind:string,beneficiary:string,
  // The parent tests all simultaneous sweeps and prior reservations together.
  inspect:(articles:Article[])=>Patch[]|undefined
}
const outdoor=['entry','garage','utility'],music=['bedroom','hobby','shared']
function priority(role:string){
  if(['trainer','mat'].includes(role))return ['exercise','shared']
  if(role==='game')return ['cube','shelf']
  return ['bag','frame','stick','skates','bike','rod'].includes(role)?outdoor:music
}
export function allocation(f:Furniture,bays:Bay[]):Preview{
  return articles=>{
    const kinds=priority(articles[0].role)
    let denied=false
    const options=bays.filter(b=>b.beneficiary===articles[0].owner&&kinds.includes(b.kind))
      .sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||a.id.localeCompare(b.id))
    for(const bay of options){
      const patches=bay.inspect(articles)
      if(!patches||patches.length!==articles.length)continue
      if(patches.some(p=>!p.allowed)){denied=true;continue}
      const valid=articles.every(({definition:d,role,slot},i)=>{
        const p=patches[i],s=p.shelf
        if(!p.dry||!p.returnPath||!(p.rating>=d.data.dryGrams))return false
        if(role==='keyboard'||role==='machine'){
          const power=p.power
          if(!power?.connected||!(power.watts>=(role==='machine'?80:15)&&power.cable>=0&&power.cable<=2000&&power.bend>=25))return false
        }
        if(role==='game'&&(!s?.playTop||!s.withdrawal||!storeFit(d,s.inside,p.rating)||
          bay.kind==='cube'&&s.bay!=='bay-'+(2*slot)))return false
        return candidate(f,d,p.room,p.pose).ok
      })
      if(valid)return patches.map(p=>[...p.world] as Vec)
    }
    return denied?'denied':'unmet'
  }
}
