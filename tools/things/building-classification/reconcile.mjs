import assert from 'node:assert/strict'
import {ShapeUtils,Vector2} from 'three'
import {shape} from '../placement-data/geometry.mjs'
import {dates,compare} from '../placement-data/records.mjs'
import {interior,add,source} from './survey.mjs'

// Clip disjoint filled triangles in placement centimetres, including holes.
function triangles(g){
  if(g.type==='MultiPolygon')return g.coordinates.flatMap(coordinates=>triangles({type:'Polygon',coordinates}))
  const rings=shape(g,'game',null,g.coordinates[0][0]).geometry.coordinates
  const [shell,...holes]=rings.map(r=>r.slice(0,-1).map(p=>new Vector2(...p)))
  const points=[shell,...holes].flat()
  return ShapeUtils.triangulateShape(shell,holes).map(t=>t.map(i=>points[i]))
}
const area=p=>Math.abs(ShapeUtils.area(p))
function clip(poly,a,b){
  const side=p=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)
  const out=[]
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q)
    if(u>=0)out.push(p)
    if((u<0)!==(v<0))out.push(p.clone().lerp(q,u/(u-v)))
  }
  return out
}
export function overlap(left,right){
  const a=triangles(left),b=triangles(right)
  let shared=0
  for(const t of a)for(const [p,q,r] of b)shared+=area(clip(clip(clip(t,p,q),q,r),r,p))
  return [a,b].map(ts=>Math.min(1,shared/ts.reduce((n,t)=>n+area(t),0)))
}
export function reconcile(rows,decisions={}){
  const sorted=rows.slice().sort((a,b)=>compare(a.key,b.key))
  const neighbours=new Map(sorted.map(r=>[r,[]]))
  for(const [i,a] of sorted.entries())for(const b of sorted.slice(i+1)){
    const scores=overlap(a.geometry,b.geometry)
    if(scores[0]||a.address&&a.address===b.address||a.displaced===b.key||b.displaced===a.key){
      neighbours.get(a).push({other:b,scores})
      neighbours.get(b).push({other:a,scores:scores.slice().reverse()})
    }
  }
  const result=[],used=new Set()
  for(const a of sorted){
    if(used.has(a))continue
    const links=neighbours.get(a)
    if(!links.length){result.push({id:a.key,links:[a.key]});continue}
    const {other:b,scores}=links[0],decision=decisions[a.key]
    const unique=links.length===1&&neighbours.get(b).length===1
    const compatible=a.generation&&a.generation===b.generation&&!a.part&&!b.part&&
      (!a.address||!b.address||a.address===b.address)&&(!a.owner||!b.owner||a.owner===b.owner)&&
      (a.owner&&a.owner===b.owner||a.address&&a.address===b.address)
    if(decision){
      dates(decision.date)
      assert(unique&&decision.with===b.key&&decision.reason?.trim())
    }
    if(unique&&(decision||compatible&&scores.every(x=>x>=.8))){
      result.push({id:a.key,links:[a.key,b.key],scores,decision:decision??'automatic'})
      used.add(b)
    }else result.push({review:a.key,conflicts:links.map(l=>l.other.key),scores})
  }
  return result
}

// Survey decisions retain the coarse alias alongside each measured child edge.
export function register(files,key,observations,meta){
  const c=files.family,rows=[],objects={}
  for(const row of observations.slice().sort((a,b)=>compare(a.id,b.id))){
    const {id,geometry,attributes={},status,completion,retired,replaces,parts}=row
    if(['APPROVED SITE PLAN','PERMIT ISSUED'].includes(status)&&!completion){
      c.review.push({id,reason:status,sources:[key],observation:row})
      continue
    }
    for(const event of [completion,retired].filter(Boolean)){
      dates(event.date)
      assert(event.reason?.trim())
    }
    if(retired||replaces)c.decisions[id]={...c.decisions[id],retired,replaces}
    rows.push({id,geometry,anchor:interior(geometry),properties:row})
    if(!parts)objects[id]={id,attributes:{...attributes,completion}}
    else{
      dates(row.date)
      assert(parts.length>1&&row.reason?.trim())
      objects[id]=parts.map(({part,id})=>{
        c.decisions[id]={merged:row.reason,fields:{geometry:{source:key+'-parts',reason:row.reason}}}
        return {id,part}
      })
    }
  }
  add(files,key,meta,rows,{objects})
  const children=observations.flatMap(o=>o.parts??[])
  if(children.length)register(files,key+'-parts',children,meta)
}
export const testSource=source('Waterloo Walk','survey','https://world.moulik.dev/','isolated acceptance survey','2026-12-19','observation')
