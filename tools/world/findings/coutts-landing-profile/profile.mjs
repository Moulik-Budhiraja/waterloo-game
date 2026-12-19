import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {local} from '../../../../src/geo.ts'
const out=path.resolve(process.argv[2]),root=process.cwd()
assert(!out.startsWith(root))
fs.mkdirSync(out+'/tmp',{recursive:true})
process.env.TMPDIR=out+'/tmp'
const bundle=await build({plugins:[catalogPlugin()],write:false,stdin:{contents:"import * as T from 'three';window.THREE=T;import './src/main.ts'",resolveDir:root},bundle:true,external:['/assets/*'],format:'esm',outfile:out+'/main.js',preserveSymlinks:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-networking']})
try{
const page=await browser.newPage({viewport:{width:1080,height:675}})
page.on('pageerror',e=>console.log(e.message))
await page.route('**/*',r=>{
 const u=new URL(r.request().url()),n=u.pathname.slice(1)||'index.html'
 if(u.hostname!=='localhost')return r.abort()
 const font=n.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
 if(font)return r.fulfill({path:root+'/node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2'})
 if(['main.js','main.css'].includes(n))return r.fulfill({body:bundle.outputFiles.find(f=>f.path===out+'/'+n).text,contentType:n==='main.js'?'application/javascript':'text/css'})
 const f=n==='index.html'?root+'/'+n:root+'/public/'+n
 return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404})
})
await page.goto('http://localhost/?qa')
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.waitForFunction(()=>window.walk,null,{timeout:150000})
await page.evaluate(async()=>{const w=walk;w.freeze();w.waterloo.set({minute:780,sky:'Clear'});await w.go(92.44,-48.33,0);w.update(0,true);w.update(0,true);w.avatar.group.visible=false;w.render()})
const P=(u,v)=>local(92.44,-48.33,-2.71,u,v)
const eye=(u,v,h)=>{const [x,z]=P(u,v);return [x,h,z]}
for(const [name,a,b] of [['side',eye(2.834,2.328,5.463),eye(-.70,.456,4.406)],['above',eye(0,1.6,13),eye(0,1.59,4)],['edge',eye(-3,5,5.6),eye(-1,.5,4)]]){
 await page.evaluate(([a,b])=>{const c=walk.chase.camera;c.position.set(...a);c.lookAt(...b);c.updateMatrixWorld();walk.render()},[a,b])
 if(name==='above')console.log('picks',JSON.stringify(await page.evaluate(()=>{
 const T=THREE,w=walk,ray=new T.Raycaster()
 return [[364,240],[367,310],[369,360],[370,391],[377,520],[385,250],[440,250],[680,250],[460,220]].map(([x,y])=>{
 ray.setFromCamera({x:x/540-1,y:1-y/337.5},w.chase.camera)
 ray.far=12
 const list=[]
 w.scene.traverseVisible(o=>{if(o.isMesh&&o!==w.grass.mesh)for(const h of ray.intersectObject(o,false))list.push(h)})
 return [x,y,list.sort((a,b)=>a.distance-b.distance).slice(0,2).map(h=>[h.object.name,h.object.parent.name,h.instanceId,h.point.toArray(),h.face.normal.toArray()])]
 })
 })))
 await page.screenshot({path:out+'/'+name+'.jpg',quality:94})
}
const lines=[.5,1,1.5,2,3]
const rows=await page.evaluate(points=>{
 const {phys,plan,terrain,arch,site}=walk,T=THREE,g=plan.terrain,ray=new T.Raycaster(),objects=[]
 for(const group of [walk.scene]){
 group.updateMatrixWorld(true)
 group.traverseVisible(o=>{
 if(!o.isMesh||o===walk.grass.mesh)return
 let name='other'
 for(let p=o;p;p=p.parent){
 if(p===terrain.group)name='terrain'
 if(p===site.group)name='site'
 if(p===arch.group)name='arch'
 if([walk.crowd.group,walk.avatar.group,walk.motors.group,walk.transit.group,walk.woods.group].includes(p))return
 }
 const geo=o.geometry
 if(!geo.boundingBox)geo.computeBoundingBox()
 if(o.isInstancedMesh){
 const m=new T.Matrix4(),box=new T.Box3(),centre=new T.Vector3(92.44,4,-48.33)
 for(let i=0;i<o.count;i++){
 o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
 if(box.copy(geo.boundingBox).applyMatrix4(m).distanceToPoint(centre)>6)continue
 const copy=new T.Mesh(geo,o.material);copy.matrixWorld.copy(m);objects.push([name,copy])
 }
 return
 }
 if(geo.boundingBox.clone().applyMatrix4(o.matrixWorld).distanceToPoint(new T.Vector3(92.44,4,-48.33))<8)objects.push([name,o])
 })}
 return points.map(([u,v,x,z])=>{
 const y=phys.height(x,z),[a,b]=phys.move(x,z,y,0,0)
 ray.set(new T.Vector3(x,5.35,z),new T.Vector3(0,-1,0))
 const hits=objects.flatMap(([name,o])=>ray.intersectObject(o,false).map(h=>[name,h.point.y])).sort((a,b)=>b[1]-a[1])
 return {u,v,x,z,raw:g.raw(x,z),grade:g.at(x,z),mesh:hits.find(h=>h[0]==='terrain')?.[1],top:hits[0]?.[1],kind:hits[0]?.[0],walk:y,push:Math.hypot(x-a,z-b),cover:g.surface(x,z)}
 })
},lines.flatMap(v=>Array.from({length:161},(_,i)=>{const u=(i-80)/20;return [u,v,...P(u,v)]})))
fs.writeFileSync(out+'/rows.json',JSON.stringify(rows))
for(const row of rows)assert.ok(Number.isFinite(row.top)&&Number.isFinite(row.mesh))
const keys=Object.keys(rows[0])
fs.writeFileSync(out+'/sections.csv',[keys,...rows.map(r=>keys.map(k=>typeof r[k]==='number'?+r[k].toFixed(5):r[k]))].join('\n')+'\n')
await page.keyboard.down('w')
for(const [label,x,z] of [['control',[87.5,-49.5],[91,-52.5]],...[-1,1].map(s=>['target'+s,P(1.65*s,.5),P(3*s,.5)]),...lines.map(v=>['cross'+v,P(-3,v),P(3,v)]),...[-2.25,2.25].map(u=>['end'+u,P(u,3),P(u,.35)])]){
for(const [a,b] of [[x,z],[z,x]])console.log(label,await page.evaluate(([a,b])=>{
 const w=walk,p=w.p,yaw=Math.atan2(a[0]-b[0],a[1]-b[1]);p.teleport(a[0],w.phys.height(...a),a[1],yaw)
 let step=0,since=0,dist=999,drift=0
 for(let n=0;n<400;n++){
 p.yaw=p.heading=w.chase.yaw=yaw;const y=p.y;w.update(1/60)
 step=Math.max(step,Math.abs(p.y-y))
 drift=Math.max(drift,Math.abs((p.x-a[0])*Math.cos(yaw)-(p.z-a[1])*Math.sin(yaw)))
 const left=Math.hypot(b[0]-p.x,b[1]-p.z)
 if(left<dist){since=0;dist=left}else since++
 if(left<.06||since>25||n>10&&Math.hypot(p.x-a[0],p.z-a[1])>Math.hypot(b[0]-a[0],b[1]-a[1])+.05)break
 }
 return [dist,drift,step,p.x,p.z].map(k=>+k.toFixed(4))
},[a,b]))
}
}finally{await browser.close()}
