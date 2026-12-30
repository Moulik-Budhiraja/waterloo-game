import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function flight(page,stage,out){
  await page.evaluate(async()=>{
    await walk.go(505.5,-601.5,-1.074,-.08)
    walk.chase.distance=2.7;walk.chase.place(-1.074,-.08);walk.update(0,true)
    await storefrontQA.ready()
    storefrontQA.snapDoor(0);storefrontQA.refresh()
  })
  if(stage==='day'){
    const stress=await page.evaluate(()=>storefrontQA.stress())
    writeFileSync(resolve(out,'stress.json'),JSON.stringify(stress,null,2))
  }
  const rows=[],poses=['C','W','left','right','I','H','F1','F2','F3']
  for(const damaged of [false,true]){
    if(damaged)await page.evaluate(()=>{
      storefrontQA.condition('bay3',{state:'missing'});storefrontQA.snapDoor(.5);storefrontQA.refresh()
    })
    for(const [step,view] of [...poses,...poses.toReversed()].entries()){
      const row=await page.evaluate(({view,time})=>{
        const q=storefrontQA,c=walk.chase.camera,save=c.clone(),gl=walk.renderer.getContext()
        const l=walk.plan.layouts.find(l=>l.b.id===2100280106),e=l.edges[0]
        const at=(u,h,v)=>[e.x+Math.cos(e.yaw)*u+Math.sin(e.yaw)*v,l.b.base+h,e.z-Math.sin(e.yaw)*u+Math.cos(e.yaw)*v]
        if(view==='W'||view==='H'){
          c.position.set(...(view==='W'?[498,19,-594]:[475,57,-585]))
          c.lookAt(510,15.65,-601);c.fov=72
        }else if(view.startsWith('F')){
          c.position.set(505.5,({F1:32.01423,F2:87.01423,F3:202})[view],-601.5)
          c.rotation.set(-Math.PI/2,-1.074,0,'YXZ')
        }else if(view!=='C'){
          c.position.set(...(view==='I'?at(0,1.6,-1.7):at(view==='left'?-7:2,2,2)))
          c.lookAt(...(view==='I'?at(-1,1.5,.053):at(-3.35,3.42,.7)));c.fov=72
        }
        c.updateProjectionMatrix();c.updateMatrixWorld(true)
        function read(){
          const pixels=new Uint8Array(960*540*4)
          walk.render();gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          return pixels
        }
        const samples=[],pixel=new Uint8Array(4)
        if(time)for(let i=0;i<3;i++)for(const level of i===1?[1,0]:[0,1]){
          q.forceLevel(level)
          const times=[]
          for(let k=-5;k<20;k++){
            const start=performance.now()
            walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            if(k>=0)times.push(performance.now()-start)
          }
          times.sort((a,b)=>a-b)
          const {calls,triangles}=walk.info()
          samples.push({i,level,median:times[9],p95:times[18],calls,triangles,times})
        }
        q.forceLevel(0);walk.render()
        const full=read()
        function compare(a){
          let peak=0,diff=0
          for(let i=0;i<a.length;i++)if(a[i]!==full[i]){diff++;peak=Math.max(peak,Math.abs(a[i]-full[i]))}
          return {peak,diff}
        }
        const stable=compare(read())
        q.forceLevel();const chosen=read(),auto=compare(chosen)
        q.forceLevel(1);const small=read(),reduced=compare(small),stats=q.overlap()
        const mesh=walk.arch.live.get(l).group.children.find(o=>o.material===walk.arch.shopGlass.material)
        mesh.visible=false
        const hidden=read(),coverage=compare(hidden)
        const covered=(data,i)=>data[i]!==hidden[i]||data[i+1]!==hidden[i+1]||data[i+2]!==hidden[i+2]
        let flipped=0
        for(let i=0;i<full.length;i+=4)if(covered(full,i)!==covered(small,i)||covered(full,i)!==covered(chosen,i))flipped++
        const error=full.slice()
        error[0]+=error[0]<253?3:-3
        if(compare(error).peak!==3)throw Error('Channel comparator')
        error.set(hidden.subarray(0,4))
        if(!covered(full,0))error[0]^=1
        if(covered(error,0)===covered(full,0))throw Error('Coverage comparator')
        mesh.visible=true;read()
        const image=gl.canvas.toDataURL()
        const row={stable,auto,flipped,reduced,stats,coverage,samples,image,matrix:c.matrixWorld.toArray(),state:q.inspect()}
        q.forceLevel();c.copy(save);c.updateMatrixWorld(true)
        return row
      },{view,time:!damaged&&step<9&&['C','W','H'].includes(view)})
      const {image,...data}=row
      writeFileSync(resolve(out,[stage,Number(damaged),step,view].join('-')+'.png'),Buffer.from(image.split(',')[1],'base64'))
      rows.push({step,damaged,view,...data})
      writeFileSync(resolve(out,stage+'-flight.json'),JSON.stringify(rows))
      console.log(stage,damaged,step,view,row.stable,row.auto,row.reduced,row.coverage)
      assert(row.state.room&&row.stats.some(r=>r.id===2100280106&&r.actual<r.bytes[0]))
    }
  }
  await page.evaluate(()=>{storefrontQA.restore();storefrontQA.reset();storefrontQA.refresh()})
  assert(rows.every(r=>!r.stable.diff&&!r.flipped&&r.auto.peak<=2&&r.reduced.peak<=2))
  assert(rows.some(r=>r.view==='W'&&r.coverage.diff))
}
