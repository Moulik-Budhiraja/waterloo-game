import {id} from './census.mjs'
import {controls} from './controls.mjs'

export function crossing(){
 const data=controls()
 const r={id:id('crossing'),source:'crossing',anchor:[0,2],city:'Waterloo',kind:'building',code:'TEST',name:'Crossing',
  status:'open',owner:null,affiliations:null,levelIds:['1','2'],floorCount:2,levels:[{key:'1'},{key:'2'}]}
 data.directory.push(r)
 const properties={fixture:true,city:r.city}
 data.places.push({id:'crossing',anchor:r.anchor,properties:{...properties,key:'crossing',variant:r.kind,attributes:r},
  geometry:{type:'Polygon',coordinates:[[[-1,1],[1,1],[1,3],[-1,3],[-1,1]]]}})
 for(const level of [1,2]){
  const key='crossing-'+level
  data.entrances.push({id:key,geometry:{type:'Point',coordinates:r.anchor},properties:{...properties,key,variant:'candidate',
   support:{kind:'parent',parent:r.id,level,offset:0},attributes:{parent:r.id,level:String(level),portal:null}}})
 }
 return data
}

export function expanded(){
 const data=controls()
 for(const r of data.directory.filter(r=>r.city==='Kitchener')){
  const key='copy-'+r.code.toLowerCase()
  data.directory.push({...r,id:id(key),source:key,anchor:[r.anchor[0]+32768,r.anchor[1]],name:'Copy of '+r.name,
   code:'COPY-'+r.code,aliases:[]})
 }
 return data
}
