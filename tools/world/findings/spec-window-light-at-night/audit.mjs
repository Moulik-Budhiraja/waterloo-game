// Run with Node 24 at the source root. Count actual UV cells before seeded suppression.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {plan,data} from '../../../../tests/world.mjs'
import {Batch} from '../../../../src/mesh.ts'
import {citySkin,cityOutline} from '../../../../src/city-skin.ts'
import {bay} from '../../../../src/things/night-light-rendering/surfaces.ts'
import {registry} from '../../../../src/things/night-light-rendering/index.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=f=>parse(readFileSync('public/assets/'+f))
const root='things/building-classification/placements/footprints/'
const manifest=read(root+'manifest.json'),all=manifest.cells.flatMap(c=>read(root+c.file).rows)
const rows=[...new Map(all.map(r=>[r.id,r])).values()]
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
console.log(data.date,manifest.revision,all.length,rows.length,manifest.coverage.map(c=>[c.city,c.state]))
for(const city of ['Waterloo','Kitchener']){
  const local=rows.filter(r=>r.city===city)
  console.log(city,local.length,count(local,r=>r.attributes.condition))
}
const {households}=read('population.json')
console.log('households',households.length,count(households,h=>h.home??'unlinked'))
const layouts=plan.layouts.filter(l=>l.b.city)
console.log('layouts',plan.layouts.length,layouts.length,load().filter(r=>r.deps.includes('window-light-at-night')).map(r=>r.id))
for(const mode of ['near','outline']){
  const counts={},byBuilding=[],grouped={}
  for(const l of layouts){
    const m=new Batch(),quad=m.quad,id=l.b.id,pts=[]
    m.quad=function(a,b,c,d,col,kind,uv,...args){
      if(kind>=90&&kind<=98&&uv){
        const [u,v,r,s]=uv
        assert([u,v,r,s].every(Number.isInteger)&&u<r&&v<s)
        const row=counts[kind]??={cells:0,positive:0}
        for(let i=u;i<r;i++)for(let j=v;j<s;j++){
          const q=bay(kind,i,j)
          row.cells++
          if(q.occupied)row.positive++
          const pos=m.world(...a.map((x,k)=>x+(b[k]-x)*(i-u+.5)/(r-u)+(d[k]-x)*(j-v+q.centre)/(s-v)))
          pts.push({pos:pos.map(x=>+x.toFixed(3)),kind,i,j,gain:+q.occupied.toFixed(4)})
        }
      }
      return quad.call(this,a,b,c,d,col,kind,uv,...args)
    }
    if(mode==='near')citySkin(m,l,plan,{poster:{sign(){}}},true)
    else cityOutline(m,l)
    if(pts.length){
      byBuilding.push([id,pts.length])
      grouped[l.b.city.style]=(grouped[l.b.city.style]??0)+pts.length
    }
    if(id===222365343||id===466403500){
      console.log(mode,id,l.b.levels,pts.length,'positive',pts.filter(p=>p.gain).length)
      if(mode==='near'){
        if(id===222365343)console.log(JSON.stringify(pts))
        else console.log(JSON.stringify(pts.filter(p=>p.pos[1]>21&&p.pos[1]<30&&p.pos[0]>390).slice(0,42)))
      }
    }
  }
  console.log(mode,byBuilding.length,byBuilding.sort((a,b)=>b[1]-a[1])[0],counts,grouped)
  console.log('total, positive',...['cells','positive'].map(k=>Object.values(counts).reduce((n,v)=>n+v[k],0)))
}
// Isolated fixture. Check exact-key precedence, facing, level and distinct glass layers.
let layers=[]
const host=registry({trace:()=>layers}),s=host.service,h=s.register('test'),legacy=s.register('old')
const pane={world:'waterloo',level:1,position:{x:0,y:0,z:0},kind:'rectangle',face:'window',
  axis:{x:0,y:0,z:1},up:{x:0,y:1,z:0},width:2,height:2,rangeM:8,candela:80,kelvin:3000,
  id:'p',key:'p',evidence:{basis:'test'}}
const probe={x:0,y:0,z:2,level:1}
legacy.replace(1,[{...pane,inferred:true}])
h.replace(1,[{...pane,enabled:false}])
assert.equal(s.at(probe).lux,0)
h.patch(2,[pane],[])
const d=Math.sqrt(4.5),expected=80*(2/d)*(1-(d/8)**4)/4.5
for(const [kinds,t] of [[[],1],[['clear'],.8],[['clear','tinted'],.4],[['wall'],0]]){
  layers=kinds.map((kind,k)=>({kind,id:String(k)}))
  if(layers.length)layers.push(layers[0])
  console.log(kinds,s.at(probe).lux)
  assert(Math.abs(s.at(probe).lux-t*expected)<1e-9)
}
layers=[]
assert.equal(s.at({...probe,z:-2}).lux,0)
assert.equal(s.at({...probe,level:2}).lux,0)
assert.throws(()=>h.patch(2,[pane],[]))
h.patch(3,[],['p'])
assert.equal(s.at(probe).lux,0)
h.dispose()
assert.deepEqual(s.at(probe).ids,['old/p'])
legacy.dispose()
host.stop()
console.log('registry checks passed')
