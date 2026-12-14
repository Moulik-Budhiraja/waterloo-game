import test from 'node:test'
import assert from 'node:assert/strict'
import {project,fitPose} from '../tools/survey/pose.mjs'
import {align} from '../tools/survey/bundle.mjs'
import {commons,terraceStill} from '../tools/survey/photos/commons.mjs'
import {orbit} from '../tools/survey/photos/porter.mjs'
import {quadSign,plinth as base} from '../src/arts-quad.ts'
import {local} from '../src/geo.ts'
import {porterLocal,porterGrade} from '../src/porter-plan.ts'
import {porterSkin} from '../src/porter-skin.ts'
import {Batch} from '../src/mesh.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {LaserSurface,match,point,residuals} from '../tools/survey/surface.mjs'
const rigs=JSON.parse(readFileSync(new URL('../tools/survey/photos/views.json',import.meta.url)))
const from=(x,y,z)=>{const [u,v]=porterLocal(x,z);return [u,y-porterGrade,v]}

test('the surface matcher recovers a perturbed scale, angle and translation and rejects unrelated returns',()=>{
  const train=new LaserSurface(),check=new LaserSurface(),data=[]
  const angle=.013,c=Math.cos(angle),s=Math.sin(angle)
  const t={offset:[.185,-.231,.134],rotation:[[c,0,-s],[0,1,0],[s,0,c]],scale:1.021}
  for(let x=-12;x<12;x++)for(let z=-10;z<10;z++){
    const y=(x< -4?3:x>6?9:6)+(z<0?4:0)
    for(const dx of [.17,.52,.826])for(const dz of [.11,.471,.842]){
      train.add(x+dx,y,z+dz)
      check.add(x+dx+.029,y+.002,z+dz-.015)
    }
    data.push(point(t,[x+.505,y,z+.478]))
  }
  train.fit();check.fit()
  data.push(...Array.from({length:80},(_,i)=>[i*.24,43,1]))
  const tf=match(train,data)
  const hold=residuals(check,data,tf)
  assert.equal(hold.count,480)
  assert.ok(hold.median<.003&&hold.p90<.003)
  assert.ok(hold.p90<.02*residuals(check,data).p90)
  assert.ok(Math.abs(t.scale*tf.scale-1)<.00001)
  assert.ok(Math.abs(tf.rotation[2][0]+s)<.00001)
  assert.throws(()=>match(train,data.slice(-80)),/Insufficient/)
})

test('Dana Porter improves on the second laser pass and both mesh resolutions meet the reserved drone frame',()=>{
  const {registered,tracks,stats}=rigs.porterOrbit
  assert.ok(registered>=120&&tracks>55000)
  assert.ok(stats.check.count>=12000&&stats.check.count>=stats.initial.count)
  assert.ok(stats.check.median<.30&&stats.check.p90<.81)
  assert.ok(stats.check.median<stats.initial.median*.8)
  assert.ok(stats.check.within>stats.initial.within*1.37)
  for(const near of [false,true]){
    const model=new Batch()
    porterSkin(model,new Batch(),{b:{base:porterGrade}},{poster:{sign(){}}},near)
    const held=align(rigs.porterOrbit,orbit).poses[orbit.test]
    const pts=[]
    for(let i=0;i<model.positions.length;i+=3)pts.push(from(...model.positions.slice(i,i+3)))
    const tip=pts.reduce((v,p)=>v[1]>p[1]?v:p)
    assert.ok(Math.abs(tip[1]-47.957)<.021)
    for(const [id,x,y,z,u,v] of orbit.held){
      if(id!==orbit.test)continue
      let distance=Infinity,corner
      for(const q of pts){
        const d=Math.hypot(q[0]-x,q[1]-y,q[2]-z)
        if(d<distance){distance=d;corner=q}
      }
      assert.ok(distance<.138)
      const [a,b]=project(held,corner)
      assert.ok(Math.hypot(u-a,v-b)<10,'drone corner '+[u,v])
    }
  }
})

test('the letters in the exported model match the frontal photo, and plinth ends meet all eleven walking marks',async()=>{
  const b=readFileSync(new URL('../public/assets/wordmark.glb',import.meta.url))
  const t=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'.')).scene
  const out=new Batch()
  quadSign(out,{outdoor:{box(){}}},t,new Group())
  const still=fitPose(terraceStill)
  const limits={UNIVERSITYOF:[392,595,857,628],WATERLOO:[390,632,1082,715]}
  assert.equal(t.children.length,2)
  for(let g of t.children){
    const a=g.geometry.getAttribute('position'),q=new Vector3()
    let bx=[Infinity,Infinity,-Infinity,-Infinity]
    for(let j=0;j<a.count;j++){
      g.localToWorld(q.fromBufferAttribute(a,j))
      const [x,y]=project(still,from(q.x,q.y,q.z))
      bx=[Math.min(bx[0],x),Math.min(bx[1],y),Math.max(bx[2],x),Math.max(bx[3],y)]
    }
    assert.ok(bx.every((v,j)=>Math.abs(v-limits[g.name][j])<7.3),g.name+' measured '+bx)
  }
  const poses=align(rigs.porterSouth,commons).poses
  for(const name of ['sl','sr']){
    const sign=name==='sl'?-1:1
    const p=local(base.x,base.z,base.yaw,base.w*.5*sign,base.d*.5)
    const rows=Object.entries(commons.obs).flatMap(([i,e])=>e[name]?[[i,e[name]]]:[])
    for(const [i,[u,v]] of rows){
    const [x,y]=project(poses[i],[p[0],base.y-porterGrade,p[1]])
    assert.ok(Math.hypot(x-u,y-v)<6.2,name+' at '+i)
    }
  }
})
