import {interior} from './things/door-handling/mounts.ts'
import * as T from 'three'
import {ink,ivory,silver} from './furniture.ts'
import {clamp,local,smooth} from './geo.ts'
import {Batch,PAINT,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

export interface SwingDoor {
  name?:string
  style?:'glass'|'timber'|'grid'|'panel'
  color?:number
  height?:number
  base?:number
  // Omit for a pair. Positive hinge pivots about the right jamb.
  hinge?:1|-1
  // Positive swing opens toward local +z.
  swing?:1|-1
}

const hardware=new T.MeshStandardMaterial({vertexColors:true,roughness:.67})
const glass=new T.MeshStandardMaterial({color:0xb9cbc9,transparent:true,opacity:.213,
  side:T.DoubleSide,roughness:.17,depthWrite:false})

// The survey supplies the clear opening between the jambs. Each mesh
// pivots about its own frame edge and travels into an empty return.
// The door owner supplies the moving colliders while bound.
export function swingDoors(r:Room,x:number,z:number,a:number,w:number,options:SwingDoor={}){
  const {height:h=2.25,base=0,style='glass',swing=1,hinge,name='Interior doors'}=options
  const opaque=style==='timber'||style==='panel',grid=style==='grid'
  const color=options.color??(opaque?0xba8349:0x595858),frame=style==='timber'?0x342c29:color
  const [u,v]=r.world(x,z),yaw=r.yaw+a,y=r.y+base
  const jamb=.064,leafWidth=hinge?w:w/2
  r.m.frame(x,base,z,a,()=>{
    r.m.box(0,h+.034,0,w+jamb*2,.074,.146,frame,STEEL)
    for(const s of [-1,1]){
      const p=s*(w+jamb)*.5
      r.m.box(p,h*.5,0,jamb,h,.138,frame,STEEL)
      r.barriers.box(...local(u,v,yaw,p,0),jamb,.138,yaw,y-.118,h+.137,true,r.l)
    }
  })
  r.sight.box(u,v,w+jamb*2,.154,yaw,y+h-.072,.143,true,r.l)
  const leaves=(hinge?[hinge]:[-1,1]).map(side=>{
    const b=new Batch(),height=h-.038,width=leafWidth-.008
    const wide=grid?.126:.063,middle=-side*leafWidth*.5
    b.frame(middle,.026,0,0,()=>{
      if(opaque){
        b.box(0,height*.5,0,width,height,.052,color,style==='timber'?WOOD:PAINT)
        b.box(0,.1,0,width-.013,.2,.06,silver,STEEL)
        for(const s of [-1,1]){
          b.box(-side*width*.322,1.02,s*.041,.061,.176,.046,silver,STEEL)
          b.box(-side*width*.244,.996,s*.071,.17,.037,.043,silver,STEEL)
        }
        if(style==='timber'){
          b.box(0,1.563,0,.228,.307,.056,ivory)
          for(let j=0;j<6;j++)b.box(0,1.65-j*.033,0,.174,j?.008:.026,.058,j?0x656973:0x1c8487)
        }
      }else{
        for(const s of [-1,1]){
          const edge=s*(width-wide)/2
          b.box(edge,height*.5,0,wide,height,.067,color,STEEL)
        }
        const rail=(p:number,H:number)=>b.box(0,p,0,width-wide*1.97,H,.064,color,STEEL)
        const cap=grid?.273:.165
        rail(cap*.5,cap);rail(height-cap*.5,cap)
        if(grid){rail(.839,.084);rail(1.394,.085)}
        else rail(.914,.137)
        for(const s of [-1,1]){
          const handle=-side*(width*.5-wide*.56)
          b.box(handle,.934,s*.041,.064,.437,.02,silver,STEEL)
          b.post(handle,.849,s*.089,.265,.018,silver,7,.018,STEEL)
          for(const k of [.865,1.097])b.box(handle,k,s*.065,.029,.033,.059,silver,STEEL)
        }
        if(grid){
          b.box(0,1.014,0,width-wide*1.983,.039,.013,0x879392,STEEL)
          if(side<0){
            b.box(.083,1.177,0,.195,.206,.009,ivory)
            b.box(.083,1.185,0,.131,.121,.016,0x2257a1)
          }
        }else b.box(0,.943,.061,width*.716,.038,.054,silver,STEEL)
      }
      for(const j of [.212,height*.5,height-.143])b.post(side*(width/2-.014),j,.037,.122,.016,ink,6)
    })
    const leaf=b.mesh(hardware,false)
    if(!opaque){
      const pane=new T.Mesh(new T.PlaneGeometry(width-.057,height-.073),glass)
      pane.position.set(middle,height*.5+.026,0)
      leaf.add(pane)
    }
    const [X,Z]=local(x,z,a,side*w*.5,0)
    leaf.position.set(X,base,Z)
    leaf.rotation.y=a
    leaf.name=name+(side<0?' · left':' · right')
    leaf.userData.swingLeaf={middle,width,height,depth:opaque?.052:.067}
    r.group.add(leaf)
    return {leaf,side}
  })
  const mount=interior(r,x,z,a,base,w,h,swing,style,leaves)
  let phase=0
  r.activity.animate((dt,p)=>{
    if(mount.live||!Number.isFinite(p?.x))return
    const [across,along]=local(0,0,-yaw,p.x-u,p.z-v)
    const distance=Math.abs(along),end=Math.abs(across)-w*.5
    const nearby=Math.abs(p.y-y)<1.75&&end<.711
    const behind=along*Math.cos(p.heading-yaw)<0
    // Allow the trailing camera to clear the head and both leaves.
    const open=nearby&&distance<(phase>0||behind?4.12:2.72)
    const next=dt===0||nearby&&distance<leafWidth+.563?Number(open):clamp(phase+(open?1:-1)*dt*4.162,0,1)
    if(next===phase)return
    phase=next
    const arc=smooth(0,1,next)*1.559*swing
    for(const {leaf,side}of leaves)leaf.rotation.y=a+arc*side
  })
}
