import {inventory} from '../character-animation/inventory.mjs'
import {tracks} from '../../../src/things/sitting-leaning-lying-poses/tracks.ts'
import {transfers} from '../../../src/things/sitting-leaning-lying-poses/transfers.ts'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function matrix(page,out,frame,n){
  const files=inventory(),rows=[]
  await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const source=walk.renderer.domElement
    canvas.width=source.width;canvas.height=source.height
    const backgrounds={}
    window.compareRest=t=>{
      const camera=walk.chase.camera
      const result=[]
      restCourt.fixture(false)
      for(const view of 'CWS'){
        camera.copy(original)
        if(view==='W'){camera.position.set(23,10,62);camera.lookAt(16,6.5,68)}
        if(view==='S'){camera.position.set(14.3,7.05,64.5);camera.lookAt(17.43,6.7,66.97)}
        camera.updateMatrixWorld()
        function read(on){
          restCourt.visible(on);walk.render()
          const {calls,triangles}=walk.info(),textures=walk.renderer.info.memory.textures
          ctx.drawImage(source,0,0)
          return {calls,triangles,textures,p:ctx.getImageData(0,0,canvas.width,canvas.height).data}
        }
        const a=read(true)
        // Refresh the empty exposure at both budget samples. Camera,
        // sunlight, traffic and the hidden fixture stay frozen between.
        if(t===0||t===2200||!backgrounds[view])backgrounds[view]=read(false)
        const b=backgrounds[view],c=read(true)
        const full=new Uint32Array(a.p.buffer),empty=new Uint32Array(b.p.buffer),restored=new Uint32Array(c.p.buffer)
        let pixels=0,max=0
        for(let k=0;k<full.length;k++){
          if(full[k]===restored[k]&&full[k]===empty[k])continue
          const i=k*4
          let x=false,y=false
          for(let j=i;j<i+3;j++){
            x||=a.p[j]!==b.p[j];y||=c.p[j]!==b.p[j]
            max=Math.max(max,Math.abs(a.p[j]-c.p[j]))
          }
          if(x!==y)throw Error('silhouette '+view)
          pixels+=Number(x)
        }
        const calls=a.calls-b.calls,triangles=a.triangles-b.triangles
        if(!pixels||max>2||calls<=0||triangles<=0||['calls','triangles','textures'].some(k=>a[k]!==c[k]))
          throw Error(JSON.stringify({view,pixels,max,calls,triangles,textures:[a.textures,c.textures]}))
        result.push({view,pixels,max,calls,triangles,textures:a.textures})
      }
      restCourt.fixture(true);camera.copy(original)
      return result
    }
    window.advanceRest=(from,to)=>{
      for(let i=Math.floor(from*.06)+1;i*1000/60<to;i++)restCourt.advanceTo(i*1000/60)
      return restCourt.advanceTo(to)
    }
  })
  if(n>=8){
    await page.evaluate(()=>restCourt.load('assets/student.glb'))
    for(const seed of [37,0,1,4294967294,4294967295]){
      const heads=await page.evaluate(seed=>[false,true].map(glance=>{
        restCourt.begin(2,seed&1,seed)
        advanceRest(-1,450)
        if(glance&&!restCourt.glance(450))throw Error('glance')
        return [450,1000,1600].map(t=>{restCourt.advanceTo(t);return restCourt.head()})
      }),seed)
      const delta=heads[1].map((x,i)=>x-heads[0][i])
      assert(Math.abs(delta[1]+Math.PI/18)<.00001&&!delta[0]&&!delta[2])
      console.log('glance',seed,delta)
    }
  }
  if(n===9)return
  for(const {name,path} of files){
    await page.evaluate(path=>restCourt.load(path),path)
    for(const {number:p,variant:v,hands} of [...tracks,...transfers]){
      const id=name+'-'+p+'-'+v
      const play=async capture=>{
        const record=await page.evaluate(({p,v,check})=>{
          restCourt.begin(p,v)
          let last=-1
          const samples=[],checks=[]
          for(const t of [0,250,450,1050,2200]){
            const row=advanceRest(last,t);last=t
            samples.push(row.sample)
            if(check.includes(t))checks.push({t,views:compareRest(t)})
          }
          return {samples,checks}
        },{p,v,check:!capture?[]:n===11?[0,250,450,1050,2200]:n===10?[0,2200]:name==='student'&&v===0?[250,450,1050,2200]:[]})
        if(capture&&(name==='student'||p===15&&!v||p===14&&!v))await frame(id,p===1&&!v?'CWSD':'S')
        const end=await page.evaluate(()=>{
          const gestures=['L','R'].map(side=>restCourt.gesture(side))
          const gaps=advanceRest(2200,2300).sample.gaps
          advanceRest(2300,2500)
          restCourt.leave(2500)
          const {events}=advanceRest(2500,4600)
          return {events,gestures,gaps,clean:restCourt.switchBody()}
        })
        return {...record,...end}
      }
      console.log('cast',id)
      const row=await play(true)
      assert(row.events.some(e=>e[0]==='supported')&&row.events.at(-1)[0]==='finished'&&row.clean,JSON.stringify(row.events))
      assert.deepEqual(row.gestures,[!(hands&1),!(hands&2)])
      for(const g of [...row.samples.at(-1).gaps,...row.gaps])assert(g>=-.002&&g<=.005,id+' '+g)
      assert.deepEqual({...row,checks:[]},await play(false))
      rows.push({id,...row})
    }
    writeFileSync(out+'/matrix.json',JSON.stringify(rows))
  }
  assert.equal(rows.length,files.length*37)
  console.log('Verified',rows.length,'twice')
}
