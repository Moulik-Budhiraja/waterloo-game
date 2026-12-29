import {ref} from './things/localized-text-system/index.ts'
import {copy,phrase} from './things/localized-text-system/screen.ts'
import {display} from './things/localized-text-system/displays.ts'
import {label as words,relabel} from './things/localized-text-system/city.ts'
// The screen is a physical surface in the room. Allocate the projection
// only when the player starts it and stop repainting outside the room.
import * as T from 'three'
import {local,type Pt} from './geo.ts'
import {talk} from './public-lecture.ts'
import {opticsLecture} from './optics-lesson.ts'
import {roller} from './lecture-screen.ts'
import type {Room} from './room.ts'

const gold='#fecf48',blue='#7fcdff',white='#f8f3e9',quiet='#adbac5'
const tau=2*Math.PI
export function present(g:CanvasRenderingContext2D,n:number,time:number){
  const lines=(p:Pt[],color:string,w=3,fill=false)=>{
    g.beginPath()
    for(const [x,y] of p)g.lineTo(x,y)
    if(fill){g.fillStyle=color;g.fill()}
    else{g.strokeStyle=color;g.lineWidth=w;g.stroke()}
  }
  const dot=(x:number,y:number,rad:number,c:string)=>{
    g.beginPath();g.arc(x,y,rad,0,tau);g.fillStyle=c;g.fill()
  }
  const text=(s:string,x:number,y:number,size:number,c=white)=>{
    g.font='bold '+size+'px Arial';g.fillStyle=c;g.fillText(s,x,y)
  }
  g.fillStyle='#152331';g.fillRect(0,0,1024,544)
  g.lineCap='round';g.lineJoin='round'
  for(let i=0;i<4;i++){
    const x=i*20,y=0
    lines([[x,0],[x+21,y],[x+21,y+9],[x,9]],['#fff0a1','#ffde67','#ffc228','#ffa508'][i],1,true)
  }
  text([copy('display.lecture.patterns-in-sound'),copy('display.lecture.the-geometry-of-waves'),copy('display.lecture.a-triangle-inside-a-triangle')][n],51,74,48)
  text(phrase(ref('display.lecture.number',{slide:n+1})),847,66,25,quiet)
  if(n===0){
    const a=time*1.73
    // Fourier synthesis of a square wave. Left turns trace the sample
    // shown at the start of the scrolling graph on the right.
    let x=220,y=299
    for(let k=1;k<13;k+=2){
      const rad=112/k,X=x+rad*Math.cos(k*a),Y=y-rad*Math.sin(k*a)
      g.beginPath();g.arc(x,y,rad,0,tau);g.lineWidth=2.4;g.strokeStyle='#496072';g.stroke()
      lines([[x,y],[X,Y]],k===1?white:blue,3)
      dot(x,y,4,white);x=X;y=Y
    }
    lines([[x,y],[459,y]],'#6b899c',2)
    lines([[459,124],[459,439]],quiet,1.4)
    lines([[441,299],[974,299]],quiet,1.4)
    const points:Pt[]=[]
    for(let j=0;j<=500;j++){
      let z=0
      for(let k=1;k<13;k+=2)z+=112/k*Math.sin(k*(a-j*.018))
      points.push([459+j,299-z])
    }
    lines(points,gold,4);dot(459,y,6.5,gold)
    text(copy('display.lecture.odd-harmonics'),120,490,28,blue)
    text(copy('display.lecture.sum-of-six-sine-waves'),554,490,28,gold)
  }else if(n===1){
    const x0=66,y0=105
    for(let i=0;i<9;i++){
      const points:Pt[]=[]
      const y=y0+25*i
      for(let j=0;j<=300;j++){
        const d=900*j/300
        points.push([x0+d,y+94+69*Math.sin(time*2.1-i*.363)*Math.sin(tau*j*2/300)])
      }
      lines(points,i===0?white:i===8?gold:blue,3)
    }
    for(let j=0;j<5;j++)dot(x0+j*225,199,6,gold)
    text(copy('display.lecture.standing-waves'),48,493,29)
    text(copy('display.lecture.four-loops-and-five-nodes'),521,493,28,quiet)
  }else{
    function sierpinski(x:number,y:number,w:number,k:number){
      const h=.8660254*w
      if(!k){lines([[x,y],[x+w*.5,y-h],[x+w,y]],gold,1,true);return}
      sierpinski(x,y,w/2,k-1);sierpinski(x+w*.5,y,w/2,k-1)
      sierpinski(x+w*.25,y-h*.5,w/2,k-1)
    }
    for(let i=0;i<3;i++){
      const k=Math.floor(time*.75+i*2)%7
      sierpinski(45+326*i,413,275,k)
      text(String(3**k),143+326*i,488,34,white)
    }
  }
}

type Display=[x:number,z:number,yaw:number,y?:number]
export function presentation(r:Room,x:number,z:number,a:number,w:number,y:number,h:number,control?:Pt,height=0,mirror?:Pt,satellites:Display[]=[],options?:{retract?:boolean,output?:{available:boolean,sync?:()=>void}}){
  const displays:Display[]=[[x,z,a],...satellites]
  if(mirror)displays.push([mirror[0],mirror[1],a])
  for(const [x,z,a,elevation=y] of displays)r.screens.push({x,z,y:elevation,a,w,h})
  const physics=r.l.b.ref==='PI',optics=r.l.b.ref==='OPT'
  const p=control??local(x,z,a,0,1.241)
  const [u,v]=r.world(...p)
  let slide=-1,start=0,stamp=-1
  const surfaces:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[]
  let ctx:CanvasRenderingContext2D|undefined,move:ReturnType<typeof roller>|undefined
  const output=options?.output
  if(output)output.sync=()=>{for(const surface of surfaces)surface.visible=output.available&&slide!==-1}
  const action=r.activity.interact(u,r.y+height,v,words('lecture.action.start-presentation'),note=>{
    if(output&&!output.available)return
    slide=(slide+2)%4-1
    relabel(action,slide===-1?words('lecture.action.start-presentation'):slide===2?words('lecture.action.end-presentation'):words('lecture.action.next-slide'))
    note(slide===-1?392:659,.032,.21,0)
    if(!surfaces.length&&typeof document!=='undefined'){
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=544
      ctx=canvas.getContext('2d',{alpha:false})!
      const texture=new T.CanvasTexture(canvas)
      display(texture,()=>{if(slide>=0&&stamp>=0)draw(stamp)})
      texture.colorSpace=T.SRGBColorSpace
      texture.anisotropy=4
      const material=new T.MeshBasicMaterial({map:texture}),geometry=new T.PlaneGeometry(w-.07,h-.07)
      for(const [x,z,a,elevation=y] of displays){
        const surface=new T.Mesh(geometry,material)
        const [X,Z]=local(x,z,a,0,.118)
        surface.position.set(X,elevation,Z)
        surface.rotation.y=a
        r.group.add(surface)
        surfaces.push(surface)
      }
      if(options?.retract)move=roller(r,surfaces)
      r.cleanup.push(()=>{texture.dispose();material.dispose();geometry.dispose()})
    }
    if(!move)for(const surface of surfaces)surface.visible=slide!==-1
    start=-1;stamp=-1
  },2.211)
  action.repeat=true
  r.activity.animate((dt,player)=>{
    move?.(dt,slide!==-1)
    if(slide<0||!ctx||!surfaces.length||Math.hypot(player.x-u,player.z-v)>42)return
    if(start===-1)start=player.elapsed
    const t=player.elapsed-start
    if(t-stamp<1/(physics||optics?22:slide===2?3:14))return
    stamp=t;draw(t)
  })
  function draw(t:number){
    if(!ctx)return
    if(physics)talk(ctx,slide,t)
    else if(optics)opticsLecture(ctx,slide,t,(w-.07)/(h-.07))
    else present(ctx,slide,t)
    surfaces[0].material.map!.needsUpdate=true
  }
}
