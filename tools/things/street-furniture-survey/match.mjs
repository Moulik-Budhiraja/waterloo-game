import {filled,touched,turn} from '../../../src/things/placement-data/spatial.ts'
import {compare,dates,json,unique} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'

function parts({type,coordinates:c}){
  const groups=type.startsWith('Multi')?c:[c]
  const polygons=type.endsWith('Polygon')?groups:[]
  const lines=polygons.length?polygons.flat():type.endsWith('LineString')?groups:[]
  return {polygons,points:lines.length?lines.flat():groups,
    edges:lines.flatMap(line=>line.slice(1).map((b,i)=>[line[i],b]))}
}
function toEdge([x,y],[[a,b],[c,d]]){
  const u=c-a,v=d-b
  const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)))
  return Math.hypot(x-a-t*u,y-b-t*v)
}
// All geometries are in placement centimetres. Compare before rounding a displayed distance.
export function gap(left,right){
  const a=parts(left),b=parts(right)
  let best=Infinity
  for(const [from,to] of [[a,b],[b,a]]){
    for(const p of from.points){
      if(to.polygons.some(poly=>filled(poly,p)))return 0
      for(const e of to.edges)best=Math.min(best,toEdge(p,e))
      for(const q of to.points)best=Math.min(best,Math.hypot(q[0]-p[0],q[1]-p[1]))
    }
  }
  for(const [p,q] of a.edges)for(const [u,v] of b.edges){
    if(turn(p,q,u)*turn(p,q,v)<0&&turn(u,v,p)*turn(u,v,q)<0)return 0
  }
  return best
}

const compatible=(a,b)=>['level','side'].every(k=>a[k]==null||b[k]==null||a[k]===b[k])
export function proximity(rows){
  const index=new Map()
  for(const r of rows)for(const cell of touched(r.geometry)){
    const k=String(cell)
    if(!index.has(k))index.set(k,[])
    index.get(k).push(r)
  }
  return candidate=>{
    const near=new Set()
    for(const [x,z] of touched(candidate.geometry)){
      for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)
        for(const r of index.get(i+','+j)??[])near.add(r)
    }
    return [...near].filter(r=>r.id!==candidate.id&&compatible(candidate,r))
      .map(r=>({id:r.id,gapCm:gap(candidate.geometry,r.geometry)}))
      .filter(r=>r.gapCm<=200).sort((a,b)=>compare(a.id,b.id))
  }
}

// Resolve detail keys separately. The placement compiler sees the resulting object as one field.
export function details(group,rules){
  const values=new Map(),details={},detailEvidence={}
  for(const row of group)for(const [field,value] of Object.entries(row.details)){
    if(value===null)continue // exact nulls remain in original evidence
    if(!values.has(field))values.set(field,[])
    values.get(field).push({...row,value})
  }
  for(const [field,options] of values){
    const choice=rules?.[field]
    let selected
    if(choice){
      const chosen=options.filter(o=>o.source===choice.source&&(!choice.feature||choice.feature===o.feature))
      check(chosen.length===1&&choice.reason?.trim(),'invalid detail decision '+field)
      selected=chosen[0]
    }else{
      check(unique(options.map(o=>o.value)).length===1,'unresolved detail '+field)
      const direct=options.filter(o=>['capture','observation'].includes(o.meaning))
      const pool=direct.length?direct:options
      selected=pool.filter(o=>!pool.some(q=>dates(q.date)[0]>dates(o.date)[1]))
        .sort((a,b)=>compare(json(a.key),json(b.key)))[0]
    }
    const {source,feature,part,date,value}=selected
    details[field]=value
    detailEvidence[field]={source,feature,part,date,confidence:'observed',...(choice&&{reason:choice.reason})}
  }
  return {details,detailEvidence}
}
