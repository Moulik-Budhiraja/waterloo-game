import fs from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {controlsFor} from '../placement-data/examples.mjs'
import {hash,json} from '../placement-data/records.mjs'
import {arcSelection,municipal,recorded} from './selections.mjs'

export const owner='street-furniture-survey'
const controlBytes=fs.readFileSync(new URL('../../world/findings/spec-street-furniture-survey/controls.json',import.meta.url))
export const controls=JSON.parse(controlBytes)
const inventory={
  'fire-hydrants':['W/Water_Distribution_Hydrants','ASSET_ID','0477a0154af1425d83624a0055986a7a'],
  'light-supports':['K/Hydro_Poles','G3E_FID','fffc48fff1aa476c83e8f21cfcd2ce54'],
  'sand-boxes':['K/Road_Sand_Box','ROADSANDBOXID','e7991f2277ec40c3a23d66ae1c7b5d8e'],
  'sign-supports':['K/Traffic_Poles','TRAFFICPOLEID','462f27094427466a965d68e5ee50b9e3'],
  'traffic-calming':['K/Traffic_Calming','TRAFFICCALMINGID','2751362c6d5046d997fe166aa6f6e11a']
}
export const families=['bike-racks',...Object.keys(inventory),'waste-bins']

async function city(family,live,signal,provider){
  const [layer,assetKey,item]=inventory[family],area=layer[0]
  const url=controls.bases[area]+layer.slice(2)+controls.layerSuffix
  const saved=recorded(layer,controls.layers[layer],controls.samples)
  const {ids,schema}=saved.header()
  const service=provider??(live?municipal(url,ids,schema):saved)
  const {selection,data}=await arcSelection(service,signal)
  const publisher=controls.credit[area]
  const queries=live?{
    metadata:controls.metadata,where:selection.where,selection:['returnCountOnly','returnIdsOnly'],
    page:{orderByFields:'OBJECTID ASC',outFields:schema.join(','),outSR:4326,returnGeometry:true,f:'json'}
  }:ids.map(id=>{
    const sample=controls.samples.find(s=>s.layer===layer&&s.attributes.OBJECTID===id)
    return controls.sampleQuery.replace('{OBJECTID}',id).replace('{comma-separated attribute keys}',Object.keys(sample.attributes).join(','))
  })
  return {inventory:{
    adapter:'arcgis',assetKey,city:area==='W'?'Waterloo':'Kitchener',data,
    selection:{...selection,layer,queries,scope:'Selected OBJECTIDs only',
      ...(!live&&{controlsDigest:hash(controlBytes),pageSource:'Repacked local controls. Original queries selected one ID each.'})},
    source:{publisher,url,kind:'municipal',date:selection.edited.slice(0,10),meaning:'edit',
      retrieved:live?new Date().toISOString().slice(0,10):controls.retrieved,
      locator:layer+' OBJECTID '+ids.join(','),licence:'https://www.arcgis.com/home/item.html?id='+item,
      credit:area==='W'?publisher:'Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener.'}
  }}
}

function physics(root,family){
  // The placement examples also write unrelated probes. Confine them to the caller's scratch area.
  const temp=fs.mkdtempSync(join(dirname(resolve(root)),'.survey-examples-'))
  try{
    const {bins,racks}=controlsFor(temp)
    const files=family==='waste-bins'?bins:racks
    const result={}
    for(const {source:key,adapter,count,defaults,crs} of files.family.inputs){
      const source=files.family.sources[key],data=files[key]
      const selection={count,query:source.url,crs:crs??(adapter==='osm'?'EPSG:4326':'game')}
      if(adapter==='osm'){
        const node=data.elements[0]
        Object.assign(node,{version:2,timestamp:'2026-11-09T00:48:29Z'})
        node.tags.check_date='2026-11-08'
        source.date=node.timestamp.slice(0,10)
        Object.assign(selection,{query:'https://api.openstreetmap.org/api/0.6/node/7613131687/history.json',
          version:2,counts:{node:1,way:0,relation:0},fields:['type','id','version','timestamp','lon','lat','tags']})
      }else if(adapter==='aerial'){
        selection.query=source.url.replace(/44$/,'export?bbox=537040,4813110,537110,4813170&bboxSR=26917&imageSR=26917&size=1400,1200&format=png&layers=show:44&f=image')
        Object.assign(data[0],{convention:'upper left pixel edges',visible:'Physics lawn corner beside walk',
          registration:'Layer 44 plan, layer 42 translation check on three ground marks, D held out. No offset applied to layer 44.',
          residualsM:[.069,.134,.075],heldOutM:.422,obstructions:'Outline cannot resolve opposite facings'})
      }else{
        Object.assign(data[0],{capacity:8,inventoryId:defaults.id.slice(5),method:'Hoop foot homography in Physics plan. Piers at 3.668 m, rack centre 0.75 m from glass.',
          level:'ground',scale:'metres',planYaw:.463022251,glassOffsetsM:[.57,.8],residualRangeM:[-.18,.05],
          camera:null,direction:null,visible:key==='photo-529'?'Door bay':'Along glazing toward door bay',
          obstructions:key==='photo-529'?'Bicycles on rack 65':'Bicycles on adjacent rack 65'})
      }
      result[key]={adapter,source,data,selection,city:files.city,id:defaults.id,variant:defaults.variant,...(defaults.yaw!=null&&{yaw:defaults.yaw})}
    }
    return result
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
}

export async function collect(root,family,{live=false,signal,provider}={}){
  const inputs=Object.hasOwn(inventory,family)?await city(family,live,signal,provider):physics(root,family)
  signal?.throwIfAborted()
  return inputs
}

export function initialDecisions(family){
  if(family!=='waste-bins')return {}
  return {physics:{
    decision:'same',members:['pin/node/7613131687','image/corner'],
    reason:'The checked basket and the single station footprint share the Physics lawn corner beside the walk.',
    fields:{
      geometry:{source:'image',reason:'The registered aerial locates the footprint. The later OSM check confirms existence only.'},
      yaw:{source:'image',confidence:'inferred',reason:'Faces the southwest paving. Opposite facing remains possible.'}
    }
  }}
}

export function requiredSources(family){
  return family==='waste-bins'?['image','pin']:family==='bike-racks'?['photo-529','photo-544']:['inventory']
}

export function lock(family,inputs){
  const sources={}
  for(const [key,{data,...info}] of Object.entries(inputs)){
    const digest=hash(json(data))
    sources[key]={...info,digest,file:key+'-'+digest+'.json'}
  }
  const body={family,version:1,sources}
  return {...body,revision:hash(json(body))}
}
