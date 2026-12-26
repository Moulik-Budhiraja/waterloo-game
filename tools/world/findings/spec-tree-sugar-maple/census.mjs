// Query only grouped frequencies and the single Waterloo Park control. No map writes.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'

const base='tools/world/findings/spec-seasonal-phenology/groups.ndjson'
const frozen=readFileSync(base,'utf8').trim().split('\n').map(line=>JSON.parse(line))
const sites=[
  ['Waterloo','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0','Existing','LATIN_NAME','COM_NAME','TREE_TYPE','Street'],
  ['Kitchener','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0','ACTIVE','SPECIES_LATIN','SPECIES_NAME','LOCATION','BOULEVARD']
]

function get(url){
  const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','25','--retry','2',url]))
  assert(!data.error&&!data.exceededTransferLimit,JSON.stringify(data.error??'Truncated response'))
  return data
}
function report(rows){
  const accepted=rows.filter(([l,c])=>
    /^Acer saccharum\b/i.test(l)&&/^(Maple, sugar( columnar)?|.*Sugar Maple)$/i.test(c?.trim())||
    /^Acer nigrum\b/i.test(l)&&/^(Maple, black|.*Black Maple)$/i.test(c?.trim()))
  const count=re=>accepted.reduce((n,[l,,size])=>n+(re.test(l)?size:0),0)
  const sugar=count(/saccharum/i),black=count(/nigrum/i)
  console.log({sugar,black,total:sugar+black,otherSaccharum:rows.filter(r=>/saccharum/i.test(r[0])&&!accepted.includes(r)).reduce((n,r)=>n+r[2],0)})
  for(const [l,c,n] of accepted)console.log(l,JSON.stringify(c),n)
}
for(const [city,url,status,latin,common,location,road] of sites){
  console.log(city,'frozen')
  report(frozen.filter(r=>r[0]===city).map(r=>r.slice(1)))
  if(process.argv.includes('--offline'))continue
  const stamp=()=>get(url+'?f=json').editingInfo.dataLastEditDate
  const edit=stamp()
  console.log(new Date(edit).toISOString())
  const active="STATUS='"+status+"'"
  const filters=[active,active+" AND "+location+"='"+road+"'"]
  if(city==='Kitchener')filters.push(active+" AND PARK='VICTORIA PARK'")
  for(const where of filters){
    const query=params=>get(url+'/query?'+new URLSearchParams({where,returnGeometry:'false',f:'json',...params}))
    const {features}=query({groupByFieldsForStatistics:latin+','+common,outStatistics:JSON.stringify([
      {statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}
    ])})
    const rows=features.map(({attributes:a})=>[a[latin],a[common],a.n]).sort()
    const n=rows.reduce((sum,r)=>sum+r[2],0)
    assert.equal(n,query({returnCountOnly:'true'}).count)
    console.log(where,n)
    report(rows)
    if(where.includes('VICTORIA PARK'))console.log('leaders',rows.sort((a,b)=>b[2]-a[2]).slice(0,3))
  }
  if(city==='Waterloo'){
    const {features}=get(url+'/query?'+new URLSearchParams({where:'ASSET_ID=10305528',outFields:'ASSET_ID,STATUS,LATIN_NAME,COM_NAME,DBH_CM',returnGeometry:'true',f:'json'}))
    assert.equal(features.length,1)
    const {attributes,geometry:{x,y}}=features[0]
    console.log(attributes,x,y,(x+80.542)*80920,(43.47-y)*111110)
  }
  assert.equal(stamp(),edit)
}
const readers=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('readers',readers.filter(r=>r.deps.includes('tree-sugar-maple')).map(r=>r.id))
