import {feeds,cities} from './feeds.mjs'
import {purposes,filters,typed} from './osm.mjs'
import {observations} from '../placement-data/adapters.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {compare,key,json} from '../placement-data/records.mjs'
import {touched} from '../../../src/things/placement-data/spatial.ts'
import {gap} from './match.mjs'

const originals=['w-water-distribution-hydrants','k-hydro-poles','k-traffic-poles','k-traffic-calming','k-road-sand-box']
const physical=['fire-hydrants','dog-waste-stations','sand-boxes','waste-bins','benches','little-free-libraries',
  'mailboxes-and-parcel-lockers','trail-counters-and-markers','bollards','picnic-tables-and-firepits']
const network=['manhole-covers','catch-basins-and-grates','utility-markers-and-valve-boxes','storm-outlets-and-headwalls']

function classify(family,source,a){
  if(source==='k-traffic-signs'||source==='w-signinventory')return 'attachment'
  if(source==='k-traffic-poles')return a.MOUNTING_TYPE==='U CHANNEL'?'support':'attachment'
  if(['light-supports','utility-poles-and-wires'].includes(family))return 'support'
  if(['regulatory-signs','traffic-signals','bus-stop-signs'].includes(family))return 'control'
  return physical.includes(family)?'object':'site'
}

function addPosition(row,input,data,anchor){
  try{
    const {fields}=observations(data,{...input,count:1,map:{},defaults:{anchor}},{} )[0]
    Object.assign(row,fields)
    row.cells=touched(row.geometry)
    row.confidence=row.geometry.type==='Point'?'interpreted':'inferred'
    row.method=row.confidence==='interpreted'?'Approximate plan coordinate. Footing not surveyed.':
      'First vertex of extent for indexing only. No footing inferred from the site.'
  }catch(error){
    row.blocker='Unresolved geometry: '+error.message
    row.cells=[]
  }
  return row
}

function inventory(atlas,feed){
  const {rows,source,selection}=atlas.arc(feed)
  const {key:name,asset,city,family}=feed
  const counts=new Map()
  for(const {attributes:a} of rows)counts.set(a[asset],(counts.get(a[asset])??0)+1)
  const candidates=rows.map(feature=>{
    const {attributes:a,geometry:g}=feature
    const durable=asset!=='OBJECTID'&&a[asset]!=null&&counts.get(a[asset])===1
    const suffix=durable?String(a[asset]).toLowerCase():'local-'+a.OBJECTID
    const id=(originals.includes(name)?'':name+'-')+suffix
    check(key(id),name+' durable key '+id)
    const row={id,city,source:name,feature:String(a.OBJECTID),part:'',role:classify(family,name,a),
      variant:a.MOUNTING_TYPE??a.CATEGORY??a.ASSET_TYPE??a.VALVE_TYPE??a.TYPE??feed.layer.slice(2),
      details:a,original:g??null,date:source.date,segmentId:a.ROADSEGMENTID??a.ROAD_ID??null,
      level:null,side:null,durable,revision:selection.edited}
    if(!durable)row.blocker='No unique persistent key. Check continuity against original OBJECTID.'
    if(!g)return {...row,blocker:'Missing inventory geometry',cells:[]}
    return addPosition(row,{adapter:'arcgis',crs:'EPSG:4326',idField:'OBJECTID'},
      [{features:[feature],spatialReference:{wkid:4326}}],g.paths?.[0]?.[0]??g.rings?.[0]?.[0])
  })
  return {source,candidates}
}

function mapped(atlas,family,entry,members){
  const {element:e,areas}=entry
  const feature=typed(e),city=areas.length>1?'both':cities[areas[0]]
  const tags=purposes(e.tags)
  check(filters[tags[0]]===family&&Number.isSafeInteger(e.id)&&Number.isSafeInteger(e.version)&&
    Number.isFinite(Date.parse(e.timestamp)),'OSM feature '+feature)
  const row={id:'osm-'+feature.replace('/','-'),source:'osm',city,feature,part:'',purposes:tags,original:e,
    role:classify(family,'osm',e.tags),date:e.timestamp.slice(0,10),revision:e.timestamp,
    variant:tags[0],details:e.tags,side:e.tags.side??null,level:e.tags.level??null,segmentId:null}
  const nodes=new Map(),elements=[e]
  function way(w){
    check(w?.nodes?.length&&w.nodes.length===w.geometry?.length,'incomplete way '+feature)
    for(const [i,id] of w.nodes.entries()){
      const {lat,lon}=w.geometry[i]
      if(nodes.has(id))check(nodes.get(id).lat===lat&&nodes.get(id).lon===lon,'inconsistent node '+id)
      nodes.set(id,{type:'node',id,lon,lat})
    }
  }
  try{
    if(e.type==='way')way(e)
    if(e.type==='relation'){
      for(const m of e.members){
        const w=members.get(m.ref)
        check(m.type==='way'&&w&&json(m.geometry)===json(w.geometry),'missing or changed member '+m.ref)
        elements.push(w)
        way(w)
      }
    }
    elements.push(...nodes.values())
    const first=e.geometry?.[0]??e.members?.find(m=>m.role==='outer')?.geometry?.[0]
    const area=e.type==='way'&&e.nodes[0]===e.nodes.at(-1)&&e.tags.area!=='no'
    return addPosition(row,{adapter:'osm',select:[feature],area},{elements},first&&[first.lon,first.lat])
  }catch(error){return {...row,cells:[],blocker:error.message}}
}

export function candidates(atlas,family){
  const rows=[],sources={}
  for(const f of feeds.filter(f=>f.family===family)){
    const result=inventory(atlas,f)
    sources[f.key]=result.source
    rows.push(...result.candidates)
  }
  const name='osm-'+family
  if(atlas.files[name]){
    const m=atlas.osm.W
    sources.osm={publisher:'OpenStreetMap',kind:'osm',credit:'© OpenStreetMap contributors',
      licence:'https://www.openstreetmap.org/copyright',date:m.timestamp_osm_base.slice(0,10),
      meaning:'snapshot',retrieved:m.retrieved,url:m.url,locator:'OSM typed IDs, areas 3602062154 and 3602062153'}
    const members=new Map((atlas.files.members?atlas.get('members').elements:[]).map(e=>[e.id,e]))
    for(const record of atlas.get(name))rows.push(mapped(atlas,family,record,members))
  }
  check(new Set(rows.map(r=>r.id)).size===rows.length,family+' duplicate identity')
  return {rows,sources}
}

// Use small buckets for point-heavy networks. Long shapes span all buckets in their
// envelope. The envelope prunes pairs only. The final comparison uses complete edges.
export function neighbourhood(rows){
  const index=new Map()
  function visit(g,pad,fn){
    let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
    function walk(v){
      if(Array.isArray(v[0]))return v.forEach(walk)
      a=Math.min(a,v[0]);b=Math.min(b,v[1]);c=Math.max(c,v[0]);d=Math.max(d,v[1])
    }
    walk(g.coordinates)
    for(let x=Math.floor((a-pad)/1000);x<=Math.floor((c+pad)/1000);x++)
      for(let z=Math.floor((b-pad)/1000);z<=Math.floor((d+pad)/1000);z++)fn(x+','+z)
  }
  for(const row of rows)if(row.geometry)visit(row.geometry,0,k=>{
    if(!index.has(k))index.set(k,[])
    index.get(k).push(row)
  })
  return r=>{
    const hits=new Set(),result=[]
    if(r.geometry)visit(r.geometry,200,k=>{
      for(const p of index.get(k)??[])if(p!==r&&p.id!==r.id)hits.add(p)
    })
    for(const other of hits){
      if(['side','level'].some(k=>r[k]!=null&&other[k]!=null&&r[k]!==other[k]))continue
      const gapCm=gap(r.geometry,other.geometry)
      if(gapCm<=200)result.push({id:other.id,gapCm})
    }
    return result.sort((a,b)=>compare(a.id,b.id))
  }
}

export function compareSites(atlas,family,rows){
  const near=neighbourhood(rows)
  const related=family==='sign-supports'?'light-supports':family==='catch-basins-and-grates'?'manhole-covers':
    family==='manhole-covers'?'catch-basins-and-grates':null
  const cross=related&&neighbourhood(candidates(atlas,related).rows.filter(r=>family!=='catch-basins-and-grates'||r.source.includes('storm')))
  const stops=Map.groupBy(rows.filter(r=>r.details.ref),r=>r.details.ref)
  for(const row of rows){
    const a=row.details
    if(/estimated|unknown/i.test(a.POSITION??a.POSITION_ACCURACY??'')){
      row.confidence='inferred'
      row.method='Estimated or unknown source position. No independent fix.'
    }
    if(row.source==='k-bike-racks'&&a.CATEGORY==='Hitch')row.role='attachment'
    if(row.source==='k-garbage-cans'&&['Sweeper Dump','Bulk Bin'].includes(a.CATEGORY))row.role='site'
    row.possible=near(row)
    if(cross&&(family==='sign-supports'?a.MOUNTING_TYPE==='LIGHT POLE':family!=='manhole-covers'||row.source.includes('storm')))
      row.possible.push(...cross(row).map(p=>({...p,family:related})))
    if(a.REL_TRAFFICPOLEID!=null)row.possible.push({family:'sign-supports',id:String(a.REL_TRAFFICPOLEID),field:'REL_TRAFFICPOLEID'})
    if(family==='bus-stop-signs'&&a.ref)for(const p of stops.get(a.ref))if(p!==row&&(!p.side||!row.side||p.side===row.side))
      row.possible.push({id:p.id,field:'ref'})
    row.reason=row.blocker??(row.possible.length?'Check nearby or related identities':
      row.role==='attachment'?'Check host and mounting evidence':
      row.role==='control'?'Control point, no evidence for a roadside footing':
      network.includes(family)?'Confirm visible surface part and network identity':
      family==='public-art'?'Check work identity, backing, interior and floor':
      row.role==='support'?'Check roadside footing, attachments and side':
      row.role==='site'?'Check site extent and identify separate parts':'Confirm position, side and current status')
  }
}

export function attributes(row,hostId=null){
  const {role,side,level,segmentId,source,feature,part,date,details}=row
  const detailEvidence={}
  for(const k of Object.keys(details))if(details[k]!=null)
    detailEvidence[k]={source,feature,part,date,confidence:'observed'}
  const accuracy=(details.POSITION??details.POSITION_ACCURACY)?.match?.(/\+\/-\s*([\d.]+)m/i)
  return {role,hostId,siteId:null,segmentId,side,level,accuracyM:accuracy?Number(accuracy[1]):null,
    season:details.ROADSANDBOXID!=null?'winter':null,details,detailEvidence}
}
