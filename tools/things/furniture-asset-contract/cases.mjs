import {trial} from './trials.mjs'
import {court} from '../../../src/things/furniture-asset-contract/court.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {pose,box,room,chair} from './fixture.mjs'

export function caseState(n,site){
  if(n>=3)return trial(n,site)
  const trace=[],api=furniture(new AbortController().signal)
  const record=(name,value)=>trace.push({at:2+trace.length/10,name,value})
  function check(ok,msg){if(!ok)throw Error(msg)}
  function near(a,b){check(a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<=.001),JSON.stringify({a,b}))}
  function reject(name,change){
    const {asset,data}=chair(),before=api.catalogue().length
    change(data,asset)
    const result=api.define(asset,data)
    check(!result.ok&&api.catalogue().length===before,name)
    record(name,result.errors)
  }
  if(n===1){
    const groups={arts:site.furniture,south:site.southTables}
    const rows=Object.entries(groups).flatMap(([group,g])=>g.items.map(piece=>({group,piece,
      beside:g.items.some(t=>t.model==='Table'&&Math.abs(Math.hypot(piece.x-t.x,piece.z-t.z)-.85)<.001)})))
    const projections=court(rows)
    check(projections.length===46&&projections.flatMap(p=>p.seats).length===105,'coverage')
    for(const p of projections){
      const [key,id]=p.key.split('/'),g=groups[key],item=g.items[id]
      near(p.surface,g.surface(+id).toArray())
      check(item.seats.length===p.seats.length,p.key)
      p.seats.forEach((v,i)=>{const {x,y,z}=item.seats[i];near(v,[x,y,z])})
    }
    near(projections[0].surface,[15.854043,6.124498,67.819502])
    near(projections[0].seats[1],[16.033608,5.667895,67.802430])
    record('court',projections)
    check(JSON.stringify(projections)===JSON.stringify(court(rows.reverse())),'order')
    record('reverse',true)
    reject('missing frame',d=>d.roles.shift())
  }else{
    const {asset,data}=chair(),a=api.define(asset,data)
    check(a.ok,JSON.stringify(a.errors))
    const test=(label,y,wall,ok)=>{
      const r=room(),p=pose(2,y,3)
      p.rotation=[0,Math.SQRT1_2,0,Math.SQRT1_2]
      if(wall)r.obstacles.push(box('wall',[wall+.5,1,3],[1,2,4]))
      const result=api.fit(a.definition,p,r)
      check(result.ok===ok,label+JSON.stringify(result.reasons))
      const {footprint,points,clearances,blocking,reasons}=result
      const hull=footprint.find(f=>f.id==='outer').xz
      near([0,1].flatMap(i=>[Math.min(...hull.map(v=>v[i])),Math.max(...hull.map(v=>v[i]))]),[1.75,2.25,2.75,3.25])
      const front=clearances.find(s=>s.id==='approach')
      near([front.center[0]+front.size[2]/2,...front.forward],[3.25,1,0,0])
      record(label,{footprint,points,front,blocking,reasons})
    }
    test('flush',0,3.25,true);test('penetration',0,3.249,false)
    test('bearing 1mm',.001,null,true);test('bearing 2mm',.002,null,false)
    reject('duplicate',d=>d.points.push(d.points[0]))
    reject('extent',(d,a)=>a.sockets[0].size[0]=-1)
    reject('sweep',d=>d.points.push({...d.points[0],id:'open',verb:'use',targets:{hand:'a',stance:'approach',facing:'seat'},
      motion:{kind:'hinge',axis:[0,1,0],part:'seat',travel:1,sweep:'missing'}}))
  }
  return trace
}
