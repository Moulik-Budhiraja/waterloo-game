// Node 24, from source. The inventory is a transcription of PDF pages 187–193.
// Fields are address, street side, height, style, construction and nominal year.
// City of Kitchener open data. See the spec for dates, exceptions and licence.
import {readFileSync} from 'node:fs'
import {point} from '../../../elevation.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {insideWorld,local,distSq,segments,inRing} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
import survey from './inventory.json' with {type:'json'}

const read=k=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+k+'.json'))
const all=[0,1,2].flatMap(read)
const group=(a,fn)=>Object.fromEntries(Object.entries(Object.groupBy(a,fn)).map(([k,v])=>[k,v.length]))
const styles=a=>group(a,r=>r[3])
const register=all.filter(r=>['KV','AG','BERLIN VERNACULAR','DECORATIVE BERLIN VERNACULAR'].includes(r.raw.STYLE))
const matches=survey.filter(([name,,,style])=>register.some(r=>r.aliases.includes(name)&&r.raw.STYLE===style))
const shortlist=survey.filter(r=>r[2].startsWith('2')&&r[4]==='Brick'&&r[5]>=1890&&r[5]<=1915)
console.log('survey',styles(survey),group(survey,r=>r.slice(2,5).join(' ')),'screened',styles(shortlist))
console.log('register',read('manifest').retrieved,all.length,group(register,r=>r.raw.STYLE),'agree',styles(matches))
console.log('unmatched',survey.filter(r=>!matches.includes(r)).map(r=>r[0]))
const rows=[...readBuildings('.',true).rows()]
console.log('game',data.date,plan.layouts.length,group(rows,r=>r.city),rows.filter(r=>r.city==='Kitchener').map(r=>[r.id,r.attributes.style,r.anchor]))
console.log('eras',group(rows,r=>r.attributes.era))
console.log('consumers',load().filter(i=>i.deps.includes('house-berlin-vernacular-attic-gable')).map(i=>i.id))
const l=plan.layouts.find(l=>l.b.id===219962495),b=l.b
console.log('control',b,l.doors.length,rows.find(r=>r.attributes.legacy===b.id)?.attributes.style)
for(const e of l.edges)for(const d of homeEntries(b,e)){
  console.log(e,d)
  for(const offset of [0,.45,1.8,3,11]){
    const [x,z]=local(e.x,e.z,e.yaw,d.x,offset),y=phys.height(x,z)
    console.log({offset,x,z,y,blocked:phys.blocked(x,y+.2,z),wet:phys.wet(x,z)})
  }
}

const extra=['239 VICTORIA ST N','25 HEINS AVE','26 SCHNEIDER AVE','27 ROY ST','6 GORDON AVE','265 FREDERICK ST','58 LOUISA ST','156 BENTON ST','86 VICTORIA ST S','23 RICHMOND AVE','234 FREDERICK ST','10 ARTHUR PL','394 STIRLING AVE S']
const query=async(layer,key,names,fields)=>{
  const params=new URLSearchParams({where:key+" IN ('"+names.join("','")+"')",outFields:fields,outSR:'4326',f:'json'})
  const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'+layer+'/FeatureServer/0/query?'
  const result=await (await fetch(url+params)).json()
  if(result.error||result.exceededTransferLimit||!result.features?.length)throw Error('Incomplete '+layer)
  return result.features
}
const live=process.argv.includes('--live')
// fronts.json retains all queried outlines and just the winning street segments.
const stored=live?null:JSON.parse(readFileSync(new URL('fronts.json',import.meta.url)))

{
  const outlines=stored?.outlines??await query('Building_Outlines','LOCATION',[...survey.map(r=>r[0]),...extra],'LOCATION,BUILDINGID,SUBCATEGORY,STORIES,YEAR_BUILT,STATUS,UPDATE_DATE,SOURCE_DATE')
  const street=name=>name.slice(name.indexOf(' ')+1)
  const roads=stored?.roads??await query('Roads','STREET',[...new Set(outlines.map(f=>street(f.attributes.LOCATION)))].sort(),'STREET,ROADSEGMENTID,UPDATE_DATE')
  const chosen=new Set(),primary=new Set(),details=[]
  for(const {attributes:a,geometry:g} of outlines){
    const {LOCATION:name,BUILDINGID:id,SUBCATEGORY:use,STORIES:n,YEAR_BUILT:year}=a
    if(a.STATUS!=='ACTIVE'||['SHED','GARAGE'].includes(use))continue
    const address=name==='239 VICTORIA ST N'?'56 ELLEN ST W':name
    const row=shortlist.find(r=>r[0]===address)
    if(row){
      primary.add(row)
      if(n===2&&['SINGLE/SEMI/DUPLEX','MULTIPLE'].includes(use)&&year>0&&year<=1921)chosen.add(row)
    }
    const ring=g.rings[0].slice(0,-1).map(p=>point(...p))
    const lines=roads.filter(r=>r.attributes.STREET===street(address)).flatMap(r=>r.geometry.paths.flatMap(path=>
      Array.from(segments(path.map(p=>point(...p)),false),([from,to])=>[from,to,r.attributes.ROADSEGMENTID])))
    const edges=Array.from(segments(ring,true),([a,b])=>{
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      const [distance,road]=lines.map(([u,v,id])=>[Math.sqrt(distSq(x,z,u,v)),id]).sort((a,b)=>a[0]-b[0])[0]
      return {a,b,x,z,length:Math.hypot(a[0]-b[0],a[1]-b[1]),distance,road}
    }).sort((a,b)=>a.distance-b.distance)
    const edge=edges.find(e=>e.length>=3)??edges[0]
    const inside=ring.some(p=>insideWorld(...p))
    const hits=plan.layouts.filter(l=>inRing(edge.x,edge.z,l.b.p)&&!l.b.holes?.some(h=>inRing(edge.x,edge.z,h))).length
    details.push({name,id,use,n,year,inside,hits,edge})
  }
  for(const r of details)console.log(JSON.stringify(r))
  const other=details.filter(r=>['25 HEINS AVE','26 SCHNEIDER AVE','6 GORDON AVE','265 FREDERICK ST','58 LOUISA ST','156 BENTON ST'].includes(r.name)&&r.n===2&&r.year>=1890&&r.year<=1915)
  console.log('additional Berlin',other.length,'total',other.length+chosen.size,'by survey height',group([...chosen],r=>r[2]))
  console.log(live?'live':'snapshot',outlines.length,stored?.roadCount??roads.length,details.length,styles([...primary]),styles([...chosen]),'inside',details.filter(r=>r.inside).length,'hits',details.filter(r=>r.hits).length)
  console.log('withheld',shortlist.filter(r=>!chosen.has(r)).map(r=>r[0]))
}
