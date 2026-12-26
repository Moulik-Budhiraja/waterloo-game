import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
export async function coverage({page,record,stage,take,out,log,save}){
 const qa=(method,...args)=>page.evaluate(([method,args])=>walk.pantryQA[method](...args),[method,args])
 for(const [i,draw] of [0,.25,.5,.75,1-2**-53].entries()){
  const plan=await qa('propose',{id:'style',owner:'h',members:['a'],incomeBand:1,tidiness:1,draws:{style:draw}})
  assert.equal(plan.style,Math.min(i,3))
 }
 const base={id:'suite',owner:'shared',members:['z','x','b','a'],incomeBand:1,tidiness:0,city:'Waterloo',
 personal:true,students:true,ages:{z:20,x:21,b:22,a:23},draws:{drink:.5,yaw:.5},style:0,existing:{'pan/0':{id:'stove',key:'skillet-1'}}}
 const family={...base,style:1,city:'Kitchener',personal:false,students:false,tidiness:1,incomeBand:4,ages:{z:31,x:33,b:1,a:6}}
 for(const p of [base,family,{...base,style:2},{...family,style:3,oven:true}]){
  const {plan,registered,load}=await qa('verifyBatch',p)
  assert.equal(registered,plan.lines.length-1)
  assert.deepEqual(plan.cold,{mass:7600,volume:22100070,count:14,depth:385})
  assert.equal(load.row.count,14)
  assert.deepEqual(plan,await qa('propose',{...p,members:[...p.members].reverse()}))
  assert.equal((await qa('verifyBatch',{...p,owner:null})).registered,0)
  log.push({plan,registered,load});save()
  for(const role of [...new Set(plan.lines.map(l=>l.role))]){
   const l=plan.lines.find(l=>l.role===role&&!l.existing)
   if(p.style<2)await take(l.key,100+p.style)
  }
  const key=line=>plan.lines.find(l=>l.line===line).key
  await take('profile/'+key('side')+'/'+key('dry'),100+p.style)
 }
 for(const city of ['Waterloo','Kitchener']){
  const empty=await qa('cityAudit',city)
  assert.equal(empty.installed,0);assert(empty.unsupported.includes('kitchens-generator'))
  const report=await qa('cityAudit',city,[base,family])
  assert.deepEqual(report,await qa('cityAudit',city,[family,base]))
  log.push(empty)
 }
 const {households}=JSON.parse(readFileSync('public/assets/population.json'))
 const population=await page.evaluate(homes=>{
  const q=walk.pantryQA,counts={},rows=[]
  for(const h of homes){
   const p={...h,owner:h.id,city:'detached',tidiness:.5}
   const a=q.propose(p),b=q.propose({...p,members:[...p.members].reverse()})
   if(JSON.stringify(a)!==JSON.stringify(b))throw Error(h.id)
   for(const l of a.lines)counts[l.line]=(counts[l.line]??0)+1
   rows.push([h.id,h.home,a.lines.length,a.lines.filter(l=>l.short).length])
  }
  return {counts,rows}
 },households)
 assert.deepEqual(['side','mug','tin','dry','pan'].map(k=>population.counts[k]),[4812,4493,4493,6493,3191])
 log.push(population);save()
 await qa('reset');await page.evaluate(()=>walk.furnitureQA.reset())
 await record('home',0)
 await pair(page,log,'home')
 await stage('fridge');await record('cold',100);await page.keyboard.press('e')
 assert((await record('cold',1400,true)).accessible)
 await pair(page,log,'fridge')
 await qa('stage','budget')
 const cost=await page.evaluate(()=>walk.pantryQA.budget(walk.renderer,walk.pantryQA.group.children.slice(1)))
 log.push({cost});save()
 for(const key of ['loaded','missing','damaged']){
  await take(key,0)
  const result=await compare(page,key,out)
  log.push({key,result});save()
  assert(result.every(r=>r.max<=1&&(['wide','chase'].includes(r.pose)||r.changed>0)),JSON.stringify(result))
 }
 await qa('reset');await page.evaluate(()=>walk.furnitureQA.reset())
 await record('home',0)
}
async function compare(page,key,out){
 const rows=[]
 for(const glass of [false,true])for(const pose of ['chase','wide',3,13,23,33,'11.99','12','12.01','63.99','64','64.01']){
  const {images,...row}=await page.evaluate(({pose,glass})=>{
   const w=walk,q=w.pantryQA,c=w.chase.camera,g=q.group,old=c.clone(),scene=w.scene
   const center=g.localToWorld(c.position.clone().set(0,1.118,-.18))
   const hidden=[],images=[],counts=[]
   let pane
   try{
    if(pose==='wide'){
     c.fov=55;c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438)
    }else if(pose!=='chase'){
     for(const child of scene.children)if(child.visible&&child!==g&&!child.isLight){child.visible=false;hidden.push(child)}
     c.fov=68
     const h=typeof pose==='number'?pose:.23*270/(Math.tan(34*Math.PI/180)*Number(pose))
     c.position.copy(center);c.position.y+=h;c.up.set(0,0,-1);c.lookAt(center)
    }
    c.updateProjectionMatrix();c.updateMatrixWorld()
    if(glass){pane=q.pane(c,c.position.distanceTo(center)/2);scene.add(pane)}
    const gl=w.renderer.getContext()
    const render=()=>{
     w.render()
     const {calls,triangles}=w.renderer.info.render
     counts.push([calls,triangles])
     const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
     gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     images.push(w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1])
     return pixels
    }
    g.visible=false;const empty=render();g.visible=true
    const a=render(),b=render()
    let max=0,changed=0
    for(let i=0;i<a.length;i++){
     max=Math.max(max,Math.abs(a[i]-b[i]))
     if(a[i]!==empty[i])changed++
    }
    return {pose,glass,images,counts,max,changed}
   }finally{
    g.visible=true;for(const o of hidden)o.visible=true
    if(pane){pane.removeFromParent();pane.geometry.dispose();pane.material.dispose()}
    c.copy(old);c.updateMatrixWorld()
   }
  },{glass,pose})
  rows.push(row)
  images.forEach((data,i)=>writeFileSync(join(out,[key,glass,pose,i].join('_')+'.jpg'),Buffer.from(data,'base64')))
 }
 return rows
}

async function pair(page,log,name){
 const data=await page.evaluate(name=>{
  const w=walk,c=w.chase.camera,old=c.clone(),group=w.pantryQA.group,views=[]
  try{
   for(const wide of [false,true]){
    if(wide){
     c.fov=55
     if(name==='home'){c.position.set(-390.67148,5.459,72.137909);c.lookAt(-393.152005,4.099,72.46501)}
     else{c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438)}
     c.updateProjectionMatrix();c.updateMatrixWorld()
    }
    views.push([false,true].map(v=>{
     group.visible=v;w.render()
     const {calls,triangles}=w.renderer.info.render
     return [calls,triangles]
    }))
   }
   return views
  }finally{group.visible=true;c.copy(old);c.updateMatrixWorld()}
 },name)
 for(const [a,b] of data)assert.deepEqual(a,b)
 log.push({name,paired:data})
}
