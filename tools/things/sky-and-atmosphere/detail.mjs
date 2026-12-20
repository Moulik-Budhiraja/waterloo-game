import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

// Compare the actual owner tiers first. If the geometry itself changes
// pixels, keep that failed comparison and hold L0 for the air-only pair.
export async function detail(page,out,output,fly){
  await page.exposeFunction('savePair',(id,png)=>{
    if(!/^[a-z0-9-]+$/.test(id))throw Error('Invalid view name')
    writeFileSync(resolve(out,id+'.png'),Buffer.from(png.split(',')[1],'base64'))
  })
  await page.evaluate(()=>{
    const q=walk.skyQA,gl=walk.renderer.getContext()
    const full=new Uint8Array(1280*720*4),test=full.slice()
    const read=buffer=>gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
    const compare=()=>{
      read(test)
      let max=0,pixels=0
      for(let i=0;i<test.length;i+=4){
        const d=Math.max(Math.abs(test[i]-full[i]),Math.abs(test[i+1]-full[i+1]),Math.abs(test[i+2]-full[i+2]))
        if(d>2)pixels++
        max=Math.max(max,d)
      }
      return {max,pixels}
    }
    window.copies=[]
    window.pair=(id,draw,mix=0,sheet)=>{
      const camera=q.camera??walk.chase.camera,eye=camera.clone()
      const tiers=mode=>{
        const g=mix===1?{}:q.geometry.select(mode)
        return {...g,sheet:mix>0?sheet.children.filter(o=>o.isMesh).map(o=>[o.geometry.id,o.count??1]):[]}
      }
      const paint=mode=>{
        q.mode(mode)
        camera.copy(eye)
        draw()
        return q.resources().bytes
      }
      const record={id,mix,position:eye.position.toArray(),rows:[]}
      const copy=name=>copies.push(savePair(id+'-'+name,snap()))
      try{
        const highest=tiers('full')
        const bytes=paint('full')
        read(full)
        record.rows.push({mode:'full',bytes,...highest})
        copy('full')
        for(const mode of ['automatic','constrained']){
          const bytes=paint(mode)
          record.rows.push({mode,bytes,kept:compare()})
        }
        for(const row of record.rows.slice(1)){
          Object.assign(row,tiers(row.mode))
          paint(row.mode)
          row.native=compare()
          if(row.mode==='automatic')copy('native')
        }
        record.gl=gl.getError()
        return record
      }finally{
        q.geometry.restore()
        camera.copy(eye)
        paint('automatic')
      }
    }
  })
  function assess(id,pairs){
    output(id,{pairs})
    for(const {id,rows,gl} of pairs){
      console.log('detail',id,rows.slice(1).map(r=>[r.native.max,r.native.pixels,r.kept.max]))
      assert.equal(gl,0)
      for(const row of rows.slice(1)){
        assert.ok(row.bytes<rows[0].bytes)
        assert.ok(row.kept.max<=2,'Air mismatch at '+id)
      }
    }
  }
  const views=[]
  for(const pose of ['near','wide','zenith','west','top']){
    views.push(await page.evaluate(async pose=>{
      await set(pose,pose==='west'?1130:780)
      walk.render()
      const row=pair(pose,walk.render)
      await Promise.all(copies.splice(0))
      return row
    },pose))
  }
  assess('fixed-geometry',views)
  if(!fly)return
  for(const short of [true,false]){
    const pairs=await page.evaluate(async short=>{
      const q=walk.skyQA,cam=walk.chase.camera,poses=[]
      q.dispose()
      walk.waterloo.set({sky:'Clear',minute:780},true,false)
      await walk.go(57.8,58.1,1.438,-.18)
      walk.update(0,true);walk.render()
      const source=cam.position.clone()
      const dest=short?{x:46.24,z:44.16,yaw:.644,pitch:.19}:{x:246.28,z:-244.24,yaw:-1.15,pitch:.19}
      const height=short?202:427.004518782286
      const base=source.y,land=short?7.782365:9.635245
      let prior=0,phase='up',i=0,lastMix=0,error=''
      const targets=()=>phase==='up'?[base,base+8.5,base+17,base+44.5,base+72,(base+72+height)/2,height]:
        phase==='down'?[(land+72+height)/2,land+72,land+44.5,land+17,land+8.5,land+.3]:[.5,1]
      q.record.flight=(mix,redraw,sheet)=>{
        if(error||phase==='done')return
        const y=cam.position.y
        const value=phase==='across'?(cam.position.x-57.8)/(dest.x-57.8):y
        const hit=phase==='down'?value<=targets()[i]+.2:value>=targets()[i]-.00001
        const handoff=(mix>0)!==(lastMix>0)||(mix===1)!==(lastMix===1)
        lastMix=mix
        if(!hit&&!handoff)return
        try{
          const id=(short?'short':'long')+'-'+String(prior++).padStart(2,'0')+'-'+phase
          poses.push(pair(id,redraw,mix,sheet))
          if(hit&&++i===targets().length){
            phase=phase==='up'?'across':phase==='across'?'down':'done'
            i=0
          }
        }catch(e){error=String(e)}
      }
      try{await walk.travel(0,{label:'test',...dest})}finally{q.record.flight=undefined}
      await Promise.all(copies.splice(0))
      if(error)throw Error(error)
      return poses
    },short)
    assess(short?'short-geometry':'long-geometry',pairs)
    assert.ok(pairs.length>=14)
  }
}
