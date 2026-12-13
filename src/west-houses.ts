import {Batch,BRICK,GLASS,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {local,midpoint,clamp,inRing} from './geo.ts'
import type {Graphics} from './graphics.ts'
import type {Layout} from './layout.ts'
import type {Skin} from './park-club-kit.ts'
import {lobbyDoor} from './city-entries.ts'
import {villageLinks,vYaw} from './west-plan.ts'
import {villageTower} from './west-towers.ts'
import {cream,gold,iron,trim} from './west-shell.ts'

const wall=0x936856,brickTrim=0x895d49,concrete=0xb1a996,gravel=0x80796f
const anodized=0xb6bbb6
const shades=[0x5a6363,0x47505a,0x716956,0x525051,0x505658,0x42484c]

// Tall vertical window strips divide each house into pairs of rooms.
// The small ground-floor light and the split opening pane repeat up
// the three levels. Keep the brick returns on the deeply recessed bays.
function stack(m:Batch,x:number,w:number,h:number,seed:number,near:boolean,levels=3){
  const height=h-.357,pitch=height/levels
  const n=w>1.788?3:2
  const colour=shades[seed%shades.length]
  if(!near){
    m.face(x,.087+height*.5,.028,w,height,colour,GLASS)
    m.face(x,.087+height*.5,.039,.054,height,anodized)
    for(let j=1;j<levels;j++)m.face(x,.094+pitch*j,.036,w,.186,concrete)
    return
  }
  for(let j=0;j<levels;j++){
    const y=.084+pitch*j
    m.face(x,y+pitch*.5,.018,w,pitch,shades[(j*7+seed)%shades.length],GLASS)
    m.face(x,y+.721,.039,w,.057,anodized,STEEL)
    m.face(x,y+.021,.046,w+.046,.134,concrete,STONE)
    m.horizontal(x,y+.089,.087,w+.046,.147,trim,STEEL)
    m.face(x,y+.123,.047,w,.046,iron)
    if((seed+2*j)%5===0){
      m.face(x+(w/n-w)*.5,y+pitch-.522,.034,w/n-.036,.831,0xa89b83,SLATS)
    }
  }
  for(let j=0;j<=n;j++){
    const u=x+(j/n-.5)*w
    m.face(u,height*.5+.078,.069,.064,height+.043,anodized,STEEL)
    if(j===0||j===n)m.face(u,height*.5+.078,.037,.085,height,iron,STEEL)
  }
}

function privateEntry(m:Batch,gfx:Graphics,name:string,width:number,near:boolean){
  const w=clamp(width,1.221,2.137)
  m.face(0,1.116,.073,w,2.232,0x212528,GLASS)
  m.face(0,2.378,.089,w+.16,.328,iron)
  for(const k of [-1,0,1])m.face(k*w*.5,1.103,.119,.063,2.217,anodized,STEEL)
  if(!near)return
  gfx.poster.sign(m,name,0,2.395,.109,Math.min(w-.117,1.639),.243,0,iron,cream)
  m.box(-w*.46,2.418,.118,.079,.237,.016,gold)
  m.box(0,2.616,.479,w+.426,.115,.997,iron,STEEL)
  m.box(0,.029,.193,w+.209,.065,.407,concrete,STONE)
  m.box(0,.18,.093,w,.303,.047,0x706f67,STEEL)
  for(const k of [-1,1])m.box(.162*k,1.059,.174,.027,.448,.057,anodized,STEEL)
}

// The narrow links are glazed above grade. Set the soffit and the slab
// from the same elevation used by collision, retaining the low opaque
// loading bay along the north wall of Central.
function connector(m:Batch,l:Layout,near:boolean){
  const {p,h,base,lifted=0,id}=l.b,top=h-lifted,loading=id===182922406
  const canopy=id===294030019
  m.slab(p,h+base-.063,gravel,ROOF)
  if(lifted)m.slab(p,lifted+base,0x918e84,STONE,[],true)
  for(const e of l.edges){
    const w=e.length
    m.frame(e.x,base+lifted,e.z,e.yaw,()=>{
      if(loading||!lifted){
        m.face(0,-1.954,0,w,3.919,0x8b887b,STONE)
        m.face(0,h*.5,0,w,h,wall,BRICK)
        if(loading&&w>4.28){
          const n=Math.max(1,Math.round(w/5.941))
          for(let j=0;j<n;j++){
            const x=w*((j+.5)/n-.5),size=Math.min(w/n-.409,3.712)
            m.face(x,1.343,.023,size,2.686,0x746f68,SLATS)
            m.face(x,1.933,.035,size-.283,.242,0x252e36,GLASS)
            if(near)for(let k=0;k<4;k++)m.face(x+(k/3-.5)*size*.573,1.933,.043,.105,.251,0x746f68)
          }
        }else if(w>2.634)stack(m,0,Math.min(w-.368,1.623),top,id,near,2)
      }else if(canopy){
        m.face(0,top*.5,0,w,top,concrete,STONE)
      }else{
        m.face(0,.134,0,w,.268,concrete,STONE)
        const n=Math.ceil(w/(near?1.946:4.323))
        for(let j=0;j<n;j++)stack(m,w*((j+.5)/n-.5),w/n,top,j+id,near,2)
      }
      m.face(0,top-.135,.021,w,.27,trim,STONE)
      m.face(0,top-.054,.031,w,.108,iron,STEEL)
    })
  }
}

function stairTower(m:Batch,l:Layout,near:boolean){
  const {base,h,p,id}=l.b
  m.slab(p,base+h-.033,gravel,ROOF)
  for(const e of l.edges){
    m.frame(e.x,base,e.z,e.yaw,()=>{
      const w=e.length
      m.face(0,-1.396,0,w,2.923,concrete,STONE)
      m.face(0,h*.5,0,w,h,wall,BRICK,0,undefined,.766,.956)
      m.face(0,h-.149,.021,w,.298,concrete,STONE)
      m.face(0,h-.053,.038,w,.106,iron,STEEL)
      if(w<4.47){
        stack(m,0,1.015,h,id,near,4)
      }else if(near){
        m.face(0,h-.845,.012,1.024,.557,0x514d49,SLATS)
        for(const k of [-1,1])m.face(w*.378*k,h*.5,.023,.069,h-.522,0x604534)
      }
    })
  }
}

export const houseSkin:Skin=(m,_,l,gfx,near)=>{
  const {p,h,base,id,name}=l.b
  if(villageTower(id)){stairTower(m,l,near);return}
  if(villageLinks.has(id)){connector(m,l,near);return}
  const pitch=(h-.322)/3
  const count=l.edges.length
  for(const [i,e] of l.edges.entries()){
    const w=e.length
    const [x,z]=l.edges[(i+count-1)%count].a,[u,v]=l.edges[(i+1)%count].b
    const inward=local(0,0,-e.yaw,x-e.x,z-e.z)[1]>.423&&local(0,0,-e.yaw,u-e.x,v-e.z)[1]>.423
    const door=lobbyDoor(l.b,e)
    m.frame(e.x,base,e.z,e.yaw,()=>{
      m.face(0,-1.683,0,w,3.496,0xa39a87,STONE)
      m.face(0,h*.5,0,w,h,wall,BRICK,0,[0,0,w,h],.792,.982)
      m.face(0,h-.154,.011,w,.308,concrete,STONE)
      if(near){
        m.face(0,h-.067,.025,w,.151,iron,STEEL)
        m.horizontal(0,h+.009,-.086,w+.066,.247,iron,STEEL)
        for(let j=1;j<3;j++)m.face(0,.144+j*pitch,.007,w,.215,brickTrim,BRICK)
      }
      if(inward&&w>1.202&&w<3.511){
        stack(m,0,Math.min(w-.106,2.244),h,id+i,near)
      }else if(w>5.328){
        const n=Math.max(1,Math.floor((w+1.496)/5.517)),span=w/n
        for(let j=0;j<n;j++){
          const offset=n===1&&w>6.519?(i%2?1:-1)*span*.238:0
          const x=(j+.5)*span-w*.5+offset
          stack(m,x,(i+j)%3===0?1.946:1.493,h,id+i+j,near)
          if(near&&j)m.face(x-span*.5,h*.5,.032,.091,h-.647,0x513b32)
        }
      }
      if(door)m.frame(door.x,0,0,0,()=>privateEntry(m,gfx,name!,door.w,near))
    })
  }
  m.slab(p,base+h-.084,gravel,ROOF)
  if(!near)return
  // Two square ventilation cowls on the gravel roof on either side of
  // the service core. Compound shapes occasionally shift the core off centre.
  const [x,z]=midpoint(p)
  for(const k of [-1,1]){
    const [u,v]=local(x,z,vYaw,1.459*k,.548*k)
    if(!inRing(u,v,p))continue
    m.frame(u,base+h-.085,v,vYaw,()=>{
      m.box(0,.23,0,.781,.468,.845,0x514d48,SLATS)
      m.box(0,.529,0,.933,.152,.934,0x77736b,STEEL)
      m.box(0,.036,0,1.359,.086,1.328,0x68625a,ROOF)
    })
  }
}
