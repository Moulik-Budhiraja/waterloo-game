import {project,requireValue as check} from '../placement-data/geometry.mjs'
import {observations} from '../placement-data/adapters.mjs'
import {compare,hash,json} from '../placement-data/records.mjs'
import {cell,side,touched,filled} from '../../../src/things/placement-data/spatial.ts'
import {cities,feeds} from './feeds.mjs'
import {typed} from './osm.mjs'
import {gap} from './match.mjs'

export const metres=p=>Array.isArray(p)?p.map(metres):p/100
export const cellBox=([x,y])=>[x*side,y*side,(x+1)*side,(y+1)*side]
export const millimetres=v=>Math.round(v*1000)/1000

// The original path remains in the locked input, including repeated projected vertices.
export function road(area,row,dispute=false){
  const {attributes:a,geometry:g}=row
  const segment=String(a.SEGMENT_ID??a.ROADSEGMENTID)
  const key=area+'/'+segment+(dispute?'/oid-'+a.OBJECTID:'')
  const paths=g.paths.map(path=>path.map(p=>project(p,'EPSG:4326')))
  return {area,city:cities[area],segment,key,dispute,oid:a.OBJECTID,street:a.STREET_NAME??a.STREET??null,
    from:a.FROM_STREET,to:a.TO_STREET,paths}
}
export function roads(atlas,includeNetwork=true){
  const rows=[],index=new Map(),known=new Map()
  for(const f of feeds.filter(f=>f.family==='roads')){
    const {rows:features}=atlas.arc(f),counts=new Map()
    for(const {attributes:a} of features)counts.set(a[f.asset],(counts.get(a[f.asset])??0)+1)
    for(const feat of features){
      const row=road(f.area,feat,counts.get(feat.attributes[f.asset])>1)
      rows.push(row)
      for(const xy of touched({type:'MultiLineString',coordinates:row.paths})){
        const key=String(xy)
        if(!index.has(key))index.set(key,[])
        index.get(key).push(row)
      }
    }
  }
  if(includeNetwork)for(const [area,city] of Object.entries(cities)){
    const {elements,totals}=atlas.get('ways-'+area.toLowerCase())
    check(totals.ways===elements.length&&new Set(elements.map(typed)).size===elements.length,'OSM highway count')
    for(const e of elements){
      const key=typed(e)
      if(known.has(key)){
        known.get(key).city='both'
        continue
      }
      check(e.nodes.length===e.geometry.length&&e.geometry.length>=2,'OSM way members '+key)
      const path=e.geometry.map(({lon,lat})=>project([lon,lat],'EPSG:4326'))
      const r={key:'osm/'+key,area,city,segment:key,street:e.tags.name??null,from:e.nodes[0],to:e.nodes.at(-1),
        paths:[path],kind:e.tags.highway,level:e.tags.layer??null}
      // An overlap is a review suggestion only. No visibility transfers across this link.
      if(!e.tags.bridge&&!e.tags.tunnel&&!Number(e.tags.layer)){
        const near=new Set(touched({type:'LineString',coordinates:path}).flatMap(xy=>index.get(String(xy))??[]))
        const eligible=[...near].filter(m=>m.area===area&&(!r.street||!m.street||
          m.street.split(' ')[0]===r.street.split(' ')[0].toUpperCase()))
        r.overlaps=eligible.filter(m=>[path[0],path.at(-1)].some(p=>
          gap({type:'Point',coordinates:p},{type:'MultiLineString',coordinates:m.paths})<=200)).map(m=>m.key).sort()
      }
      known.set(key,r)
      rows.push(r)
    }
  }
  return rows.sort((a,b)=>compare(a.city,b.city)||compare(a.street??'',b.street??'')||compare(a.key,b.key))
}

export function streetAreas(segment){
  const {paths,...info}=segment
  return paths.flatMap((path,component)=>{
    const length=millimetres(path.reduce((s,[x,z],i)=>i?s+Math.hypot(x-path[i-1][0],z-path[i-1][1])/100:0,0))
    const revision=hash(json(path))
    const adjacent=touched({type:'LineString',coordinates:path}).map(xy=>segment.area+'/cell/'+xy)
    return ['carriageway','left','right'].map(side=>({...info,component,length,side,revision,
      key:segment.key+'/'+component+'/'+side,path:metres(path),adjacent}))
  })
}

export function outlines(atlas){
  const f=feeds.find(f=>f.family==='bounds')
  const {rows,source}=atlas.arc(f)
  return rows.map(row=>{
    const {geometry}=observations([{features:[row],spatialReference:{wkid:4326}}],
      {adapter:'arcgis',map:{},idField:'OBJECTID',count:1,defaults:{anchor:row.geometry.rings[0][0]}},source)[0].fields
    const a=row.attributes,area=a.MUNICIPALITYID===100?'W':'K'
    check(cities[area].toUpperCase()===a.MUNICIPALITY,'boundary identity')
    return {area,city:cities[area],geometry,source,date:new Date(a.SOURCE_DATE).toISOString().slice(0,10)}
  })
}

// Clip each oriented ring independently. The box mask and original polygon retain the
// exact half-open test, including holes and disconnected portions along the cut.
export function clip(ring,rect){
  let points=ring.slice(1)
  for(const [index,bound] of rect.entries()){
    const axis=index%2,sign=index<2?1:-1
    const next=[]
    for(let i=0;i<points.length;i++){
      const a=points[(i+points.length-1)%points.length],b=points[i]
      const start=(a[axis]-bound)*sign>=0,end=(b[axis]-bound)*sign>=0
      if(start!==end){
        const t=(bound-a[axis])/(b[axis]-a[axis])
        next.push(a.map((v,j)=>j===axis?bound:v+t*(b[j]-v)))
      }
      if(end)next.push(b)
    }
    points=next
  }
  return points.length?[...points,points[0]]:[]
}
export function grid(polygons){
  const result=new Map()
  for(const {area,city,geometry} of polygons){
    const parts=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates
    for(const xy of touched(geometry)){
      const key=area+'/cell/'+xy,rect=cellBox(xy)
      const clipped=parts.map(rings=>rings.map(r=>clip(r,rect)).filter(r=>r.length)).filter(p=>p.length)
      result.set(key,{area,city,key,cell:xy,rect:metres(rect),polygons:metres(clipped),revision:hash(json(clipped))})
    }
  }
  return result
}

// An independent exhaustive scan of the bounding boxes, without the recursive index.
export function scan(polygons){
  const result=[]
  for(const {area,geometry} of polygons){
    const pieces=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates
    for(const poly of pieces){
      const ranges=[0,1].map(i=>poly[0].map(p=>cell(p[i])))
      for(let x=Math.min(...ranges[0]);x<=Math.max(...ranges[0]);x++)
        for(let z=Math.min(...ranges[1]);z<=Math.max(...ranges[1]);z++){
          const box=cellBox([x,z])
          const areaOf=r=>Math.abs(clip(r,box).reduce((n,[a,b],i,q)=>i?n+q[i-1][0]*b-a*q[i-1][1]:n,0))
          const size=areaOf(poly[0])-poly.slice(1).reduce((s,h)=>s+areaOf(h),0)
          const vertex=poly.some(r=>r.some(([a,b])=>a>=box[0]&&a<box[2]&&b>=box[1]&&b<box[3]))
          if(size>0||vertex||filled(poly,box.slice(0,2)))result.push(area+'/cell/'+[x,z])
        }
    }
  }
  return [...new Set(result)].sort()
}
