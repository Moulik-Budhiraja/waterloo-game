import {Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Landmark,Landmarks} from '../landmark-register/index.ts'
import type {WindField} from '../wind-field/index.ts'
import {local,distSq} from '../../geo.ts'
import {groups} from '../restaurant-seating/groups.ts'
import {overrides} from './origins.ts'
import {distance,boundary,candidates,exclusion,type Point,type Zone,type Ground,type Venue} from './policy.ts'

export function family(r:Landmark):Venue|undefined{
  const key=overrides[r.id]??r.category
  return ['pub','bar','nightclub'].includes(key)?'bar':key==='restaurant'||key==='office'?key:undefined
}
// Conservative inferred main campus interior. The permission check below also
// requires positive evidence for public hardscape outside this polygon.
export const university:Zone={kind:'campus',polygon:[[-650,-330],[-180,-615],[205,-415],[235,-175],
  [310,90],[100,400],[-415,535],[-680,210]]}
export function molly(ctx:Context):Zone|undefined{
  const l=ctx.plan.layouts.find(l=>l.b.id===39606016)
  const e=l?.edges.find(e=>e.door===l.doors[0])
  // shops-arcade.diningWalk, including the 122 mm timber front barrier.
  if(e)return {kind:'patio',polygon:[[-4.056,0],[5.993,0],[5.993,4.563],[-4.056,4.563]].map(([u,v])=>local(e.x,e.z,e.yaw,u,v))}
}
export function hull(points:Point[]){
  const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const half=(list:Point[])=>{
    const out:Point[]=[]
    for(const p of list){
      while(out.length>=2){
        const a=out.at(-2)!,b=out.at(-1)!
        if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
        out.pop()
      }
      out.push(p)
    }
    return out.slice(0,-1)
  }
  return points.length<3?points:[...half(sorted),...half(sorted.reverse())]
}
export type Survey={source:string,permitted:boolean,diningKnown:boolean,zones:Zone[],doors:Point[],
  areas:{polygon:Point[],width:number,designated?:boolean}[]}
export const sensitive=(r:Landmark)=>r.id==='site-way-92888296'||/court|hospital|psychiatric|government|school|university|recreation/i.test(r.category+' '+r.name)
export function support(ctx:Context,[x,z]:Point,ignore?:number){
  const y=ctx.physics.height(x,z)
  return Number.isFinite(y)&&!ctx.physics.wet(x,z)&&!ctx.physics.blocked(x,y+.08,z,.3,1.74)&&
    ctx.physics.roof(x,z,y)>y+1.74&&!ctx.people.selected.some(r=>r.id!==ignore&&Math.abs(r.y-y)<1.75&&Math.hypot(x-r.x,z-r.z)<.7)
}
export async function survey(ctx:Context,r:Landmark,exit:Point,extra?:Survey,signal?:AbortSignal){
  const marks=ctx.get<Landmarks>('landmark-register'),[x,z]=exit
  const doors:Point[]=[exit,...extra?.doors??[]],zones:Zone[]=[university,...extra?.zones??[]]
  const terrace=molly(ctx)
  if(terrace)zones.push(terrace)
  const nearby=await marks.near([x-60,z-60,x+60,z+60],signal)
  let diningKnown=true
  try{
    for(const place of nearby.places){
      const kind=family(place)
      for(const part of place.parts){
        const entries=part.entrances.map(e=>e.point)
        doors.push(...entries)
        const geometry=nearby.rows.find(row=>row.id===part.id)?.geometry
        const polygons=geometry?.type==='Polygon'?[geometry.coordinates[0]]:geometry?.type==='MultiPolygon'?geometry.coordinates.map(p=>p[0]):[]
        if(/medical|clinic|care/i.test(place.category))for(const door of entries)zones.push({kind:'medical',polygon:[door]})
        if(sensitive(place)){
          const key=place.category+' '+place.name
          const zone=/school|recreation/i.test(key)?'school':/hospital|psychiatric/i.test(key)?'hospital':'government'
          for(const polygon of polygons)zones.push({kind:zone,polygon})
        }
        if(kind!=='restaurant'&&kind!=='bar'||part.block===39606016&&terrace)continue
        const l=ctx.plan.layouts.find(l=>l.b.id===part.block)
        const fronts=l?.edges.filter(e=>e.door)??[]
        if(!fronts.length&&!extra?.diningKnown){diningKnown=false;continue}
        for(const e of fronts)zones.push({kind:'patio',polygon:[e.a,e.b,local(e.b[0],e.b[1],e.yaw,0,3),local(e.a[0],e.a[1],e.yaw,0,3)]})
      }
    }
  }finally{nearby.release()}
  for(const l of ctx.plan.layouts)for(const d of l.doors)if(Math.hypot(x-d.x,z-d.z)<40)doors.push([d.x,d.z])
  const dining=new Map<string,Point[]>()
  for(const g of groups(ctx.physics.streetActivity)){
    const pts=dining.get(g.kind)??[]
    pts.push([g.x,g.z],...g.places.map(p=>[p.x,p.z] as Point))
    dining.set(g.kind,pts)
  }
  for(const pts of dining.values())zones.push({kind:'patio',polygon:hull(pts),buffer:10})
  for(const a of ctx.plan.data.areas)if(a.sport||/pitch|sports|playground/.test(a.type))zones.push({kind:'sports',polygon:a.p})
  const localZones=zones.filter(q=>boundary(exit,q.polygon)<=30+Math.max(q.buffer??0,20)+.3)
  const rules:Ground={doors,zones:localZones,hardscape:true,clearance:1.8,diningKnown,
    permitted:extra?extra.permitted:!sensitive(r),source:extra?.source??'inferred public sidewalk'}
  const wind=ctx.get<WindField>('wind-field')
  function inspect(point:Point){
    const [u,v]=point
    const area=extra?.areas.find(a=>a.width>=2.4&&boundary(point,a.polygon)===0)
    let walk=false
    for(const line of ctx.plan.roads.at(u,v)??[]){
      for(let i=1;i<line.p.length;i++){
        const d=Math.sqrt(distSq(u,v,line.p[i-1],line.p[i]))
        if(d>line.w/2+.3)continue
        if(line.type!=='foot'||line.cross)return
        if(line.w>=2.4&&d<=line.w/2-.3&&line.w/2+d>=2.1&&/asphalt|paved|concrete|paving/.test(line.surface))walk=true
      }
    }
    if(!area&&(!walk||sensitive(r))||exclusion(point,rules)||!support(ctx,point))return
    return {point,designated:!!area?.designated,length:distance(exit,point),wind:wind.sample(new Vector3(u,ctx.physics.height(u,v)+1.6,v)).speed}
  }
  return candidates(exit,inspect)
}
