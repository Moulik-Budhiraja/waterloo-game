// Test vertical headroom on the centre and both shoulders of every stair.
// Use an independent ray through the visible floor, ceiling and all adjoining
// levels. Include any decorative carpets or consoles that fill a cut-out.
import {Vector3,Box3} from 'three'
import {fileURLToPath} from 'node:url'
import {geometry,shell} from './sight.mjs'
import {where} from '../../tests/world.mjs'
import {floor} from '../../tests/routes.mjs'
import {storeys} from '../../src/levels.ts'
import {onStair,stairLength,stairProgress} from '../../src/physics.ts'

export function headroom(ref){
  const l=where(ref),rooms=storeys(l).map(n=>floor(l,n))
  const lines=[],seen=new Set()
  const ext=new Box3()
  for(const r of rooms)for(const [i,s] of r.stairs.entries()){
    if(s.lower!==r.level||!s.rise)continue
    const run=stairLength(s)
    const reach=run/.11,n=Math.ceil(reach)
    const id=[...s.bottom,...s.top,s.y].join()
    if(seen.has(id))continue
    seen.add(id)
    for(const side of [-.224,0,.224]){
      const points=[]
      for(let j=0;j<n;j++){
        const p=onStair(s,(j+.5)/n*run,side)
        const t=stairProgress(s,...p)
        if(t===undefined)continue
        const h=s.y+t*s.rise
        const [u,v]=r.toRoom(p)
        const low=new Vector3(u,h+.206,v),high=new Vector3(u,h+1.873,v)
        ext.expandByPoint(low);ext.expandByPoint(high)
        points.push({h,low,high})
      }
      lines.push({name:ref+' '+r.level+'.'+i,side,points,r})
    }
  }
  const hits=[]
  if(!lines.length)return {lines:0,metres:0,hits}
  const trace=geometry([...rooms,...shell(rooms[0])],ext)
  for(const line of lines){
    const {r,name,side,points}=line
    let hit
    for(const {low,high,h} of points){
      const q=trace(low,high,.001)
      if(!q)continue
      const {p,triangle:{level,mid,kind}}=q
      if(!hit){
        hit={name,side,kind,level,near:[p.x,p.y-r.y,p.z].map(t=>+t.toFixed(2)),mid:mid.toArray().map((v,k)=>+(v-(k===1?r.y:0)).toFixed(2)),height:+(p.y-h).toFixed(3),samples:0}
        hits.push(hit)
      }
      hit.samples++
    }
  }
  return {lines:lines.length,metres:lines.reduce((s,q)=>s+(q.side?0:q.points.length*.11),0),hits}
}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const ref of process.argv.slice(2)){
  const {lines,metres,hits}=headroom(ref)
  console.log(ref,lines/3,'flights',Math.round(metres),'m',hits.length,'failed strips')
  for(const h of hits)if(process.env.ALL||!h.side)console.log(JSON.stringify(h))
}
