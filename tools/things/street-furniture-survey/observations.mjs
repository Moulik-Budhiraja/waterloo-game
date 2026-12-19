import {observations} from '../placement-data/adapters.mjs'
import {dates,hash,json,key,validate} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {osmSelection,pack} from './selections.mjs'

function identity(family,a){
  switch(family){
    case 'light-supports':
      check(a.POLE_USE==='STREETLIGHTING','unverified pole use')
      return ['support','street-light-support']
    case 'sign-supports':
      if(a.MOUNTING_TYPE==='U CHANNEL')return ['support','u-channel']
      return ['attachment',a.MOUNTING_TYPE??'unknown mount']
    case 'fire-hydrants':return ['object','hydrant']
    case 'traffic-calming':return ['site',a.CATEGORY]
    case 'sand-boxes':return ['object',a.CATEGORY]
    default:throw Error('unknown inventory')
  }
}

function municipal(family,{selection:s,data,assetKey},input){
  const features=data.flatMap(p=>p.features)
  check(json(features.map(r=>r.attributes.OBJECTID))===json(s.ids),'selection ID set')
  check(s.count===s.ids.length&&s.ids.length===new Set(s.ids).size,'selection count')
  check(json(pack(features,s.limit))===json(data),'ArcGIS WKID or packed page termination')
  let i=0
  for(const page of s.pages){
    const rows=features.slice(i,i+page.ids.length)
    check(page.wkid===4326&&page.batch.length<=s.limit&&page.limited===(page.offset+page.ids.length<page.batch.length)&&
      json(page.batch.slice(page.offset,page.offset+page.ids.length))===json(page.ids)&&
      json(rows.map(r=>r.attributes.OBJECTID))===json(page.ids)&&
      page.digest===hash(json(rows)),'page digest or returned WKID')
    i+=rows.length
  }
  check(i===s.count,'incomplete page history')
  const ids=new Set()
  input.idField='OBJECTID'
  input.crs='EPSG:4326'
  for(const {attributes:a,geometry:g} of features){
    check(json(Object.keys(a).sort())===json([...(s.fieldsById?.[a.OBJECTID]??s.schema)].sort()),'schema '+a.OBJECTID)
    const id=String(a[assetKey])
    check(a[assetKey]!=null&&key(id)&&!ids.has(id),'missing or repeated durable ID '+id)
    ids.add(id)
    const [role,variant]=identity(family,a)
    const anchor=g.paths?.[0]?.[0]??g.rings?.[0]?.[0]
    check((s.geometry==='Point'&&!anchor)||(s.geometry==='Polyline'&&g.paths&&anchor)||
      (s.geometry==='Polygon'&&g.rings&&anchor),'changed geometry '+id)
    input.objects[a.OBJECTID]={id,variant,confidence:anchor?'inferred':'interpreted',
      reason:anchor?'First path or exterior vertex indexes the site only':'Inventory coordinate used as an approximate footing',
      ...(anchor&&{anchor})}
    if(role==='site')check(anchor,'missing site geometry '+id)
  }
}

export function surveyObservations(family,name,entry){
  const {adapter,city,source,selection,data,id,variant,yaw}=entry
  const input={adapter,file:entry.file,source:name,count:selection.count,map:{},objects:{},
    defaults:{city,support:{kind:'ground',offset:0},confidence:'interpreted'}}
  validate({version:1,sources:{[name]:source},inputs:[input],coverage:[]})
  let purposes={}
  if(adapter==='arcgis'){
    check(source.meaning==='edit'&&selection.edited.slice(0,10)===source.date,'layer edit')
    municipal(family,entry,input)
  }else{
    Object.assign(input.defaults,{id,variant,...(yaw!=null&&{yaw})})
    if(adapter==='osm'){
      purposes=osmSelection(data,selection.counts)
      input.select=Object.keys(purposes).sort()
      for(const node of data.elements){
        if(!input.select.includes(node.type+'/'+node.id))continue
        check(node.version===selection.version&&node.timestamp.slice(0,10)===source.date,'version or edit')
        if(node.tags?.check_date)dates(node.tags.check_date)
      }
      input.defaults.reason='Mapped position, no direct observation of the base'
    }else{
      check(source.meaning==='capture','missing capture date')
      if(adapter==='aerial')input.crs=selection.crs
      else{
        check(adapter==='street-photo','unknown source')
        for(const m of data)check(m.frame&&m.level&&m.scale==='metres'&&Number.isFinite(m.planYaw)&&
          m.method&&new Set(m.controls).size>=2&&m.fit,'photo fit requires depth, scale, level and two controls')
      }
    }
  }
  const rows=observations(data,input,source).map(o=>{
    const {feature,part,properties:a,fields:{geometry,anchor}}=o
    const [role]=adapter==='arcgis'?identity(family,a):['object']
    const details=adapter==='street-photo'?{attachment:feature,inventoryId:o.original.inventoryId,capacity:o.original.capacity}:a
    const snapshot=selection.edited??o.original.timestamp??source.date
    const typed=adapter==='arcgis'?'OBJECTID/'+feature:adapter==='osm'?feature:adapter+'/'+feature
    const key=[source.publisher,selection.layer??source.locator,snapshot,typed,part]
    return {id:o.id,source:name,feature,part,key,role,geometry,anchor,details,date:source.date,yaw:o.fields.yaw,
      meaning:source.meaning,purposes:purposes[feature]??[],original:o.original,
      side:null,level:o.original.level??null,confidence:o.confidence}
  })
  return {rows,input}
}
