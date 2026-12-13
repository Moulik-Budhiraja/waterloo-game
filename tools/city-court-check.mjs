// node tools/city-court-check.mjs <cloud> <campus.json> [previous.json]
// Compare the rendered outer roof, including its dormers, with classified
// 2018 roof returns in each shop. A ray through a party wall belongs to
// the first lease. Points in the mechanical wells count towards the error.
import {readFileSync} from 'node:fs'
import {Cloud,quantile} from './survey/cloud.mjs'
import {Batch} from '../src/mesh.ts'
import {Grid,bounds,inRing} from '../src/geo.ts'
import {marketUnits} from '../src/city-university-plan.ts'
import {universityRoof} from '../src/city-university-roof.ts'

function surface(m){
  const grid=new Grid(2)
  for(let i=0;i<m.indices.length;i+=3){
    const [[x,y,z],[u,h,v],[a,b,c]]=m.indices.slice(i,i+3).map(k=>m.positions.slice(3*k,3*k+3))
    const area=(u-x)*(c-z)-(v-z)*(a-x)
    if(area>=-1e-6)continue
    grid.addBox({x,y,z,du:u-x,dv:v-z,da:a-x,dc:c-z,dh:h-y,db:b-y,area},
      bounds([[x,z],[u,v],[a,c]]))
  }
  return (x,z)=>{
    let best=-Infinity
    for(const t of grid.at(x,z)||[]){
      const dx=x-t.x,dz=z-t.z
      const s=(dx*t.dc-dz*t.da)/t.area,r=(dz*t.du-dx*t.dv)/t.area
      if(s>=0&&r>=0&&s+r<=1)best=Math.max(best,t.y+s*t.dh+r*t.db)
    }
    return best
  }
}

const round=v=>+v.toFixed(3)
const mean=q=>q.length?round(q.reduce((s,n)=>s+n,0)/q.length):null
function compare(cloud,blocks,before=[]){
  const m=new Batch()
  const shops=blocks.filter(b=>b.entries&&marketUnits.has(b.id))
  for(const b of shops)universityRoof(m,{b},{sign(){}},true)
  if(!shops.length)throw Error('Expected Campus Court Plaza leases')
  const at=surface(m)
  const rows=[],all=[],old=[]
  for(const b of shops){
    const [x0,z0,x1,z1]=bounds(b.p),x=(x0+x1)/2,z=(z0+z1)/2
    const previous=before.find(q=>q.id===b.id)
    const errors=[],prev=[]
    let outside=0
    cloud.strip(x,z,x1-x0,z1-z0,0,(u,v,y,t)=>{
      if(t!==6||!inRing(x+u,z+v,b.p))return
      const h=at(x+u,z+v)
      if(!Number.isFinite(h)){outside++;return}
      const d=Math.abs(y-h)
      errors.push(d);all.push(d)
      if(previous){
        const e=Math.abs(y-previous.base-previous.h)
        prev.push(e);old.push(e)
      }
    })
    if(!errors.length)throw Error('No overlapping roof samples for '+b.shop)
    rows.push({lease:b.shop,samples:errors.length,outside,baseline:mean(prev),mean:mean(errors),median:round(quantile(errors)),p90:round(quantile(errors,.9))})
  }
  return {rows,samples:all.length,outside:rows.reduce((sum,r)=>sum+r.outside,0),baseline:mean(old),mean:mean(all),median:round(quantile(all)),p90:round(quantile(all,.9))}
}
const [dir,input,previous]=process.argv.slice(2)
const read=path=>JSON.parse(readFileSync(path)).blocks
const {rows,...summary}=compare(new Cloud(dir,5),read(input),previous?read(previous):[])
console.table(rows)
console.log(summary)
