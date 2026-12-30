import type {Fitting} from '../../horizon.ts'
import type {Context} from '../feature-modules/index.ts'
import {legacyPower,world,type Fixture} from './photometry.ts'
import type {NightLights} from './index.ts'

function fitting(ctx:Context,[x,y,z,rangeM,strength,halo,role]:Fitting):Fixture{
  const available=(get:()=>number)=>{
    try{return get()}catch(error){
      // Streamed terrain only retains a sparse set of off-page queries.
      if(error instanceof Error&&/^Missing (height|cover) query /.test(error.message))return NaN
      throw error
    }
  }
  const floor=typeof role==='number'?y-role:role==='door'?y-3.1:available(()=>ctx.plan.floor(x,z))
  const ground=Number.isFinite(floor)&&floor<y?floor:available(()=>ctx.ground.at(x,z))
  const h=y-ground
  const id=[x,y,z].join(',')
  const overhead=role!=='door'&&(halo||h>=2.5)
  return {id,key:'air/'+id,world,level:0,position:{x,y,z},rangeM,halo,gate:'automatic',
    inferred:true,candela:legacyPower(strength,rangeM,h),kelvin:3000,
    ...(overhead?{kind:'spot',axis:{x:0,y:-1,z:0},inner:55,outer:85}:{kind:'point'}),
    evidence:{position:'Air.add',rangeM:'Air.add',halo:'Air.add',strength:String(strength),
      grade:Number.isFinite(ground)?String(ground):'inferred 0.4R',kind:typeof role==='number'?'campus-lamps.ts':role??'inferred from mounting',
      candela:'inferred from strength and height',kelvin:'inferred',gate:'inferred',level:'inferred'}}
}

// Keep the original submissions available for rollback, host restart and
// capture disposal. A fixture change is one transaction even in isolation.
export function staticLights(ctx:Context,service:NightLights){
  const rows=ctx.gfx.air.fittings.map(row=>fitting(ctx,row))
  const owner=service.register('air')
  let revision=0,isolated=false,changed=new Map<string,Fixture>()
  owner.replace(revision,rows)
  function add(row:Fitting){
    const next=fitting(ctx,row)
    if(!isolated)owner.patch(++revision,[next],[])
    rows.push(next)
  }
  function select(records:Fixture[],only:boolean){
    const next=new Map(records.map(r=>[r.id,r]))
    if(only||isolated)owner.replace(++revision,only?records:[...rows.filter(s=>!next.has(s.id)),...records])
    else{
      const reset=rows.filter(s=>changed.has(s.id)&&!next.has(s.id))
      const removed=[...changed.keys()].filter(key=>!next.has(key)&&!reset.some(s=>s.id===key))
      owner.patch(++revision,[...reset,...records],removed)
    }
    changed=next
    isolated=only
  }
  return {rows,select,add}
}
export type StaticLights=ReturnType<typeof staticLights>
