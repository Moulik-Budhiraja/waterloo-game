import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {Vector3} from 'three'
import {readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {fit,gap,matrix,point} from '../../../src/things/exterior-door-family/fit.ts'

const directory='public/assets/things/exterior-door-family'
export function catalogue(){
  return new Map(readdirSync(directory).sort().map(name=>{
    const a=readAsset(JSON.parse(readFileSync(join(directory,name,'manifest.json'))))
    for(const [file,record] of Object.entries(a.files)){
      const bytes=readFileSync(join(directory,name,file))
      assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256)
      assert.equal(record.textureBytes,0)
    }
    return [name,a]
  }))
}
export function home(extra={}){
  const {stock='wood',sides=0,head=false}=extra
  return {city:'Waterloo',building:'220675428',unit:'QA',level:1,opening:'fit',route:'walk',floor:'flat',trim:.045,recess:.22,
    source:'spec stock',confidence:'fixture',ready:true,frame:{x:-625.50,y:6.015514,z:704.96,yaw:-.587558},
    width:stock==='patio'?1.80975:stock==='french'?1.8408:.9204+.30*sides,height:stock==='patio'?2.0193:2.044+(head?.35:0),
    role:stock==='patio'||stock==='french'?'patio':'front',stock,locked:false,storm:false,hand:1,...extra}
}
export const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b)
export function audit(assets=catalogue()){
  const digest=createHash('sha256')
  let count=0,poses=0,probes=0,maxTriangles=0
  for(const stock of ['wood','steel'])for(const panels of [2,4,6])for(let paint=0;paint<5;paint++)
  for(const hand of [-1,1])for(const storm of [false,true])for(const sides of [0,1,2])for(const head of [false,true]){
    const a=fit(home({stock,panels,paint,hand,storm,sides,head}),assets)
    const {frame}=a.cut,[fixed,leaf,outer]=a.members
    assert.equal(fixed.pieces.filter(p=>p.node==='panel').length,sides)
    assert.equal(fixed.pieces.filter(p=>p.node==='top').length,+head)
    assert.equal(fixed.pieces.filter(p=>p.node==='weather').length,2)
    assert.deepEqual(leaf.boxes[0].size,[.9144,2.032,.04445])
    close(leaf.boxes[0].center[1]-.5*2.032,.009)
    close(2.044-(leaf.boxes[0].center[1]+.5*2.032),.003)
    close(a.options.width,.9204+.3*sides)
    close(a.options.height,2.044+.35*head)
    assert.equal(leaf.pieces[0].variant,'panel-'+panels)
    for(const b of fixed.boxes.filter(b=>b.part.endsWith('-weather'))){
      close(Math.abs(b.center[0]-leaf.x)-.9144/2,.003)
      close(b.center[2]-b.size[2]/2,.04445/2)
      close(b.size[1],2.044)
    }
    close(leaf.sockets[0].center[0],hand*.3422)
    close(leaf.sockets[0].center[1],.99)
    if(storm)close(outer.z+outer.sockets[0].center[2]-leaf.sockets[1].center[2],.0619)
    const triangles=a.members.reduce((n,m)=>n+m.triangles,0)
    assert(triangles<=4000);maxTriangles=Math.max(maxTriangles,triangles)
    digest.update(JSON.stringify(a.options))
    for(const t of [0,.5,1]){
      const q=t // one-second pinned stroke, independent of the operating rate
      poses++
      for(const m of a.members){
        const mat=matrix(frame,m,q),inverse=mat.clone().invert()
        close(mat.determinant(),1)
        for(const s of m.sockets){
          const p=point(frame,m,q,s.center)
          close(p.clone().applyMatrix4(inverse).distanceTo(new Vector3(...s.center)),0)
          digest.update(JSON.stringify(p.toArray()))
        }
        for(const b of m.boxes){
          const [w,h,d]=b.size
          assert(w>0&&h>0&&d>0)
          for(const sign of [-1,1])for(const offset of [-.001,.001]){
            const [x,y,z]=b.center
            const test=point(frame,m,q,[x,y,z+sign*(d/2+offset)])
            const single={...m,boxes:[b]}
            const distance=gap({...test,r:0,h:.0001},frame,single,q)
            close(distance,Math.max(offset,0));probes++
          }
        }
        if(m.mass)close(point(frame,m,q,m.pivot).distanceTo(point(frame,m,0,m.pivot)),0)
      }
      close(leaf.arc*q,hand*1.531*q)
    }
    count++
  }
  assert.equal(count,720)
  return {count,poses,probes,maxTriangles,digest:digest.digest('hex')}
}
export function twice(){
  const start=performance.now(),a=audit(),b=audit()
  assert.deepEqual(b,a)
  return {...a,passes:2,elapsed:performance.now()-start}
}
