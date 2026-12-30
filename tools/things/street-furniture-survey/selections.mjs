import {requireValue as check} from '../placement-data/geometry.mjs'
import {hash,json} from '../placement-data/records.mjs'

// A retry supersedes even a transport which ignores AbortSignal.
export function generations(){
  let controller
  return {
    stop(){controller?.abort(Error('superseded survey generation'))},
    async start(load,commit){
      this.stop()
      controller=new AbortController()
      const {signal}=controller
      const result=await load(signal)
      signal.throwIfAborted()
      return commit(result)
    }
  }
}

const ordered=ids=>[...ids].sort((a,b)=>a-b)
const same=(a,b)=>json(a)===json(b)
function validateHeader({count,ids,edited,limit,schema,native}){
  check(Array.isArray(ids)&&ids.every(Number.isSafeInteger)&&new Set(ids).size===count&&count===ids.length,'selection count or duplicate ID')
  check(Number.isSafeInteger(limit)&&limit>0&&schema.includes('OBJECTID')&&Number.isInteger(native)&&
    Number.isFinite(Date.parse(edited)),'selection metadata')
}

export function pack(features,limit){
  check(Number.isSafeInteger(limit)&&limit>0,'page limit')
  const pages=[]
  for(let i=0;i<features.length||!i;i+=limit)pages.push({
    spatialReference:{wkid:4326},features:features.slice(i,i+limit),exceededTransferLimit:i+limit<features.length
  })
  return pages
}

// Convenience for a complete selection delivered in several independently limited requests.
// Never turn a truncated last response into a valid end page.
export async function arcSelection(provider,signal){
  const read=async promise=>{
    const result=await promise
    signal?.throwIfAborted()
    check(result&&!result.error&&!result.remark,'unavailable selection')
    return result
  }
  const header=await read(provider.header(signal))
  validateHeader(header)
  const ids=ordered(header.ids),features=[],pages=[]
  for(let i=0;i<ids.length;i+=header.limit){
    const batch=ids.slice(i,i+header.limit)
    let offset=0
    do {
      const page=await read(provider.page(batch,offset,signal))
      check(page.spatialReference?.wkid===4326,'unexpected returned WKID '+page.spatialReference?.wkid)
      check(page.features?.length,'missing page at '+batch[offset])
      const received=[]
      for(const row of page.features){
        const id=row.attributes?.OBJECTID
        check(offset<batch.length&&id===batch[offset++],'page order, duplicate or missing OBJECTID '+id)
        if(!row.geometry&&provider.reviewMissing)provider.reviewMissing(id)
        else check(row.geometry&&[row.geometry.spatialReference,row.spatialReference].every(s=>!s||s.wkid===4326),'geometry or WKID '+id)
        const expected=header.fieldsById?.[id]??header.schema
        check(same(Object.keys(row.attributes).sort(),[...expected].sort()),'changed schema '+id)
        features.push(row)
        received.push(id)
      }
      const more=page.exceededTransferLimit??false
      check(more===(offset<batch.length),'short or unterminated page '+batch[0])
      pages.push({ids:received,wkid:page.spatialReference.wkid,limited:more,offset:offset-received.length,
        batch,digest:hash(json(page.features))})
    }while(offset<batch.length)
  }
  const end=await read(provider.header(signal))
  validateHeader(end)
  check(same({...end,ids:ordered(end.ids)},{...header,ids}),'changed selection, schema or watermark')
  return {selection:{...header,ids,pages},data:pack(features,header.limit)}
}

export function recorded(layer,meta,samples){
  const rows=samples.filter(s=>s.layer===layer).map(({attributes,geometry})=>({attributes,geometry}))
    .sort((a,b)=>a.attributes.OBJECTID-b.attributes.OBJECTID)
  const ids=rows.map(r=>r.attributes.OBJECTID)
  const fieldsById=Object.fromEntries(rows.map(r=>[r.attributes.OBJECTID,Object.keys(r.attributes).sort()]))
  return {
    header:()=>({layer,ids,count:ids.length,edited:meta.edited,native:meta.crs,limit:meta.limit,
      geometry:meta.geometry,fieldsById,schema:[...new Set(Object.values(fieldsById).flat())].sort()}),
    page:(batch,offset)=>({features:rows.filter(r=>batch.includes(r.attributes.OBJECTID)).slice(offset),
      spatialReference:{wkid:4326},exceededTransferLimit:false})
  }
}

// Same selection as the controls, never a request for the entire service or for private fields.
export function municipal(url,ids,fields){
  const query=async(path,params,signal)=>{
    const response=await fetch(url+path+'?'+new URLSearchParams({...params,f:'json'}),{signal})
    check(response.ok,'service HTTP '+response.status)
    const result=await response.json()
    check(!result.error,'ArcGIS error '+result.error?.code)
    return result
  }
  const where='OBJECTID IN ('+ordered(ids).join(',')+')'
  return {
    async header(signal){
      const m=await query('',{},signal)
      const schema=fields.map(name=>{
        check(m.fields.some(f=>f.name===name),'schema '+name)
        return name
      })
      const {count}=await query('/query',{where,returnCountOnly:true},signal)
      const {objectIds}=await query('/query',{where,returnIdsOnly:true},signal)
      check(same(ordered(objectIds),ordered(ids)),'missing control ID')
      return {ids:objectIds,count,edited:new Date(m.editingInfo.lastEditDate).toISOString(),limit:m.maxRecordCount,
        native:m.extent.spatialReference.wkid,geometry:m.geometryType.replace('esriGeometry',''),schema,
        types:m.fields.filter(f=>fields.includes(f.name)).map(({name,type})=>[name,type]),where}
    },
    page:(batch,offset,signal)=>query('/query',{objectIds:batch.join(','),outFields:fields.join(','),
      orderByFields:'OBJECTID ASC',returnGeometry:true,outSR:4326,resultOffset:offset},signal)
  }
}

const matches=[
  ['highway','street_lamp'],['highway','stop'],['amenity','bench'],['highway','bus_stop'],
  ['amenity','waste_basket'],['amenity','bicycle_parking'],['power','pole'],['emergency','fire_hydrant'],
  ['man_made','manhole'],['leisure','playground'],['tourism','artwork'],['traffic_sign'],
  ['highway','traffic_signals'],['traffic_calming'],['public_transport','platform']
]
export function osmSelection(data,counts){
  check(!data.remark&&Array.isArray(data.elements),'incomplete Overpass selection')
  const selected={},actual={node:0,way:0,relation:0}
  for(const {type,id,tags={},version,timestamp} of data.elements){
    const purposes=matches.filter(([k,v])=>Object.hasOwn(tags,k)&&(!v||tags[k]===v)).map(([k])=>k+'='+tags[k])
    if(!purposes.length)continue
    const key=type+'/'+id
    check(Object.hasOwn(actual,type)&&!selected[key]&&Number.isInteger(version)&&Number.isFinite(Date.parse(timestamp)),'OSM identity '+key)
    selected[key]=purposes
    actual[type]++
  }
  check(same(counts,actual),'OSM type counts')
  return selected
}
