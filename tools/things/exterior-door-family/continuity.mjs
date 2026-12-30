import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

export async function continuity({visit,visits,run,call,include,output,dir}){
  const inputs=[{stock:'wood'},{stock:'sectional'},{stock:'lobby'},{stock:'shop',legacy:true},null]
  for(const i of [4,0,1,2,3]){
    const v=visits[i],name=v[0]
    if(!include(name))continue
    await visit(i)
    const census=await call('census')
    console.log(name,census)
    output(name+'-live',census)
    assert.deepEqual(census.failures,[])
    if(i===3)assert(census.rows.some(r=>r.key.includes(String(v[1]))))
    if(inputs[i])await visit(i,inputs[i])
    if(i===1){
      const peak=await run(()=>exteriorDoorsQA.peak(walk.renderer))
      output('peak',peak)
      console.log('peak',peak)
    }
    const rows=[]
    for(const state of [0,1,2]){
      if(i!==4){
        await call('snap',state===1?.5:0)
        if(state===2){
          const hit=await call('part',i===1?'joint-2':'main',['leaf','skin','pane','pane'][i])
          console.log(name,hit)
          assert.equal(hit?.status,'committed')
        }
      }
      for(const view of ['chase','wide','flight','flight','wide','chase']){
        const label=name+'-'+state+'-'+rows.length+'-'+view
        const row=await run(({v,view,cost})=>{
          const [,id,,,yaw,,x,z]=v,l=walk.plan.layouts.find(l=>l.b.id===id)
          const cam=walk.chase.camera,copy=cam.clone(),gl=walk.renderer.getContext(),qa=exteriorDoorsQA
          const pixel=new Uint8Array(4)
          function draw(){
            const start=performance.now()
            walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            const ms=performance.now()-start,{calls,triangles}=walk.info()
            if(gl.isContextLost())throw Error('Lost renderer')
            return {calls,triangles,ms}
          }
          function frame(){
            const bytes=new Uint8Array(960*540*4)
            gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
            return bytes
          }
          try{
            if(view==='wide'){cam.position.set(x+12*Math.sin(yaw),l.b.base+5,z+12*Math.cos(yaw));cam.lookAt(x,l.b.base+1.2,z)}
            if(view==='flight'){cam.position.set(x,202,z);cam.rotation.set(-Math.PI/2,yaw,0,'YXZ')}
            cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
            qa.forceLevel(true);draw();const full=draw(),a=frame()
            const saved=qa.forceLevel(false),selected=draw(),b=frame()
            let max=0,diff=0
            for(let k=0;k<a.length;k++){max=Math.max(max,Math.abs(a[k]-b[k]));diff+=+(a[k]!==b[k])}
            const image=walk.renderer.domElement.toDataURL('image/jpeg',.92)
            const pairs=[]
            let batches,mask=0
            if(id!==43250619){
              batches=qa.pairedCost(false);draw()
              const c=frame()
              for(let k=0;k<c.length;k+=4)if(c[k]!==a[k]||c[k+1]!==a[k+1]||c[k+2]!==a[k+2])mask++
              qa.pairedCost(true)
              function sample(on){qa.pairedCost(on);return draw()}
              if(cost)for(let j=-5;j<20;j++){
                const pair=j%2?[sample(true),sample(false)].reverse():[sample(false),sample(true)]
                if(j>=0)pairs.push(pair)
              }
            }
            return {full,selected,max,diff,saved,image,pairs,batches,mask}
          }finally{if(id!==43250619)qa.pairedCost(true);cam.copy(copy);cam.updateMatrixWorld(true)}
        },{v,view,cost:i===1&&include('cost')&&rows.length%6<3})
        const {image,...stats}=row
        writeFileSync(dir+'/'+label+'.jpg',Buffer.from(image.split(',')[1],'base64'))
        rows.push({label,...stats});output(name,rows)
        console.log(label,row.max,row.saved,row.mask,row.pairs.length)
        const withinLimit=delta=>delta<=2
        assert(!withinLimit(3)&&withinLimit(row.max))
        if(i<3&&state===0&&view==='wide')assert(row.saved>0&&row.mask>0)
      }
    }
    await call('restore');await call('restore')
    const end=await call('registrations')
    if(inputs[i])assert.equal(end.banks+end.bodies+end.kit,0)
  }
}
