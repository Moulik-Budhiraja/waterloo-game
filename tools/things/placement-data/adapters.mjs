import {pair,requireValue as check,shape} from './geometry.mjs'
import {ring} from '../../../src/things/placement-data/spatial.ts'

function polygons(outers,inners){
  const parts=outers.map(o=>[o])
  for(const hole of inners){
    const matches=parts.filter(([o])=>ring(o,hole[0])===1)
    check(matches.length===1,'ambiguous inner ring')
    matches[0].push(hole)
  }
  check(parts.length,'missing shell')
  return parts.length===1?{type:'Polygon',coordinates:parts[0]}:{type:'MultiPolygon',coordinates:parts}
}
function osm(data,input){
  const all=new Map()
  for(const e of data.elements){
    const key=e.type+'/'+e.id
    check(['node','way','relation'].includes(e.type)&&Number.isSafeInteger(e.id)&&!all.has(key),'duplicate or invalid '+key)
    all.set(key,e)
  }
  const get=k=>{check(all.has(k),'missing '+k);return all.get(k)}
  const coords=ids=>ids.map(id=>{const n=get('node/'+id);return [n.lon,n.lat]})
  function join(members){
    const segments=members.map(m=>{
      check(m.type==='way','unsupported member '+m.ref)
      return [...get('way/'+m.ref).nodes]
    }).sort((a,b)=>String(a)<String(b)?-1:1)
    const rings=[]
    while(segments.length){
      const ids=segments.shift()
      while(ids[0]!==ids.at(-1)){
        const end=ids.at(-1)
        const matches=segments.filter(s=>s[0]===end||s.at(-1)===end)
        check(matches.length===1,'ambiguous or incomplete join '+end)
        const s=segments.splice(segments.indexOf(matches[0]),1)[0]
        if(s[0]!==end)s.reverse()
        ids.push(...s.slice(1))
      }
      rings.push(coords(ids))
    }
    return rings
  }
  return (input.select??[...all.keys()]).map(key=>{
    const e=get(key)
    let geometry
    try{
      if(e.type==='node')geometry={type:'Point',coordinates:[e.lon,e.lat]}
      if(e.type==='way'){
        const path=coords(e.nodes)
        geometry=input.area?{type:'Polygon',coordinates:[path]}:{type:'LineString',coordinates:path}
      }
      if(e.type==='relation'){
        check(e.tags?.type==='multipolygon'&&e.members.every(m=>['outer','inner'].includes(m.role)),'unsupported relation')
        geometry=polygons(...['outer','inner'].map(role=>join(e.members.filter(m=>m.role===role))))
      }
    }catch(error){throw Error(key+' '+error.message)}
    return {key,geometry,properties:e.tags??{},original:e,crs:'EPSG:4326'}
  })
}
function arc(data,input){
  check(Array.isArray(data)&&data.length,'ArcGIS pages')
  let last
  return data.flatMap((page,i)=>{
    check((page.exceededTransferLimit??false)===(i<data.length-1),'page termination '+i)
    return page.features.map(({attributes,geometry:g,spatialReference})=>{
      const id=attributes[input.idField]
      check(['number','string'].includes(typeof id)&&(last===undefined||typeof id===typeof last&&id>last),'page order '+id)
      last=id
      const wkid=g.spatialReference?.wkid??spatialReference?.wkid??page.spatialReference?.wkid
      const crs=wkid?'EPSG:'+wkid:input.crs
      check(crs&&(!input.crs||input.crs===crs),'ArcGIS coordinate system')
      let geometry
      if(g.rings){
        const clockwise=r=>r.reduce((sum,[x,y],i)=>i?sum+(x-r[i-1][0])*(y+r[i-1][1]):sum,0)>0
        geometry=polygons(g.rings.filter(clockwise),g.rings.filter(r=>!clockwise(r)))
      }else if(g.paths)geometry={type:'MultiLineString',coordinates:g.paths}
      else if(g.points)geometry={type:'MultiPoint',coordinates:g.points}
      else geometry={type:'Point',coordinates:[g.x,g.y]}
      return {key:String(id),properties:attributes,geometry,crs,original:g}
    })
  })
}
export function aerial(m){
  const [w,h]=m.size,[a,b,c,d]=m.extent
  check(pair(m.size)&&Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&m.extent.length===4&&m.extent.every(Number.isFinite)&&a<c&&b<d&&m.registration?.trim()&&m.layer!=null,'crop metadata')
  check(pair(m.pixel)&&(m.centres===undefined||typeof m.centres==='boolean')&&(!m.centres||m.pixel.every(Number.isInteger)),'pixel')
  const [x,y]=m.pixel.map(v=>v+(m.centres===true ? .5 : 0))
  check(x>=0&&x<=w&&y>=0&&y<=h,'pixel outside crop')
  return [a+(c-a)*x/w,d-(d-b)*y/h]
}
function features(data,input){
  switch(input.adapter){
    case 'osm':return osm(data,input)
    case 'arcgis':return arc(data,input)
    case 'geojson':return (data.type==='FeatureCollection'?data.features:[data]).map(f=>{
      check(f.type==='Feature','GeoJSON feature')
      return {key:f.id??f.properties[input.idField],geometry:f.geometry,original:f.geometry,properties:f.properties??{},crs:'EPSG:4326'}
    })
    case 'survey':return data.map(m=>({key:m.id,geometry:m.geometry,original:m.geometry,properties:m.properties??{},crs:'game',anchor:m.anchor}))
    case 'aerial':
    case 'street-photo':return data.map(m=>{
      const photo=input.adapter==='street-photo'
      if(photo)check(pair(m.fit)&&m.controls?.length&&m.controls.every(v=>v.trim())&&(pair(m.annotation)||m.annotation?.length>=3&&m.annotation.every(pair)),'photo fit or annotation '+m.id)
      return {key:m.id,properties:m.properties??{},original:m,crs:photo?'game':input.crs,
        geometry:{type:'Point',coordinates:photo?m.fit:aerial(m)}}
    })
    default:throw Error('unknown adapter')
  }
}
export function observations(data,input,source){
  const rows=features(data,input)
  check(rows.length===input.count,'source count')
  const seen=new Set()
  return rows.flatMap(({key,properties,original,geometry,crs,anchor},i)=>{
    check(key!=null&&String(key)&&!seen.has(String(key)),'duplicate feature '+key)
    seen.add(String(key))
    const mapped=Object.fromEntries(Object.entries(input.map).map(([field,name])=>[field,properties[name]]))
    const settings=Object.hasOwn(input.objects??{},key)?input.objects[key]:{}
    check(!Array.isArray(settings)||settings.length,'empty parts '+key)
    return (Array.isArray(settings)?settings:[settings]).map(s=>{
      try{
        const {id,part,anchor:fit,confidence,reason,...fields}={...input.defaults,...mapped,...s}
        check(!Array.isArray(settings)||part,'missing part')
        if(fields.yaw===Math.PI)fields.yaw=-Math.PI
        if(input.adapter==='osm'&&original.timestamp)check(Number.isFinite(Date.parse(original.timestamp)),'OSM timestamp')
        const position=shape(geometry,crs,source.correction,fit??anchor)
        return {id,part:part??'',feature:String(key),source:input.source,original,confidence,reason,
          fields:{...fields,...position},properties}
      }catch(e){throw Error('row '+(i+1)+' '+key+' '+e.message)}
    })
  })
}
