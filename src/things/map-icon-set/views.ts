import type {Hud} from '../../hud.ts'
import type {Box,MapView} from './index.ts'

type Pose=NonNullable<Hud['mapPose']>
function box(x:number,y:number,rx:number,ry=rx):Box{
  return {x:x-rx,y:y-ry,width:2*rx,height:2*ry}
}

export function radar(hud:Hud,player:Pose,side:number):MapView{
  const {yaw,x,z}=player,scale=side/hud.mapProjection.radarWidth,c=side/2
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  function project(e:number,s:number){
    return {x:c+scale*((e-x)*cos-(s-z)*sin),y:c+scale*((e-x)*sin+(s-z)*cos)}
  }
  const exclusions=[box(c,c,.08*side),box(c+91*scale*sin,c-91*scale*cos,.05*side)]
  const g=hud.mini.getContext('2d')!
  g.save()
  g.font='700 13px Inter,sans-serif'
  g.textAlign='center'
  g.textBaseline='middle'
  for(const {p,text} of hud.labels){
    const distance=Math.hypot(p[0]-x,p[1]-z)
    if(distance<16||distance>97)continue
    const at=project(...p),m=g.measureText(text)
    // Hud strokes both sides of each character with a three-unit pen.
    const extent=(a:number,b:number)=>Math.max(16,(Math.max(a,b)+1.5)*scale)
    exclusions.push(box(at.x,at.y,extent(m.actualBoundingBoxLeft,m.actualBoundingBoxRight),
      extent(m.actualBoundingBoxAscent,m.actualBoundingBoxDescent)))
  }
  g.restore()
  return {width:side,height:side,player,clip:'circle',project,exclusions}
}

export function chart(hud:Hud,player:Pose,r:DOMRect):MapView{
  const {width,height}=r,{east,south,width:span}=hud.mapProjection
  function project(x:number,z:number){
    return {x:(.5+(x-east)/span)*width,y:(.5+(z-south)/span)*height}
  }
  const at=project(player.x,player.z)
  // Bound the rotated arrow including the rounded stroke at high DPR.
  const f=hud.full.width/span
  const unit=width/span*Math.min(12,Math.max(.7,1.18*Math.min(2,devicePixelRatio)/f))
  const exclusions=[box(at.x,at.y,Math.max(20,(Math.SQRT2*10+1.2)*unit))]
  for(const node of document.querySelectorAll<HTMLElement>(
    '#chart [data-place],#chart .ui-cursor,#pin,#scale,#credit,#resume,#travel,#place')){
    const b=node.getBoundingClientRect()
    if(!b.width||!b.height||getComputedStyle(node).visibility!=='visible')continue
    const gap=node.classList.contains('ui-cursor')?1:0
    const x=b.left-r.left,y=b.top-r.top
    exclusions.push({x:x-gap,y:y-gap,width:b.width+2*gap,height:b.height+2*gap})
    if(node.id==='pin'){
      const tx=width*parseFloat(node.style.left)/100,ty=height*parseFloat(node.style.top)/100
      const cx=x+b.width/2,cy=y+b.height/2
      // The extended stem is a ten-pixel wide triangle from head to tip.
      if(Number.isFinite(tx)&&Number.isFinite(ty))exclusions.push({
        x:Math.min(tx,cx)-5,y:Math.min(ty,cy)-5,width:Math.abs(tx-cx)+10,height:Math.abs(ty-cy)+10})
    }
  }
  return {width,height,player,clip:'rect',project,exclusions}
}
