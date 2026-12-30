import {writeFileSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
export async function frames({page,mode,out,report,save}){
 for(const kind of ['control','lined','lace','vertical','venetian','roller','flag','foil']){
  if(kind==='lined')await page.evaluate(()=>windowLab.prepare())
  if(kind!=='control')await page.evaluate(async k=>{
   await windowLab.stage(k)
   if(!['flag','foil'].includes(k))await windowLab.act('force',1)
  },kind)
  const steps=Array.from({length:21},(_,i)=>i)
  const poses=['H','HW','HD','HF',...kind==='control'?[]:steps.concat([...steps].reverse())]
  for(const [i,k] of poses.entries()){
   const name=mode+'-'+kind+'-'+(typeof k==='string'?k:'flight'+(i-4))
   const {png,failures,...r}=await page.evaluate(({k,kind})=>{
    const w=walk,c=w.chase.camera,old=c.clone(),avatar=w.avatar.model.visible,lab=windowLab
    const target=pose(k)
    c.copy(target);c.updateMatrixWorld();w.avatar.model.visible=k==='H'&&avatar
    const canvas=w.renderer.domElement,gl=w.renderer.getContext()
    const read=()=>{
     w.render()
     const buf=new Uint8Array(canvas.width*canvas.height*4)
     gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,buf)
     return buf
    }
    const cost=()=>{const {calls,triangles}=w.info();return [calls,triangles]}
    const control=kind==='control'
    w.render()
    const a=read(),full=cost(),png=canvas.toDataURL().split(',')[1]
    let mask=0,peak=0,changed=0,flips=0,off
    const failures=[]
    if(!control){
     lab.visible(false)
     off=read()
     for(let i=0;i<a.length;i+=4)if(a[i]!==off[i]||a[i+1]!==off[i+1]||a[i+2]!==off[i+2])mask++
     lab.visible(true)
    }
    const costs=[]
    for(const mode of ['auto','constrained']){
     if(!control)lab.detail(mode)
     const b=read()
     costs.push(cost())
     for(let i=0;i<a.length;i++)if(a[i]!==b[i]){peak=Math.max(peak,Math.abs(a[i]-b[i]));changed++}
     if(off)for(let i=0;i<a.length;i+=4){
      const visible=v=>v[i]!==off[i]||v[i+1]!==off[i+1]||v[i+2]!==off[i+2]
      if(visible(a)!==visible(b))flips++
     }
     if(changed){
      const delta=document.createElement('canvas')
      delta.width=canvas.width;delta.height=canvas.height
      const g=delta.getContext('2d'),image=g.createImageData(delta.width,delta.height)
      for(let i=0;i<a.length;i++){
       const row=Math.floor(i/(4*canvas.width))
       image.data[i+(canvas.height-1-2*row)*4*canvas.width]=i%4===3?255:Math.abs(a[i]-b[i])
      }
      g.putImageData(image,0,0)
      failures.push([mode,canvas.toDataURL().split(',')[1],delta.toDataURL().split(',')[1]])
     }
     if(!control)lab.detail('full')
    }
    c.copy(old);c.updateMatrixWorld();w.avatar.model.visible=avatar
    return {png,mask,peak,changed,flips,full,costs,failures,prepared:!!window.lease}
   },{k,kind})
   report[name]=r
   writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
   for(const [mode,image,delta] of failures){
    writeFileSync(join(out,name+'-'+mode+'.png'),Buffer.from(image,'base64'))
    writeFileSync(join(out,name+'-'+mode+'-delta.png'),Buffer.from(delta,'base64'))
   }
   if(!r.changed){
    for(const suffix of ['auto','constrained'])copyFileSync(join(out,name+'.png'),join(out,name+'-'+suffix+'.png'))
    copyFileSync(join(out,'zero.png'),join(out,name+'-delta.png'))
   }
   if(i<4||r.changed)console.log(name,r)
  }
  save()
 }
 await page.evaluate(()=>{windowLab.reset();window.lease?.release()})
}
