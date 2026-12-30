// External observations are evidence, never extra openings in a Layout.
// Keep the public node, even when a game facade has been moved or rebuilt.
import {id} from './census.mjs'
import access from './access.json' with {type:'json'}
import field from './field.json' with {type:'json'}
import survey from './directory.json' with {type:'json'}
import campus from '../../../public/assets/campus.json' with {type:'json'}

const descriptions={
 LIB:[['Arts Lecture Hall','ramp and automatic door']],
 BMH:[['Columbia St','accessible'],['Columbia St','accessible'],['MC','accessible']],
 EXP:[['Columbia St','accessible'],['Columbia St','accessible'],['Lot M','accessible']],
 E5:[['DC','ramp to level 2'],['DC','ramp to level 2'],['DC','ramp to level 2']],
 M3:[['MC','ramp and automatic door'],['MC','ramp and automatic door']]
}
function accessible(r,e){
 const a=e.properties.attributes
 const i=Number(e.id.split('-').at(-1))
 const note=descriptions[r.code]?.[r.code==='LIB'?0:i]
 if(r.code==='DC'&&a.approach||note){
  const code=r.code==='EXP'?'HLTH':r.code
  const url=survey.access.find(([label])=>label.startsWith(code+' '))?.[1]
  if(note)a.approach=note[0]
  const observed=note?.[1]??(a.approach==='GSC'?'van drop-off':'automated')
  a.approachEvidence={url,observed,basis:'Approach group inferred from side of plan. Individual leaf unconfirmed.'}
  // Single unambiguous automatic door at each of these approaches.
  if(r.code==='DC'&&['C2','Ring Road'].includes(a.approach))a.automation=true
 }
}

export function approaches({directory,entrances,audit},append){
 const places=new Map(directory.map(r=>[r.id,r]))
 for(const e of entrances)if(e.id.startsWith('entry-')&&!e.id.includes('-door-'))accessible(places.get(e.properties.attributes.parent),e)
 const shared=new Map()
 for(const [way,w] of Object.entries(access.buildings)){
  for(const [node,key] of Object.entries(w.entries)){
   const r=places.get(id(key)),{at,tags,...date}=access.nodes[node]
   const observation={node,way,at,tags,...date}
   const near=entrances.filter(e=>e.properties.attributes.parent===r.id&&!e.properties.attributes.osm&&e.properties.variant!=='bridge')
    .map(e=>{const [x,z]=e.geometry.coordinates;return {e,d:Math.hypot(x-at[0],z-at[1])}})
    .filter(m=>m.d<=1).sort((a,b)=>a.d-b.d)[0]
   if(near){
    near.e.properties.attributes.osm=observation
    continue
   }
   // Shared walls may have one map node for both adjacent buildings.
   const kind=['exit','emergency','service'].includes(tags.entrance)?tags.entrance:'candidate'
   const entry='node-'+node+'-'+way
   if(shared.has(node))audit.sharedNodes.push({node,owners:[shared.get(node),r.id]})
   shared.set(node,r.id)
   append(r,entry,'main',kind,at,'unknown',{osm:observation,restriction:tags.access??'unknown',
    evidence:'Entrance node on matched map outline. Level and alignment with the game are unknown.'})
  }
 }
 for(const [node,key] of Object.entries(access.gates))if(key){
  const r=places.get(id(key)),obs=access.nodes[node]
  append(r,'gate-'+node,'main','gate',obs.at,'ground',{osm:{node,...obs},approach:r.name,restriction:obs.tags.access??'unknown',
   evidence:'Gate in or within 4 m of mapped ground. Association inferred, pedestrian use unverified.'})
 }
 for(const [key,v] of Object.entries(field.shapes))if(v.source==='streets'&&/path|trail|way|gate/.test(key)){
  const ends=new Map(),r=places.get(id(key))
  for(const i of v.feature){
   const {p}=campus.streets[i]
   for(const end of [0,1]){
    const at=p[end?p.length-1:0],k=String(at)
    ends.set(k,ends.has(k)?null:{at,i,end})
   }
  }
  for(const item of ends.values())if(item){
   const {at,i,end}=item
   append(r,'approach-'+key+'-'+i+'-'+end,'main','approach',at,'ground',{approach:r.name,segment:i,
    evidence:'Open endpoint of named campus street segments. No gate, accessibility or public access implied.'})
  }
 }
}
