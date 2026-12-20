// Physical controls for the second milestone. Keep the first survey reproducible
// on its own. No point-only directory hit becomes a playable building.
import assert from 'node:assert/strict'
import {point} from '../../elevation.mjs'
import {storeys,entranceLevel} from '../../../src/levels.ts'
import {census,id} from './census.mjs'
import outlines from './outlines.json' with {type:'json'}
import survey from './directory.json' with {type:'json'}
import campus from '../../../public/assets/campus.json' with {type:'json'}

const affiliations={LIB:[],DC:['mathematics'],MC:['mathematics'],PSE:['engineering'],EXP:['health'],
 REV:[],PHR:['science'],IHB:['science'],IA:[]}
const university='University of Waterloo'
export function controls(){
 const data=census(),{directory,places,entrances,audit}=data
 audit.evidence.names={publisher:university,url:'https://bulletin.uwaterloo.ca/2010/aug/11we.html',
  date:'2010-08-11',meaning:'publication',retrieved:outlines.retrieved,fields:'PHR and IHB names, campus and occupants'}
 audit.evidence.innovation={publisher:university,url:'https://uwaterloo.ca/news/media/university-waterloos-innovation-arena-opens-its-doors',
  date:'2024-11',meaning:'publication',retrieved:outlines.retrieved,fields:'IA operation and campus'}
 const add=(r,feature,coordinates,municipal=false)=>{
  places.push({id:String(feature),anchor:r.anchor,geometry:{type:'Polygon',coordinates},
   properties:{key:r.id.split('/').pop(),city:r.city,variant:r.kind,attributes:r,municipal}})
 }
 for(const r of directory){
  const {code}=r
  if(!Object.hasOwn(affiliations,code))continue
  r.site=r.city==='Kitchener'?'health-sciences':'main'
  r.owner=university
  r.affiliations=affiliations[code]
  r.basis='UW directory and campus uses, operating responsibility only. Faculty by occupant, not title.'
  if(r.city==='Kitchener'){
   const {attributes:a,geometry}=outlines.features.find(f=>f.attributes.BUILDINGID===r.municipal.BUILDINGID)
   assert.equal(a.OBJECTID,r.municipal.OBJECTID)
   assert.equal(a.STORIES,r.floorCount)
   assert.equal(new Date(a.UPDATE_DATE).toISOString(),r.municipal.UPDATE_DATE)
   if(code==='IHB')r.levels=survey.plans.find(p=>p.heading.startsWith('IHB-')).links.map(([label,url],i)=>({
    key:String(i),label,url,part:'main',use:i?'numbered':'basement',belowGrade:i===0,playable:null}))
   r.outlineBasis='City outline at UW marker. Ground edge and openings unconfirmed.'
   add(r,a.BUILDINGID,geometry.rings.map(ring=>ring.map(([x,y])=>point(x,y))),true)
  }else if(code==='EXP'||r.oid===53){
   const block=campus.blocks.find(b=>b.ref===(code==='EXP'?'HLTH':'REV'))
   const floors=storeys({b:block})
   const plans=survey.plans.find(p=>p.heading.startsWith('REV ')).links.filter(([label])=>label.startsWith('Central Complex '))
   r.levels=(code==='REV'?plans:floors.map(n=>['Level '+n,null])).map(([label,url],i)=>({
    key:String(i+1),label,url,part:'main',use:'numbered',belowGrade:false,playable:floors.includes(i+1)?i+1:null}))
   r.floorCount=block.levels
   r.levelBasis=code==='EXP'?'Authored HLTH layout only':'Facilities central complex index and game block'
   r.block=block.id
   r.entryLevel=entranceLevel({b:block})
   add(r,block.id,[[...block.p,block.p[0]]])
   for(const [i,coordinates] of block.entries.entries()){
    const attributes={parent:r.id,level:String(r.entryLevel),approach:null,automation:null,stepFree:null,portal:null,evidence:'campus entry candidate'}
    entrances.push({id:block.id+'-'+i,geometry:{type:'Point',coordinates},
     properties:{key:'entry-'+block.id+'-'+i,attributes,city:r.city,variant:'candidate'}})
   }
  }
 }
 const area=campus.areas.find(a=>a.name==='Arts Quad')
 const quad={id:id('arts-quad'),source:'campus/areas/Arts Quad',name:area.name,code:null,reason:'Named ground without a listed code',
  site:'main',owner:university,affiliations:[],city:'Waterloo',kind:'outdoor',status:'open',floorCount:0,levels:[],
  anchor:[0,80],boundary:'Interpreted open perimeter of the named campus area. Planting and paving islands remain part of the quad.'}
 directory.push(quad)
 add(quad,'arts-quad',[[...area.p,area.p[0]]])
 for(const r of directory){
  r.levelIds=(r.levels??[]).map(l=>l.key)
  if(r.owner===university)r.responsibility={id:'uw',name:university,role:'campus operator'}
  if(r.block||r.kind==='outdoor'&&r.source===quad.source){
   // The streaming extension API has no dependency callback. Declare the
   // required entrance IDs here so a partial edge page cannot look complete.
   r.entranceIds=entrances.filter(e=>e.properties.attributes.parent===r.id)
    .map(e=>({id:'campus-building-registry/entrances/'+e.properties.key,level:e.properties.attributes.level}))
    .sort((a,b)=>a.id<b.id?-1:1)
  }
  r.floorCount??=null
  r.owner??=null
  r.affiliations??=null
 }
 return data
}
