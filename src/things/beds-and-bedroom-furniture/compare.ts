import * as T from 'three'

// The two proxy levels are ineligible until they pass the same paired sweep.
export function compare(renderer:T.WebGLRenderer,scene:T.Scene,camera:(view:string)=>T.PerspectiveCamera,eligible:boolean[]){
 const pane=new T.Mesh(new T.PlaneGeometry(6,2.5),new T.MeshStandardMaterial({transparent:true,opacity:.12,depthWrite:false}))
 pane.position.set(0,1.25,1.5);scene.add(pane)
 const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
 const left=new Uint32Array(a.buffer),right=new Uint32Array(b.buffer)
 const images:Record<string,string>={},pairs=[]
 try{
   for(let k=-3;k<=80;k++){
     const view=k===-3?'normal':k===-2?'wide':k===-1?'window':'flight'
     const c=camera(view==='window'?'wide':view)
     if(k>=0){
       const dy=3*Math.min(k,80-k)
       c.position.set(0,2+dy,4+dy);c.lookAt(0,.7,0)
     }
     pane.visible=view==='window'
     const level=eligible.lastIndexOf(true)
     if(level!==0)throw Error('Load the eligible proxy for comparison')
     function render(dst:Uint8Array){
       renderer.render(scene,c)
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,dst)
     }
     render(a);render(b)
     let peak=0
     for(let i=0;i<left.length;i++)if(left[i]!==right[i]){
       for(let j=i*4;j<i*4+3;j++)peak=Math.max(peak,Math.abs(a[j]-b[j]))
     }
     if(k<0||[0,1,10,40,79,80].includes(k))images[view+k]=renderer.domElement.toDataURL('image/jpeg',.91)
     pairs.push({view,ms:k<0?100:k*100,eye:c.position.toArray(),level,peak})
   }
   return {pairs,images,error:gl.getError()}
 }finally{scene.remove(pane);pane.geometry.dispose();pane.material.dispose()}
}
