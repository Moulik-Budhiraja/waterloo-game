import {Scene,HemisphereLight,DirectionalLight,Color,type WebGLRenderer,type PerspectiveCamera} from 'three'
import type {Motors} from '../../motors.ts'
import {shells} from './models.ts'

// No approved reduced selectors in the compatibility catalogue. Refuse a
// distant box as a replacement for a named, independently changed shell.
export function select(body:number,request:'full'|'reduced'|'flight'){
  const shell=shells[body]
  if(!shell)throw Error('Unknown shell')
  return {request,path:shell.path,level:'full'}
}
export function compare(renderer:WebGLRenderer,draw:(mode:'full'|'reduced'|'flight')=>void){
  const gl=renderer.getContext()
  function frame(mode:'full'|'reduced'|'flight'){
    draw(mode)
    const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    if(pixels.length!==960*600*4||!pixels.some((v,i)=>i%4!==3&&v))throw Error('Empty or wrong size')
    return pixels
  }
  const a=frame('full')
  return (['reduced','flight'] as const).map(mode=>{
    const b=frame(mode)
    let max=0,changed=0
    for(let i=0;i<a.length;i+=4){
      const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      max=Math.max(max,d)
      if(d)changed++
    }
    return {mode,max,changed,pixels:a.length/4}
  })
}

// Borrow the real shell and glazing materials on isolated instances. Keep
// the matrix, camera, wetness, lights and masks fixed across the three draws.
export function isolated(renderer:WebGLRenderer,camera:PerspectiveCamera,m:Motors,body:number,broken:boolean){
  const scene=new Scene(),sun=new DirectionalLight(0xffffff,2)
  scene.background=new Color(0x747474)
  sun.position.set(-4,8,3)
  scene.add(sun,new HemisphereLight(0xffffff,0xaaaaaa,1.6))
  const pose=[...m.map.around(257.45,-246.19,1)].find(c=>c.parking?.key==='257.45/-246.19/1')!.matrix
  const bodies=[m.bins[body],m.panes[body]].map(mesh=>{
    const copy=mesh.clone()
    copy.geometry=mesh.geometry.clone()
    copy.count=1
    copy.setMatrixAt(0,pose)
    if(copy.instanceColor)copy.setColorAt(0,new Color(0xeaeaea))
    copy.geometry.getAttribute('_condition').setXYZW(0,broken?-1:0,0,broken?1:0,0)
    scene.add(copy)
    return copy
  })
  try{
    const pairs=compare(renderer,mode=>{
      if(select(body,mode).level!=='full')throw Error('Unexpected reduced geometry')
      renderer.render(scene,camera)
    })
    return {pairs,frame:renderer.domElement.toDataURL('image/jpeg',.94)}
  }finally{for(const b of bodies){b.geometry.dispose();b.dispose()}}
}
