import fs from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import {join} from 'node:path'
import {hash,json} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {arcSelection} from './selections.mjs'
import {controls} from './controls.mjs'
import {feeds} from './feeds.mjs'

export function cacheFile(dir,name,read){
  const file=join(dir,name+'.json')
  if(fs.existsSync(file))return JSON.parse(fs.readFileSync(file))
  return Promise.resolve(read()).then(value=>{
    const temp=file+'.'+process.pid
    fs.writeFileSync(temp,json(value))
    fs.renameSync(temp,file)
    return value
  })
}
export async function request(url,params,signal,post=false){
  let last
  for(let n=0;n<3;n++){
    signal.throwIfAborted()
    if(n)await wait(5000*2**n,null,{signal})
    try{
      const body=new URLSearchParams(params),options={headers:{'User-Agent':'WaterlooWalk/1.0 (https://world.moulik.dev/; OSM city placement survey)'},signal:AbortSignal.any([signal,AbortSignal.timeout(150000)])}
      const response=await (post?fetch(url,{...options,method:'POST',body}):fetch(url+'?'+body,options))
      check(response.ok,'HTTP '+response.status)
      const result=await response.json()
      check(!result.error&&!result.remark,result.error?.message??result.remark)
      return result
    }catch(error){last=error}
  }
  throw last
}

export async function download(feed,dir,signal){
  const {url,where,schema,layer,area}=feed
  const query=(params,post=false)=>request(url+'/query',{...params,f:'json'},signal,post)
  const fields={outFields:schema.join(','),orderByFields:'OBJECTID ASC',outSR:4326,returnGeometry:true}
  const missing=[]
  let prefix
  const result=await arcSelection({
    reviewMissing:id=>missing.push(id),
    async header(){
      const meta=await request(url,{f:'json'},signal)
      const types=schema.map(k=>{
        const field=meta.fields.find(f=>f.name===k)
        check(field,layer+' missing field '+k)
        return [k,field.type]
      })
      const {count}=await query({where,returnCountOnly:true})
      const {objectIds}=await query({where,returnIdsOnly:true})
      const ids=objectIds.sort((a,b)=>a-b)
      const header={layer,schema,types,ids,count,where,limit:meta.maxRecordCount,item:meta.serviceItemId??null,
        native:meta.extent.spatialReference.wkid,geometry:meta.geometryType.replace('esriGeometry',''),
        edited:new Date(meta.editingInfo.lastEditDate).toISOString()}
      prefix=hash(json(header))
      return header
    },
    async page(batch,offset){
      const name=prefix+'-'+batch[0]+'-'+offset
      const raw=await cacheFile(dir,name,()=>query({...fields,objectIds:batch.join(','),resultOffset:offset},true))
      return {features:raw.features,spatialReference:raw.spatialReference,exceededTransferLimit:raw.exceededTransferLimit}
    }
  },signal)
  const {selection:s,data}=result
  const publisher=controls.credit[area]
  const source={publisher,url,locator:layer,kind:'municipal',meaning:'edit',date:s.edited.slice(0,10),
    retrieved:new Date().toISOString().slice(0,10),
    licence:s.item?'https://www.arcgis.com/home/item.html?id='+s.item:
      area==='W'?'https://data.waterloo.ca/':'https://open-kitchenergis.opendata.arcgis.com/',
    credit:area==='W'?publisher:'Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener.'}
  return {source,selection:{...s,...(missing.length&&{missing}),queries:{metadata:'?f=json',selectors:['returnCountOnly','returnIdsOnly'],
    page:{method:'POST',...fields,f:'json',objectIds:'batch',resultOffset:'offset'}}},data}
}

export async function cities(dir,signal,only=feeds){
  for(const feed of only){
    signal.throwIfAborted()
    try{
      const {selection}=await cacheFile(dir,feed.key,()=>download(feed,dir,signal))
      console.log(feed.layer,selection.count,selection.edited)
    }catch(error){console.error(feed.layer,error.message)}
  }
}
