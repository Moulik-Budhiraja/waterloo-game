import {needlesPaths} from './needles-walk.mjs'
import {clearLaneTrees} from './streets-trees.mjs'
import {ecThreeMap} from './ec-three.mjs'
import {optometryMap,optometryGrade} from './optometry.mjs'
import {terminalMap,gradeTerminal} from './terminal-map.mjs'
import {streetFurniture} from './street-furniture.mjs'
import {commons} from './arts-quad.mjs'
import {athleticGrade} from '../src/union-plan.ts'
import {lifeCentreMap,lifeCentreGrade} from './life-centre.mjs'
import {mathGrade} from './survey/math-grade.mjs'
import {cutPavement,stripMesh} from './survey/pavement.mjs'
import {environmentMap,environmentGrade} from './environment.mjs'
import {m3Map,m3Terrain} from './m3.mjs'
import {psychologyMap,psychologyGrade} from './psychology.mjs'
import {languagesMap,languagesGrade} from './languages.mjs'
import {facultySection} from '../src/faculty-plan.ts'
import {adjustWalks} from './walks.mjs'
import walks from './survey/walks.json' with {type:'json'}
import {gradeDeck,nearDeck,deckLocal,onDeck} from '../src/city-deck.ts'
import terrainSamples from './survey/terrain.json' with {type:'json'}
import {inventory,canopyFit} from './canopy.mjs'
import {qWorld,qLocal,qOutline,qLectern,qBridge,qEast,qYaw} from '../src/quantum-plan.ts'
import {mathWorld,mathLocal,mcYaw,mcLower,mcUpper,mcGrade,mcHeights,mathApproach,stairLocal} from '../src/math-plan.ts'
import {dcWorld,dcLocal,dcYaw,m4Plan,davisWorld,davisLocal,hallCorners} from '../src/davis-plan.ts'
import {unionWorld,unionLocal,gridAngle,green,inEast,gathering,pavilionHeight,redPoint,redSouth} from '../src/union-plan.ts'
import {warrior,icefieldEntrance as drop} from '../src/grounds.ts'
import {busway,terminal,stationAt} from '../src/rail-line.ts'
import {perimeterApproach} from './west-perimeter.mjs'
import {renApproach} from './west-renison.mjs'
import {westMap,westGrade} from './west-map.mjs'
import {instituteMap,instituteGrade} from './perimeter.mjs'
import {parkMap,parkGrade} from './park.mjs'
import {porterPoint,porterLocal,porterYaw,porterGrade,lobby,sill,forecourt} from '../src/porter-plan.ts'
import {couttsOutline,couttsWorld,couttsLocal,couttsYaw,couttsGrade} from '../src/coutts-plan.ts'
import {alGrade,alOutline,alWorld} from '../src/arts-plan.ts'
import {surveyShops,gradeShops} from './shops.mjs'
import {fuelMarkets,cityMarkets} from './city-retail.mjs'
import {shapeCity} from './city-map.mjs'
import {removeLotATrees} from './city-lot-a.mjs'
import {gradeCity} from './city-access.mjs'
import {surveyHealth,gradeHealth} from './health.mjs'
import {surveyEngineering,surveySix,surveyEast,surveyCourt} from './eng-survey.mjs'
import {gradePaths} from './path-grade.mjs'
import {gradeTracks} from './rail-grade.mjs'
import {approach,first,next,last,low,stairGrade,crossingGrade,accessStrips,sectionAt} from '../src/approach.ts'
// Import public OpenStreetMap features, campus dining locations, and Canadian
// elevation data. The output is the only geographic input needed at runtime.
import fs from 'node:fs'
import {join} from 'node:path'
import {getElevations, HALF, SIDE, offset, point, center} from './elevation.mjs'
import {bounds, midpoint, inRing, winding, along, distSq, clamp, smooth, random, Grid, insideWorld, segments, local, nearLine} from '../src/geo.ts'
import {northRow,rowSurvey,front,cornerSurvey,corner,PHO,BANH,westSurvey,westRow,west,westYaw,westWall,IZNA,ZHANG,EAST_FRONT,eastBays,eastSurvey,east,eastYaw,eastFace} from '../src/plaza.ts'
import {Plan} from '../src/layout.ts'
import {rasterize} from './surfaces.mjs'
import {surveyCage} from '../src/bike-cage.ts'
import {reconstruct} from './streets.mjs'

const source=process.argv[2]
if(!source)throw Error('Pass the directory containing campus.json, Food.geojson, dtm.tif and dsm.tif')
const out=process.env.MAP_OUTPUT||'public/assets'
fs.mkdirSync(out,{recursive:true})
const dtm=await getElevations(source,'dtm'),dsm=await getElevations(source,'dsm')
const read=(file)=>JSON.parse(fs.readFileSync(join(source,file),'utf8'))
const osm=read('campus.json')
const nodes=new Map, ways=new Map, rels=[]
for(const e of osm.elements){
  // Recursed ways may appear again as geometry-only records.
  if(e.type==='node'&&!nodes.has(e.id))nodes.set(e.id,{p:point(e.lon,e.lat),t:e.tags||{}})
  if(e.type==='way'&&!ways.has(e.id))ways.set(e.id,e)
  if(e.type==='relation')rels.push(e)
}
const blocks=[], areas=[], streets=[], props=[], trees=[], shops=[], rooms=[], foods=[]
const round=n=>Math.round(n*100)/100
const dist=(x,z)=>Math.hypot(x-center[0],z-center[1])
const ground=(x,z)=>dtm[offset(clamp(x,-HALF,HALF),clamp(z,-HALF,HALF))]-330
const height=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>HALF?0:dsm[offset(x,z)]-dtm[offset(x,z)]
const rnd=random(781225)
const geometry=seq=>seq.map(k=>nodes.get(k)?.p).filter(Boolean)
function tidy(p,closed=true,epsilon=.12) {
  const result=[]
  for(const q of p)if(!result.length || Math.hypot(q[0]-result.at(-1)[0],q[1]-result.at(-1)[1])>.045)result.push(q)
  if(closed&&result.length>1&&Math.hypot(result[0][0]-result.at(-1)[0],result[0][1]-result.at(-1)[1])<.1)result.pop()
  for(let k=result.length-2;k>=1;k--){
    if(distSq(...result[k],result[k-1],result[k+1])<epsilon*epsilon)result.splice(k,1)
  }
  if(closed&&winding(result)>0)result.reverse()
  return result
}
function assemble(ids){
  const parts=ids.map(i=>ways.get(i)?.nodes.slice()).filter(Boolean), rings=[]
  while(parts.length){
    let p=parts.pop()
    while(p.at(-1)!==p[0]){
      const k=parts.findIndex(a=>a[0]===p.at(-1)||a.at(-1)===p.at(-1))
      if(k===-1)break
      const next=parts.splice(k,1)[0]
      if(next[0]!==p.at(-1))next.reverse()
      p.push(...next.slice(1))
    }
    if(p[0]===p.at(-1))rings.push(p)
  }
  return rings
}
const doors=[]
for(const e of nodes.values()) {
  let {p:[x,z],t}=e
  if(dist(x,z)>1350&&!insideWorld(x,z,-123))continue
  if(t.entrance&&/^(yes|main|secondary|shop)$/.test(t.entrance))doors.push([x,z,t.entrance==='main'?1:0])
  const kind=t.natural==='tree'?'tree':t.highway==='street_lamp'?'lamp':t.amenity==='bench'?'bench':t.amenity==='waste_basket'?'bin':t.leisure==='picnic_table'?'table':t.amenity==='bicycle_parking'?'rack':t.highway==='stop'?'stop':t.highway==='traffic_signals'?'signal':t.highway==='bus_stop'?'bus':t.natural==='shrub'?'shrub':null
  if(kind==='tree')trees.push([x,z,0,t.leaf_type==='needleleaved'?2:-1])
  else if(kind)props.push([x,z,kind,0])
}
const indoorTags=new Set(['room','area','wall'])
const pedestrian={footway:2.25,cycleway:3.3,pedestrian:4.6,path:2.25,steps:2.4,track:3.2,living_street:5,bridleway:2}
const roads={residential:7.4,unclassified:7.2,service:5.6,secondary:14.4,tertiary:11,primary:16,secondary_link:5.5,tertiary_link:5.2,primary_link:6}
const override=new Map([
  [1342934521,'M3'],[43250646,'ECH'],[382758901,'SJ2'],[43250595,'DC'],[692358718,'FH'],[382726586,'HLTH'],[43250631,'PHY']
])
const disabled=new Set([1389151534,1389151535,1028284842,1246720473]) // Duplicated retail units, CPH and service shed.
const names={DC:'Davis Centre',LIB:'Dana Porter Library',PSE:'Pearl Sullivan Engineering',QNC:'Quantum-Nano Centre',RCH:'Coutts Lecture Hall',TC:'Tatham Centre',EIT:'Centre for Environmental & Information Technology',CPH:'Carl A. Pollock Hall',MC:'Mathematics & Computer',DWE:'Douglas Wright Engineering'}
const levelMap={LIB:10,MC:6,DC:3,PSE:7,E5:6,E6:6,PAC:3,SLC:3,ECH:2,EC5:4,RCH:3,QNC:6,STC:6,EIT:5,TC:3,EV3:4,ML:3,AL:2,M3:4,SCH:3,HH:3,NH:4}
const publicTypes=new Set(['university','college','school','library','sports_hall','retail','commercial','civic','community_centre','supermarket'])
const nongame=new Set(['GSC','COM','CSB','TH','ERC','MHR'])
function block(id,t,p,holes,seq) {
  const [x,z]=midpoint(p)
  if(dist(x,z)>1420&&!insideWorld(x,z,-153)||disabled.has(id)||Math.abs(winding(p))<4||t.building==='no')return
  let ref=override.get(id)||t.ref,kind=t.building||t['building:part'],shop
  if(ref?.length>6)ref=undefined
  const name=names[ref]||(id===1584851119?'Service Building':t.name)||({143670689:'Tim Hortons',225058918:'Westmount Place',133938886:'YouPackWeStore'})[id]
  if(t['building:part']==='retail'||(kind==='retail'&&x>188&&x<449&&z<-140&&z>-370&&name)){
    shop=({39606057:'Rani Chettinad',39606056:'iPotato',39606059:'Williams Fresh Cafe'})[id]||name||'University Shops'
  }
  if(id===39606053)shop='Phở Anh Vũ'
  if(kind==='retail'&&!shop&&name&&id!==225058918)shop=name
  const [x0,z0,x1,z1]=bounds(p), roofs=[], terrain=[]
  const step=Math.max(1.5, Math.sqrt((x1-x0)*(z1-z0)/550))
  for(let a=x0+.7;a<x1;a+=step)for(let b=z0+.7;b<z1;b+=step){
    if(!inRing(a,b,p))continue
    const h=height(a,b)
    if(h>2.1&&h<120)roofs.push(h)
    terrain.push(ground(a,b))
  }
  roofs.sort((a,b)=>a-b);terrain.sort((a,b)=>a-b)
  const med=terrain[Math.floor(terrain.length*.5)]??ground(x,z)
  const measured=roofs[Math.floor(roofs.length*.57)]||0
  const academic=kind==='university'||['PAC','CIF','FH','DC','ECH'].includes(ref)
  const storey=academic?4.1:3.22
  let levels=levelMap[ref]||parseInt(t['building:levels'])||Math.max(1,Math.round(measured/storey)||((kind==='retail'||kind==='garage'||kind==='shed')?1:2))
  let h=parseFloat(t.height)||levels*storey+.75
  if(measured>3&&Math.abs(measured-h)<Math.max(h*.3,3)) h=measured
  if(!t['building:levels']&&!levelMap[ref]&&!t.height&&measured>3)h=measured
  if(academic)h=Math.max(h,levels*3.38,5)
  if(shop)h=levels===1||z< -145&&x<438?5.28:Math.max(5.25,h)
  if(shop&&h===5.28)levels=1
  if(ref==='V1'){levels=3;h=9.723}
  if(ref==='LIB')h=36.2
  if(ref==='PSE')h=33.85
  if(ref==='SLC')h=14.45
  if(ref==='PAC')h=14.22
  if(ref==='FH'){h=19.014;levels=1}
  if(ref==='CIF')h=11.697
  if(ref==='E5')h=22.18
  if(ref==='E6')h=23.24
  if(ref==='EC5')h=19.2
  if(ref==='ECH')h=9.11
  if(t.building==='roof')h=3.2
  if(t.railway==='signal_box'){levels=1;h=2.612}
  const doorNodes=seq.map(id=>nodes.get(id)).filter(n=>n&&['main','yes','secondary','shop'].includes(n.t.entrance)).sort((a,b)=>+(b.t.entrance==='main')-+(a.t.entrance==='main'))
  const entrances=doorNodes.map(n=>n.p)
  const lifted=kind==='bridge'||kind==='roof'||t['building:min_level']>0
  const visit=!!(!lifted && insideWorld(x,z)&&p.every(([u,v])=>insideWorld(u,v,.46)) && (shop || ['V1','EC3','EC5'].includes(ref) || id===382872689 || ((publicTypes.has(kind)||academic||ref==='GRAD'||name==='Graduate House') && !nongame.has(ref)&&Math.abs(winding(p))>=60&&kind!=='school')))
  let base=med+.05
  if(visit && entrances.length)base=ground(...entrances[0])+.05
  if(shop)base=ground(x,z)+.05
  if(visit&&academic&&entrances.length>1&&ref!=='E5'&&ref!=='LIB'){
    // Keep the principal landing close to its survey elevation while reducing
    // the climb to secondary doors on the uphill side of a building.
    const values=entrances.map(p=>ground(...p)+.05).sort((a,b)=>a-b)
    const middle=values[Math.floor((values.length-1)/2)]
    const center=(values[0]+values.at(-1))*.5
    if(values.at(-1)-values[0]>1.85)base+=clamp(.58*center+.42*middle-base,-1.15,1.15)
  }
  if(ref==='LIB')base=ground(-10.5,53.2)+.12
  blocks.push({id,p,holes:holes.length?holes:undefined,name,ref,kind,h:round(h),base:round(base),levels,
    lifted:lifted?(kind==='roof'?2.92:4.45):undefined,roof:t['roof:shape'],cladding:t['building:material'],colour:t['building:colour'],
    entries:entrances.length?entrances:undefined,visit:visit||undefined,shop})
  if(shop)shops.push({id,name:shop,p})
}
function processFeature(id,t,seq,holes=[]){
  const poly=geometry(seq)
  if(poly.length<2||!poly.some(p=>dist(...p)<1450||insideWorld(...p,-207)))return
  const closed=seq[0]===seq.at(-1)
  const p=tidy(poly,closed,t.building? .21 : .07)
  if(p.length<2)return
  const [x,z]=midpoint(p)
  if(indoorTags.has(t.indoor)){
    if(p.length>=3&&t.level?.split(';').includes('0')){
      const d=seq.map(k=>nodes.get(k)).filter(e=>e?.t?.door).map(e=>e.p)
      rooms.push({p,ref:t.ref,name:t.name,usage:t.room,entries:d})
    }
    return
  }
  if(t.building||t['building:part']==='retail'){
    if(p.length>=3)block(id,t,p,holes,seq)
    return
  }
  if(t['building:part']||t.indoor==='yes'&&!t.bridge||t.tunnel||Number(t.layer)<0||t.location==='underground')return
  const hw=t.highway
  let surface=t.surface||''
  const area=closed&&p.length>=3
  const line=(type,w,add={})=>streets.push({p:closed?p.concat([p[0]]):p,type,w:round(w),surface,name:t.name,...add})
  const patch=type=>areas.push({p,holes:holes.length?holes:undefined,type,surface,name:t.name,sport:t.sport,lot:type==='parking'?id:undefined})
  if(id===421341888)patch('grass')
  else if(area && (t.natural==='water'||t.waterway==='riverbank'||t.leisure==='swimming_pool'))patch('water')
  else if(area&&t.landuse==='retail'&&t.name)patch('district')
  else if(area && t.amenity==='parking'&&t.parking!=='multi-storey')patch('parking')
  else if(area && (t.leisure==='pitch'||t.leisure==='track'))patch('pitch')
  else if(area && (t.natural==='wood'||t.landuse==='forest'||t.natural==='scrub'))patch('wood')
  else if(area && (t.leisure==='garden'||t.landuse==='flowerbed'))patch('garden')
  else if(area && (t.leisure==='park'||t.landuse==='grass'||t.natural==='grassland'))patch('grass')
  else if(area&&(t['area:highway']||hw==='pedestrian'||t.area==='yes'&&hw||t.amenity==='bicycle_parking'||t.public_transport==='platform'||t.leisure==='outdoor_seating'))patch('paved')
  else if(t.waterway==='stream'&&!t.intermittent)line('stream',t.name==='Laurel Creek'?7.6:3)
  else if(t.railway==='rail'||t.railway==='light_rail')line('rail',3.5)
  else if(hw in pedestrian||hw in roads||hw==='corridor'&&t.bridge){
    const road=hw in roads, sky=!!(t.bridge&&(hw==='corridor'||t.name?.includes('Bridge')||[182286461,182197539,182087258,145079151,265314066,364274039,130347239].includes(id)))
    if(!road && !sky && t.level && !['0','0.0'].includes(t.level))return
    let width=parseFloat(t.width)||pedestrian[hw]||roads[hw]||3.2
    if(road&&t.lanes)width=Number.parseInt(t.lanes)*3.35+1.1
    if(hw==='service'&&t.service==='driveway')width=3.8
    if(t.oneway==='yes'&&road&&!t.lanes)width=4.5
    if(t.name==='Two Row Path')width=6.2
    if(t.name==='Path 1 West'||t.name==='Main Path')width=5.4
    if(hw==='footway'&&surface==='paving_stones')width=Math.max(width,3.45)
    if(t.footway==='sidewalk')width=Math.max(1.7,parseFloat(t.width)||2)
    if(sky)width=3.3
    const type=road?(hw==='service'?(t.service==='parking_aisle'?'aisle':'service'):'road'):hw==='steps'?'steps':hw==='cycleway'?'bike':'foot'
    const cross=t.footway==='crossing'||t.cycleway==='crossing'||undefined
    const markings=cross?(t['crossing:markings']||seq.map(k=>nodes.get(k)?.t['crossing:markings']).find(Boolean)||t.crossing):undefined
    if(id===130347239){
      // Since the removal of the stair at Lot A the deck extends to the
      // new residence. Its original south-east end was at the stair.
      streets.push({type,p:[[260.55,-58.41],[332.33,-31.53]],w:3.43,bridge:true,sky:true,surface:'concrete',name:'CPH to Lot A'})
    }else line(type,clamp(width||3,1,27),{bridge:t.bridge?true:undefined,sky:sky||undefined,cross,markings})
  } else if(t.barrier==='fence'||t.barrier==='hedge'||t.barrier==='retaining_wall')line(t.barrier,parseFloat(t.height)|| (t.barrier==='hedge'?1:1.35))
  if(t.amenity==='bicycle_parking'&&insideWorld(x,z,-85))props.push([x,z,'rack',0])
}
for(const w of ways.values())if(w.tags)processFeature(w.id,w.tags,w.nodes)
for(const rel of rels) {
  if(rel.tags?.type!=='multipolygon')continue
  const get=role=>assemble(rel.members.filter(m=>m.role===role&&m.type==='way').map(m=>m.ref))
  const inner=get('inner').map(p=>tidy(geometry(p))).filter(a=>a.length>2)
  for(const seq of get('outer')){
    const p=geometry(seq)
    processFeature(rel.id===8765264?43250595:-rel.id,rel.tags,seq,inner.filter(r=>inRing(...r[0],p)))
  }
}
// A new footprint may have been split in the survey into a row of individually named units.
for(let i=blocks.length-1;i>=0;i--){
  const b=blocks[i]
  if(b.shop||b.kind!=='retail')continue
  if(shops.filter(s=>inRing(...midpoint(s.p),b.p)).length>1)blocks.splice(i,1)
}
// Two traced shells on the plaza contain distinct public storefronts.
// Divide at their common party walls using the mapped tenant points.
for(const id of [39606053,39606069]){
  const old=blocks.find(b=>b.id===id)
  if(winding(old.p)>0)old.p.reverse()
  const p=old.p
  const q={...old,id:id+2_000_000_000,entries:undefined}
  if(id===39606053){
    old.p=cornerSurvey(PHO)
    q.p=cornerSurvey(BANH)
    old.entries=[corner(5.61,-1.69)]
    q.entries=[corner(11.05,-1.69)]
    old.h=q.h=4.24
    old.name=old.shop
    old.levels=q.levels=1
    q.shop=q.name='Banh Mi Saigon'
  }else{
    const mid=(a,b)=>a.map((c,i)=>round((c+b[i])*.5))
    const u=mid(p[1],p[2]),v=mid(p[0],p[3])
    old.p=[p[0],p[1],u,v]
    q.p=[u,p[2],p[3],v]
    old.name=old.shop='Hakka Nation'
    q.name=q.shop='Indian Sweet Master'
  }
  blocks.push(q)
  Object.assign(shops.find(s=>s.id===id),{p:old.p,name:old.shop})
  shops.push({id:q.id,p:q.p,name:q.shop})
}
for(const t of northRow){
  const b=blocks.find(b=>b.id===t.id)
  b.p=rowSurvey(t)
  b.h=3.534
  b.name=b.shop=t.name
  b.entries=[front(t.door,0)]
  Object.assign(shops.find(s=>s.id===t.id),{name:b.name,p:b.p})
}
for(const t of westRow){
  let b=blocks.find(b=>b.id===t.id)
  if(!b&&(t.id===IZNA||t.id===ZHANG)){
    b={...blocks.find(b=>b.id===39606062),id:t.id}
    blocks.push(b)
    shops.push({id:b.id,name:t.name,p:[]})
  }
  b.p=westSurvey(t)
  b.name=b.shop=t.name
  b.entries=[west(t.door,westWall)]
  b.h=4.192
  b.base=4e-2+t.grade
  Object.assign(shops.find(s=>s.id===t.id),{name:b.name,p:b.p})
}
for(const [i,id] of EAST_FRONT.entries()){
  const b=blocks.find(b=>b.id===id)
  b.p=eastSurvey(i)
  b.entries=[east(eastBays[i].door,eastFace)]
  b.base=eastBays[i].grade
  Object.assign(shops.find(s=>s.id===id),{p:b.p})
  b.h=12.127-b.base
  if(id===39606023)b.name=b.shop='Yummy Chongqing'
}
fuelMarkets(blocks,streets,areas)
surveyShops(blocks,shops,streets,areas)
for(const f of read('Food.geojson').features){
  const p=point(...f.geometry.coordinates)
  if(insideWorld(...p,-55))foods.push({p,name:f.properties.name})
}
// The traced outline includes several skyways. Restore the open passages
// below them while keeping the survey frame for the interior floor plans.
for(const [ref,first,last] of [['SLC',23,28],['DC',44,47],['PSE',6,12],['E3',15,28]]){
  const b=blocks.find(b=>b.ref===ref)
  if(winding(b.p)>0)b.p.reverse()
  b.survey=b.p.slice()
  const p=b.survey.slice(first,last+1)
  b.p.splice(first+1,last-first-1)
  if(ref==='E3'){
    const link=streets.find(s=>s.name==='E5 Bridge')
    link.p=[midpoint([p[7],p[8]]),...link.p.slice(1,7),midpoint([p[0],p.at(-1)])]
  }else if(ref!=='PSE'){
    const a=midpoint([p[0],p.at(-1)]),z=midpoint([p[1],p.at(-2)])
    if(ref==='SLC'){
      const mapped=streets.findIndex(s=>s.bridge&&Math.hypot(s.p[0][0]-a[0],s.p[0][1]-a[1])<3.088)
      if(mapped!==-1){
        // This footway describes the same glass deck, not a second crossing on the grass.
        const [route]=streets.splice(mapped,1)
        z.splice(0,2,...route.p.at(-1))
      }else z.splice(0,2,...midpoint([p[2],p[3]]))
    }
    streets.push({type:'foot',bridge:true,sky:true,name:ref==='SLC'?'SLC to MC':'Davis link',w:3.6,p:[a,z],surface:'concrete'})
  }
}
// The two top floors of Math and Computer project past the arcades.
const math=blocks.find(b=>b.ref==='MC')
math.survey=mcUpper.map(p=>mathWorld(...p))
math.p=mcLower.map(p=>mathWorld(...p))
math.h=mcHeights[7]+.364
math.base=mcGrade
math.entries=mathApproach.map(s=>mathWorld(s.x,s.z))
// DC and CIM have separate ground floors. Two glazed links over the walk
// between them are included in the original polygon. Preserve both decks.
const dc=blocks.find(b=>b.ref==='DC')
const cimp=dc.p.slice(0,10)
const endEntries=p=>dcLocal(...p)[1]>52
const cim={id:-43250595,p:cimp,kind:'university',name:'Davis Centre · CIM',ref:'CIM',h:16.58,base:blocks.find(b=>b.ref==='E3').base,levels:3,entries:dc.entries.filter(endEntries),visit:true}
dc.entries=dc.entries.filter(p=>!endEntries(p))
dc.p=dc.p.slice(10);dc.h=16.58
// The room and building polygons were digitised together. Apply the
// measured DC offset to both before reattaching the three walkways.
const alignDavis=p=>davisWorld(...dcLocal(...p))
for(const r of rooms)if(inRing(...midpoint(r.p),dc.p)){
  r.p=r.p.map(alignDavis)
  r.entries=r.entries.map(alignDavis)
}
dc.p=dc.p.map(alignDavis)
dc.entries=dc.entries.map(alignDavis)
dc.survey=dc.survey.map(p=>endEntries(p)?p:alignDavis(p))
for(const s of [-1,1]){
  const first=s>0?6:26
  dc.p.splice(first,4,...hallCorners(s).map(p=>davisWorld(...p)))
  // The short return from the glazed neck follows the new cladding.
  for(const [j,k] of [[first-1,first],[first+4,first+3]]){
    dc.p[j]=davisWorld(davisLocal(...dc.p[k])[0],davisLocal(...dc.p[j])[1])
  }
}
const formerLink=streets.find(s=>s.name==='Davis link')
if(formerLink)formerLink.p[0]=alignDavis(formerLink.p[0])
blocks.push(cim)
blocks.push({id:-45009044,ref:'M4',name:'Mathematics 4',kind:'construction',
  p:m4Plan.map(q=>dcWorld(...q)),
  base:2.542,h:21.935,lifted:12.628,levels:5})
for(const name of ['DC to CIM','DC to CIM upper']){
  streets.push({type:'foot',bridge:true,sky:true,name,w:2.776,p:[midpoint([dc.p.at(-1),dc.p[0]]),midpoint([cimp[9],cimp[0]])],surface:'concrete'})
}
const eitBridge=blocks.findIndex(b=>b.id===1028424096)
if(eitBridge!==-1){
  blocks.splice(eitBridge,1)
  streets.push({type:'foot',bridge:true,sky:true,name:'CIM to EIT',w:2.984,p:[dcWorld(21.574,80.935),dcWorld(1.423,80.97),dcWorld(1.448,91.594)],surface:'concrete'})
}
const c2Link=streets.find(s=>s.name==='Davis link')
if(c2Link){c2Link.name='DC to Chemistry 2';c2Link.w=2.988}
// The two outlines at the east athletics entrance meet on the interior floor.
// The short glass bridge at the older entrance is represented by its path.
const slc=blocks.find(b=>b.ref==='SLC'),pac=blocks.find(b=>b.ref==='PAC')
lifeCentreMap(slc,streets,pac)
pac.base=athleticGrade
// Replace the closed outline of the cedar canopy by its individual posts.
const canopy=blocks.findIndex(b=>b.id===1544852727)
if(canopy!==-1)blocks.splice(canopy,1)
const nano=blocks.findIndex(b=>b.id===1027581483)
const nanoPath=streets.find(s=>s.name==='MC to QNC Walkway')
if(nano!==-1&&nanoPath){
  const [bridge]=blocks.splice(nano,1),p=bridge.p
  nanoPath.p=[midpoint([p[1],p[2]]),midpoint([p[3],p[4]])]
}
const quantum=blocks.find(b=>b.ref==='QNC')
quantum.base=1.98
quantum.survey=quantum.p.slice()
quantum.h=33.631
quantum.p=qOutline.map(p=>qWorld(...p))
quantum.entries=[[-20.95,-11.28],[-20.95,-9.305],[-19.016,-31.22],qBridge,qLectern].map(p=>qWorld(...p))
nanoPath.p[1]=qWorld(...qBridge)
streets.push({type:'foot',bridge:true,sky:true,name:'QNC to Biology 2',w:2.527,p:[qWorld(...qLectern),qWorld(...qEast)],surface:'concrete'})
const oldWalk=blocks.findIndex(b=>b.id===1027588311)
if(oldWalk!==-1)blocks.splice(oldWalk,1)
const westLink=streets.find(l=>l.sky&&Math.hypot(l.p[0][0]+311.05,l.p[0][1]+218.12)<1.51)
if(westLink)westLink.name='PAC to SLC'
environmentMap(blocks,streets,areas)
surveyCage(blocks,streets)
const arts=blocks.find(b=>b.ref==='AL')
arts.survey=arts.p.slice()
arts.p=alOutline.map(p=>alWorld(...p))
arts.h=6.453
arts.base=alGrade
arts.entries=[[-17.2,2.28],[17.55,2.28],[.175,20.07]].map(p=>alWorld(...p))
const coutts=blocks.find(b=>b.ref==='RCH')
coutts.survey=coutts.p.slice()
coutts.p=couttsOutline.map(p=>couttsWorld(...p))
coutts.base=couttsGrade
coutts.h=6.86
coutts.name='J.R. Coutts Engineering Lecture Hall'
const library=blocks.find(b=>b.ref==='LIB')
library.survey=library.p.slice()
library.p=lobby.map(p=>porterPoint(...p))
library.base=porterGrade
library.h=34.995
library.entries=[porterPoint(-1.499,sill),porterPoint(1.499,sill)]
// The centre of the stairs is a continuous pad, between the two
// parallel pedestrian route lines and wide enough for all three lanes.
areas.push({type:'paved',surface:'paving_stones',p:[[-4.227,27.65],[-4.227,33.505],[4.227,33.646],[4.227,27.65]].map(p=>porterPoint(...p))})
surveyEngineering(blocks,streets)
surveySix(blocks,streets)
surveyEast(blocks,streets)
surveyEast(blocks,streets,['C2','B1','B2','STC','NH'])
surveyHealth(blocks,streets,areas,props)
shapeCity({blocks,areas,streets,dsm,dtm})
for(const b of blocks)if(b.visit){
  const section=facultySection(b)
  if(!section)continue
  b.base=section.base
  if(section.stops){b.levels=section.stops.length-1;b.h=section.stops.at(-1)}
}
// The EV2 ramp crosses the path along PAS. Its centreline was tagged as
// a low footbridge, which raised the terrain through the path below.
const pasLink=streets.find(s=>s.bridge&&s.p.some(p=>Math.hypot(p[0]+70.07,p[1]-222.01)<.63))
if(pasLink)Object.assign(pasLink,{name:'PAS to Environment 2',sky:true,w:5.511,p:[[-57.94,245.35],[-70.07,222.01]]})
perimeterApproach(streets,areas,blocks)
renApproach(streets,areas)
const roadNetwork=reconstruct({streets,areas,props,blocks,nodes,ways})
cityMarkets(blocks,shops,areas)
parkMap({areas,blocks,streets,props,trees})
westMap({areas,blocks,streets,props,trees})
if(process.env.WALK_BASE)fs.writeFileSync(process.env.WALK_BASE,JSON.stringify({blocks,areas,streets}))
else adjustWalks(streets,walks)
languagesMap(blocks,streets,areas)
psychologyMap(blocks,streets,areas)
needlesPaths(streets)
m3Map(blocks,streets,areas)
instituteMap(blocks,streets,areas)
terminalMap(streets,blocks)
optometryMap(blocks,streets,areas,roadNetwork.streetPlan)
ecThreeMap(blocks,streets,areas)
const buildings=new Grid(28),paths=new Grid(28),zones=new Grid(28)
for(const b of blocks)buildings.addBox(b,bounds(b.p),4)
for(const r of streets)if(!r.sky)for(const [a,b] of segments(r.p))paths.addBox({a,b,w:r.w*.5,type:r.type},bounds([a,b]),r.w*.5+5)
for(const a of areas)zones.addBox(a,bounds(a.p),1)
const blocked=(x,z,pad=1)=>buildings.at(x,z)?.some(b=>!b.lifted&&(inRing(x,z,b.p)||nearLine(x,z,b.p,pad)||distSq(x,z,b.p[0],b.p.at(-1))<pad*pad))
const roadAt=(x,z,pad)=>paths.at(x,z)?.some(e=>distSq(x,z,e.a,e.b)<(e.w+pad)**2)
const inZone=(x,z,type)=>zones.at(x,z)?.some(a=>type.includes(a.type)&&inRing(x,z,a.p)&&!a.holes?.some(p=>inRing(x,z,p)))
const treesByCell=new Grid(12)
function plant(x,z,h,kind,space){
  if(blocked(x,z,.8)||roadAt(x,z,.18)||inZone(x,z,['water','pitch'])||treesByCell.at(x,z)?.some(t=>Math.hypot(t[0]-x,t[1]-z)<space))return
  if(kind<0)kind=rnd()<.102?2:rnd()<.38?1:0
  const tree=[round(x),round(z),round(clamp(h,3.5,25)),kind]
  trees.push(tree);treesByCell.add(tree,x,z,9)
}
const mappedTrees=trees.splice(0)
const {positions:surveyedTrees,pads:removedTrees,grid:recentTrees}=inventory(source,height,dist)
for(const [x,z,h,k] of surveyedTrees)plant(x,z,h,k,1.172)
console.log('City inventory',surveyedTrees.length,'on site',trees.length)
const replaced=(x,z)=>removedTrees.at(x,z)?.some(([u,v])=>Math.hypot(u-x,v-z)<2.43)||recentTrees.at(x,z)?.some(([u,v,h])=>Math.hypot(u-x,v-z)<clamp(h*.269,1.469,4.088))
for(const [x,z,,k] of mappedTrees){
  if(replaced(x,z))continue
  const h=Math.max(height(x,z),height(x-1,z),height(x+1,z),height(x,z-1),height(x,z+1))
  plant(x,z,h<3?6+rnd()*5:h,k,1.6)
}
// Beyond the Optometry return this point is turf on the 2026 ortho.
// The canopy height sampled the adjacent roof. No crown in the laser strip.
for(let i=trees.length-1;i>=0;i--)if(Math.hypot(trees[i][0]+325.45,trees[i][1]+590.51)<.165)trees.splice(i,1)
const mappedCount=trees.length
// Find unmapped canopy tops by subtracting the ground from the surface model.
// Reject isolated points, player routes, rooftops, and flat manufactured surfaces.
const peaks=[]
for(let z=-1320;z<=1320;z+=2)for(let x=-1320;x<=HALF-4;x+=2){
  if(dist(x,z)>1310&&!insideWorld(x,z,-107))continue
  const h=height(x,z)
  if(h<4.8||h>29)continue
  let high=true,span=0,count=0
  for(const [i,j] of [[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,2],[-2,-2],[2,-2]]){
    const y=height(x+i,z+j)
    if(y>h){high=false;break}
    span+=h-y
    if(y>2)count++
  }
  if(high&&span>5&&count>=4&&!blocked(x,z,3)&&!replaced(x,z))peaks.push([x,z,h])
}
peaks.sort((a,b)=>b[2]-a[2])
for(const [x,z,h] of peaks)plant(x,z,h,-1,clamp(h*.43,4.7,8.5))
for(const area of areas)if(area.type==='wood'){
  const [x0,z0,x1,z1]=bounds(area.p)
  for(let x=Math.max(x0,-1280);x<Math.min(x1,HALF-6);x+=6.4)for(let z=Math.max(-1280,z0);z<Math.min(1280,z1);z+=6.4){
    if(!insideWorld(x,z,-80)||!inRing(x,z,area.p))continue
    plant(x+rnd()*5,z+rnd()*5,8+rnd()*9,-1,5.3)
  }
}
for(const p of props){
  const [x,z]=p
  let min=Infinity
  for(const s of paths.at(x,z)||[]){
    const d=distSq(x,z,s.a,s.b)
    if(d>=min)continue
    min=d
    const t=along(x,z,s.a,s.b)
    p[3]=round(Math.atan2(s.a[0]+(s.b[0]-s.a[0])*t-x,s.a[1]+(s.b[1]-s.a[1])*t-z))
  }
}
// The game samples exactly this triangulated grid for ground contact.
const half=HALF/2, size=half*2+1, field=new Float32Array(size*size)
const ix=(i,j)=>i+half+(j+half)*size
for(let j=-half;j<=half;j++)for(let i=-half;i<=half;i++)field[ix(i,j)]=ground(i*2,j*2)
// Ground-classified returns supersede the DEM in cells where interpolated
// walls and roofs obscured a broad run of consistent laser observations.
// Carry a survey's own grid size so extending the map cannot translate it.
const {width:sampleWidth,points}=terrainSamples,mid=(sampleWidth-1)/2
for(let k=0;k<points.length;k+=2){
  const i=points[k]%sampleWidth-mid,j=Math.floor(points[k]/sampleWidth)-mid
  field[ix(i,j)]=points[k+1]*.01
}
for(let pass=0;pass<3;pass++){
  const src=field.slice()
  for(let j=1;j<size-1;j++)for(let i=1;i<size-1;i++){
    const k=j*size+i
    field[k]=(src[k]*4+(src[k-1]+src[k+1]+src[k-size]+src[k+size])*2+src[k-size-1]+src[k-size+1]+src[k+size-1]+src[k+size+1])/16
  }
}
// Narrow bridge decks span a continuous gentle grade.
for(const r of streets)if(r.bridge&&!r.sky){
  const a=r.p[0],b=r.p.at(-1),h=ground(...a),end=ground(...b)
  const [x0,z0,x1,z1]=bounds(r.p)
  for(let i=Math.floor(x0/2)-4;i<=x1/2+4;i++)for(let j=Math.floor(z0/2)-4;j<=z1/2+4;j++){
    const x=2*i,z=2*j,d=Math.sqrt(distSq(x,z,a,b))
    if(d>r.w/2+3)continue
    const blend=smooth(r.w/2+3,r.w/2,d),k=ix(i,j)
    field[k]+=blend*(h+(end-h)*along(x,z,a,b)-field[k])
  }
}
// Only entrances need a level approach. Along blank foundation walls the
// local slope continues underneath, especially at the E5 second-storey door.
const layout=new Plan({blocks,streets},{at:ground})
// Some decks have both a mapped building polygon and a surveyed corridor.
// Trimming only the floor plan would leave an opaque wall across the opening.
for(let i=blocks.length-1;i>=0;i--){
  const b=blocks[i]
  if(!b.lifted||b.ref||b.kind==='roof')continue
  if(layout.paths.some(path=>b.p.every(p=>nearLine(...p,path.points,path.width*1.2))))blocks.splice(i,1)
}
const landings=new Map(layout.layouts.map(l=>[l.b,l.doors.concat(l.outlets??[])]))
// Reject false roof-edge peaks aligned with the doors. Retain trunks from
// the street inventory, site drawings and mapped tree rows.
const doorways=new Grid(24)
for(const entries of landings.values())for(const e of entries)doorways.add(e,e.x,e.z,11)
for(let i=trees.length-1;i>=mappedCount;i--){
  const [x,z]=trees[i]
  if(doorways.at(x,z)?.some(e=>{
    const [u,v]=local(0,0,-e.yaw,x-e.x,z-e.z)
    return Math.abs(u)<Math.min(1.46,e.w*.5+.11)&&v>0&&v<9.2
  }))trees.splice(i,1)
}
const bdist=new Float32Array(size*size).fill(999)
const ungraded=field.slice()
for(const b of blocks.filter(b=>b.visit)){
  const [x0,z0,x1,z1]=bounds(b.p)
  for(let i=Math.floor(x0/2)-4;i<=x1/2+4;i++)for(let j=Math.floor(z0/2)-4;j<=z1/2+4;j++){
    const x=i*2,z=j*2,k=ix(i,j)
    let d=0
    if(!inRing(x,z,b.p)) {
      d=1000
      for(let a=0,prev=b.p.length-1;a<b.p.length;prev=a++)d=Math.min(d,distSq(x,z,b.p[a],b.p[prev]))
      d=Math.sqrt(d)
    }
    if(d>7)continue
    let radius=25,rise=0
    for(const e of landings.get(b)){
      if(b.ref==='EV1'&&e.rise)continue
      const r=Math.hypot(x-e.x,z-e.z)
      if(r<radius){radius=r;rise=e.rise||0}
    }
    const score=d+Math.min(4,radius*.47)
    if(score>=bdist[k])continue
    bdist[k]=score
    const base=b.base+rise-.09
    const adjust=Math.min(Math.abs(base-ungraded[k]),5)
    const landing=smooth(6.5+adjust*1.5,2.34,radius)
    const surrounding=smooth(7,1.08,d)*smooth(1.35,.61,adjust)
    const blend=Math.max(landing,surrounding)
    field[k]=ungraded[k]+(base-ungraded[k])*blend
  }
}
// One level pavement for the row of stores and the campus wordmark lawn.
function plane(cx,cz,yaw,w,d,y,ramp) {
  for(let x=Math.floor((cx-w-d-ramp)/2);x<=(cx+w+d+ramp)/2;x++)for(let z=Math.floor((cz-w-d-ramp)/2);z<=(cz+w+d+ramp)/2;z++){
    const [u,v]=local(0,0,-yaw,2*x-cx,2*z-cz)
    const k=ix(x,z),f=smooth(ramp,0,Math.max(Math.abs(u)-w,Math.abs(v)-d))
    field[k]+=f*(y-field[k])
  }
}
// The east walk and the paver courtyard between PAC and SLC form level landings.
plane(...green(-4.976,5.96),.464,10.266,65.188,slc.base-.075,13.09)
plane(...green(11.11,1.848),.464,8.196,3.143,slc.base-.067,15.724)
plane(...unionWorld(-10.537,-33.48),gridAngle,30.955,15.822,slc.base-.079,5.917)
const pacBlock=layout.layouts.find(l=>l.b.ref==='PAC')
const athletic=(u,v)=>local(...pacBlock.origin,pacBlock.yaw,u,v)
plane(...athletic(20.938,16.808),pacBlock.yaw,5.44,7.072,pac.base-.079,6.8)
plane(...athletic(8.839,34.921),pacBlock.yaw,7.171,5.992,slc.base-.071,6.1)
plane(...gathering,0,8.274,8.274,pavilionHeight-.034,4.722)
for(let i=trees.length-1;i>=0;i--){
  const [x,z]=trees[i],[a,b]=unionLocal(x,z),[u,v]=inEast(a,b)
  const [redX,redZ]=local(0,0,-redSouth.yaw,x-redSouth.x,z-redSouth.z)
  if(Math.abs(redX)<7.411&&redZ>=-1&&redZ<11.478||u>-6.593&&u<10.375&&v>-62.08&&v<72.371||Math.hypot(x-gathering[0],z-gathering[1])<10.576||a>-30.211&&a<17.06&&b< -17.814&&b>-46.328)
    trees.splice(i,1)
}
// The library steps land on the lower paving of the Arts Quad.
// Follow the unobstructed south and east sides. The road along the
// west facade is below these two landings. Let it retain its own slope.
plane(...porterPoint(3.951,29.805),porterYaw,13.438,6.307,forecourt-.034,9.727)
plane(...porterPoint(19.821,1.423),porterYaw,3.969,24.426,forecourt+.016,5.819)
for(let j=props.length-1;j>=0;j--){
  const [x,z]=porterLocal(props[j][0],props[j][1])
  if(props[j][2]==='bench'&&Math.abs(x)<5.21&&z>26&&z<32){
    const p=porterPoint(x>0?6.514:-6.514,31.797)
    props[j]=[...p,'bench',porterYaw+(x>0?-Math.PI/2:Math.PI/2)]
  }
}
for(let j=trees.length-1;j>=0;j--){
  const [x,z]=porterLocal(trees[j][0],trees[j][1])
  if(Math.abs(x)<24.961&&Math.abs(z)<24.961||Math.abs(x)<4.606&&z>24&&z<31.413)trees.splice(j,1)
}
// Canopy peaks on either side of the clear run to the steps.
for(const [x,z,h] of [[-11.532,27.57,9.179],[-7.998,32.421,8.143],[9.816,30.346,10.316],[16.745,30.991,13.263]]){
  const p=porterPoint(x,z)
  if(trees.every(t=>Math.hypot(p[0]-t[0],p[1]-t[1])>3.714))trees.push([...p,h,0])
}
// Preserve the low walks at each end of the radial hall. The two exit
// stairs land at the 200s, below the entrance level in the west court.
for(const s of [-1,1]){
  plane(...couttsWorld(12.4,-.756+s*22.726),couttsYaw,3.934,3.618,couttsGrade-3.618,3.46)
  plane(...couttsWorld(-27.14,-.756+s*7.142),couttsYaw,3.53,1.474,couttsGrade-.067,4.377)
  plane(...couttsWorld(-11.196,-.756+s*20.33),couttsYaw,2.02,1.59,couttsGrade-.068,4.284)
}
plane(...qWorld(36.062,-26.685),qYaw,6.891,7.723,1.915,2.569)
plane(...qWorld(-18.246,-34.191),qYaw,7.512,2.604,1.908,3.261)
plane(...qWorld(44.133,35.298),qYaw,2.854,3.079,1.892,2.123)
// The western promenade stays two metres above the sunken south
// vestibule. Only the approaches follow the door elevations.
plane(...mathWorld(-27.555,-6.016),mcYaw,3.613,22.752,1.913,3.98)
plane(...mathWorld(27.471,-4.778),mcYaw,3.634,22.464,1.726,3.86)
for(const s of mathApproach){
  const p=stairLocal(s,0,s.top+s.run+.732)
  plane(...mathWorld(...p),mcYaw+s.a,s.span*.5+.6,1.147,s.base-.024,2.823)
}
for(const [i,j] of [[-15.58,41],[-17,39.48],[-17,36]]){
  plane(...mathWorld(i,j),mcYaw,1.989,1.478,.018,2.742)
}
for(let i=trees.length-1;i>=0;i--){
  const [x,z]=mathLocal(trees[i][0],trees[i][1])
  if((x>-40&&x< -23&&z>24&&z<43)||(x>-32.9&&x<32.8&&z>-42.66&&z<42.631))trees.splice(i,1)
}
plane(...dcWorld(51.984,-40.882),dcYaw,10.1,8.3,dc.base-.092,5.83)
plane(...dcWorld(-5.986,-40.283),dcYaw,8.5,7.96,dc.base-.092,6.38)
for(let i=trees.length-1;i>=0;i--){
  const [u,v]=dcLocal(...trees[i])
  if(u>-111&&u<-22&&v< -57&&v>-106||u<-21&&u>-80&&v< -44&&v> -81||u>42&&u<64&&v< -31&&v> -51)trees.splice(i,1)
}
// The first row of trees running north to south flanks Alumni Lane.
for(const [u,v,h] of [[13.93,11.636,5.8],[20.168,68.92,7.58],[30.546,19.398,6.283],[30.943,59.144,6.737],[42.566,14.708,5.08]]){
  const p=green(u,v)
  if(trees.every(t=>Math.hypot(p[0]-t[0],p[1]-t[1])>4.365))trees.push([...p,h,0])
}
const eng=layout.engineering
const engAt=(x,z)=>local(...eng.origin,eng.yaw,x,z)
plane(...engAt(-54.1,16.52),eng.yaw,18.39,24.68,eng.b.base-.126,4.65)
for(const [i,z] of [1.93,10.17,18.62].entries())
  trees.push([...engAt(-52.492,z),5.56+i*.291,i%2])
for(const [x,z,h] of [[-10.548,79.691,6.03],[-13.56,76.52,5.778],[10.04,78.28,5.98],[24.26,74.43,4.711]])
  trees.push([...engAt(x,z),h,1])
// Leave a gap beneath the treads even where a coarse elevation triangle
// crosses the break between either flight and its landing.
for(let i=39;i<113;i++)for(let j=-188;j< -96;j++){
  const [u,v]=local(0,0,-eng.yaw,2*i-eng.origin[0],2*j-eng.origin[1])
  if(v<61.54||v>96||u< -55||u>66)continue
  const k=ix(i,j)
  const offset=Math.max(Math.abs(u-approach.center)-approach.half,66-v,v-89.4)
  let weight=smooth(4.64,1.31,offset)
  let y=v>last+.78?low-.066:stairGrade(v)-.505
  for(const route of accessStrips){
    const x=clamp(u,route[0][0],route.at(-1)[0]),s=sectionAt(route,x)
    const d=Math.max(Math.abs(x-u),s.left-v,v-s.right)
    const a=smooth(3.868,1.186,d)
    if(a>weight||a===weight&&a>0&&d<offset){
      weight=a
      y=s.y-Math.min(.233,.112+.069*Math.max(0,d))
    }
  }
  field[k]+=(y-field[k])*weight
}
plane(197.7,-292.4,.482,8.4,8,5.948,3.66)
plane(...drop.world(30.4,-7.286),drop.angle,13.651,12.64,16.32,6.681)
for(let i=trees.length-1;i>=0;i--){
  const [u,v]=drop.uv(...trees[i])
  if(Math.hypot(u-38.054,v+10.663)<7.6)trees.splice(i,1)
}
trees.push([...drop.world(38.071,-10.689),5.945,1])
plane(...warrior.world(0,-6.105),warrior.angle,77.491,43.48,warrior.y-.031,5.911)
plane(...warrior.world(0,-45.167),warrior.angle,28.148,10.868,warrior.y-.022,3.24)
for(let i=trees.length-1;i>=0;i--){
  const [u,v]=warrior.uv(...trees[i])
  if(Math.abs(u)<78&&v<41.643&&v> -60.953)trees.splice(i,1)
}
commons(field,ix,trees,props)
const plazaBase=round(ground(262,-252))
for(const b of blocks)if(b.shop&&b.id>=39606054&&b.id<=39606059)b.base=plazaBase+.09
// The canopy has a level apron. Beyond it, preserve the measured fall
// through the parking court to the drive aisle, up to 1.1 m at the west.
for(let i=115;i<148;i++)for(let j=-146;j< -106;j++){
  const [u,v]=local(0,0,-.50,2*i-262,2*j+255)
  const weight=smooth(4,0,Math.max(Math.abs(u)-21.18,-v-18,v-1.98))
  const k=ix(i,j)
  if(v>0)field[k]+=(ungraded[k]-field[k])*smooth(0,5,v)*smooth(26,20,Math.abs(u))
  field[k]+=(plazaBase-field[k])*weight
}
const cornerBase=round(ground(230,-232))
for(const b of blocks)if(b.id===PHO||b.id===BANH)b.base=cornerBase+.09
plane(230,-232,1.19,18,6.45,cornerBase,5.78)
for(const bay of westRow){
  const p=west((bay.left+bay.right)*.5,westWall+.81)
  plane(...p,westYaw,(bay.right-bay.left)*.5,2.211,bay.grade-.052,3.203)
}
for(const [i,id] of EAST_FRONT.entries()){
  const b=blocks.find(t=>t.id===id)
  const p=b.p[0].map((v,j)=>(v+b.p[1][j])*.5)
  plane(...p,eastYaw,Math.hypot(b.p[1][0]-b.p[0][0],b.p[1][1]-b.p[0][1])/2,3.847,b.base-.095,4.081)
}
for(let i=51;i<73;i++)for(let j=-161;j< -137;j++){
  const [u,v]=local(0,0,-eng.yaw,2*i-eng.origin[0],2*j-eng.origin[1])
  const k=ix(i,j),s=smooth(5,0,Math.max(Math.abs(u+2.486)-4.92,88-v,v-112.138))
  field[k]+=s*(crossingGrade(v)-.044-field[k])
}
// Long elevated roof returns also look like canopy peaks. Suppress them and
// trees whose crowns would extend into one of the glass walkways.
const overhead=streets.filter(t=>t.sky)
const rails=streets.filter(t=>t.type==='rail')
removeLotATrees(trees)
surveyCourt(trees,areas,streets,field,ix,undefined,props)
for(let i=trees.length-1;i>=0;i--){
  const [x,z,h]=trees[i]
  if(stationAt(x,z,6.6)||rails.some(l=>nearLine(x,z,l.p,3.8))||overhead.some(l=>nearLine(x,z,l.p,Math.min(h*.418,8.013)+l.w*.5+.546)))trees.splice(i,1)
}
for(let i=8;i<140;i++)for(let j=-281;j< -190;j++){
  const [u,v]=busway.uv(i*2,j*2),k=ix(i,j)
  const d=Math.max(-4.51-v,v-27.34,-25-u,u-198.56,Math.min(-1.56-u,v-10.817))
  const blend=smooth(8.048,1.774,d)
  field[k]+=blend*(busway.y(u,v)-field[k])
}
for(const l of layout.layouts)if(terminal(l.b.id)){
  const [u,v]=busway.uv(...l.origin)
  l.b.base=round(busway.y(u,v)+.16)
}
if(process.env.GRADE_BASE)fs.writeFileSync(process.env.GRADE_BASE,Buffer.from(field.buffer))
console.log('Adjusted path gradients',gradePaths(layout,field,ix,half))
// Pin both vertices of each landing after the crossfall fit.
plane(...porterPoint(13.888,34.744),porterYaw,1.676,1.668,forecourt-.014,3.186)
gradeCity(field,ix,layout.layouts,trees,props)
gradeDeck(field,ix)
for(let i=trees.length-1;i>=0;i--){
  const [x,z]=trees[i]
  if(nearDeck(x,z)&&onDeck(...deckLocal(x,z)))trees.splice(i,1)
}
gradeHealth(field,ix,trees)
lifeCentreGrade(field,ix,trees)
gradeShops(field,ix,layout.layouts,trees)
parkGrade(field,ix,trees,areas)
instituteGrade(field,ix,trees,areas)
westGrade(field,ix,trees,layout.layouts)
languagesGrade(field,ix,trees)
psychologyGrade(field,ix)
m3Terrain(field,ix)
optometryGrade(field,ix,trees,props)
environmentGrade(field,ix,trees)
gradeTracks(streets,field,ix,half)
console.log('West ramp clearance',cutPavement(field,ix,stripMesh(accessStrips,engAt)))
// The open EV2 ramp is a separate surface. The spring survey has few
// returns beneath the concrete. Carry the section of the intersecting
// footpath through that shadow, down towards the low court by EV2.
if(pasLink)for(let j=103;j<=128;j++)for(let i=-42;i<=-22;i++){
  const [a,b]=pasLink.p,t=along(i*2,j*2,a,b),d=Math.sqrt(distSq(2*i,2*j,a,b))
  if(d>8.45)continue
  const k=ix(i,j),under=2.72-.723*t-.348*t*t
  const f=smooth(t>.48?6.43:8.45,t>.48?1.898:3.475,d)
  field[k]+=f*(under-field[k])
}
console.log('Tree offsets at roads and crossings',clearLaneTrees(trees,blocks,areas,streets,roadNetwork))
console.log('Canopy clearance',canopyFit(trees,blocks,streets,areas))
console.log('MC tread clearance',mathGrade(field,ix))
const metres=Int16Array.from(field,x=>Math.round(x*100))
gradeTerminal(metres)
fs.writeFileSync(join(out,'ground.bin'),Buffer.from(metres.buffer))
streetFurniture(props)
const campus={date:osm.osm3s.timestamp_osm_base,center,groundSize:size,blocks,streets,areas,props,trees,shops,rooms,foods,tiles:[],...roadNetwork}
if(!process.argv.includes('--quick')) {
  campus.tiles=await rasterize(campus,out)
  const {classify}=await import('./cover.mjs')
  await classify(out,campus.tiles)
  const {refreshPlans}=await import('./things/ground-surfaces/build.mjs')
  refreshPlans(out,campus)
  const {refresh}=await import('./things/city-terrain-elevation/build.mjs')
  refresh(out)
}
const temporary=join(out,'.campus-'+process.pid+'.json')
fs.writeFileSync(temporary,JSON.stringify(campus))
fs.renameSync(temporary,join(out,'campus.json'))
console.log(Object.fromEntries(Object.entries(campus).map(([k,v])=>[k,v.length??v.paint?.length??v])),blocks.filter(b=>b.visit).length,'walk-in interiors')
