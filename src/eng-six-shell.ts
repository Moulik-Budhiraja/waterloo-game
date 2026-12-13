import {edgeFrame,strips,type Layout,type Plan} from './layout.ts'
import {random,type Pt} from './geo.ts'
import {Batch,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE,tint} from './mesh.ts'
import {aperture} from './aperture.ts'
import {facadeOpenings} from './eng-windows.ts'
import {sixFloor,sixOrigin,sixRise,sixYaw} from './eng-six-plan.ts'
import {universityGlass} from './eng-court.ts'

const pi=Math.PI,graphite=0x343c42,aluminum=0xb7bfbd,silver=0x8e999c
const roof=21.84,rim=22.92
function panels(m:Batch,width:number,rows:Pt[],floor:number,near:boolean,seed:number){
  const surface=[0xbbc0bc,0xb4b9b6,0xb4b9b9,0xbcc4c4,0xb0b7b7,0xb3bdbb]
  const rnd=random(seed+floor*527)
  const spandrel=floor===1?.472:.814,h=sixRise-spandrel-.648
  const metal=surface[Math.floor(rnd()*surface.length)]
  m.face(0,sixRise*.5,-.049,width,sixRise,0x717f84,STEEL)
  const panel=(a:number,b:number,glass:boolean)=>{
    const w=b-a
    if(w<.026)return
    const x=(a+b-width)*.5,c=surface[Math.floor(rnd()*surface.length)]
    m.face(x,spandrel*.5,.011,w-.014,spandrel-.014,glass?0x899497:c,STEEL)
    const view=glass&&floor>1
    const color=view?tint(0x456379,.73+rnd()*.321):glass?0x657c87:c
    if(glass){
      m.face(x,spandrel+h*.5,.004,w-.016,h-.011,color,GLASS,0,[0,0,w,h],.835,.966)
      if(near){
        m.face(x,spandrel*.5,-.056,w,spandrel,0xd6d5cb,STEEL,pi)
        m.face(x,sixRise-.324,-.056,w,.648,0xc5c5bd,STEEL,pi)
        m.box(x,spandrel,-.074,w+.052,.049,.227,silver,STEEL)
        m.box(x,sixRise-.638,-.071,w+.042,.043,.204,silver,STEEL)
        m.box(x,spandrel+h*.681,.024,w,.035,.031,0x667276,STEEL)
        if(rnd()<.121)m.box(x,spandrel+h*.744,.029,w*.61,.026,.022,0xdfd8b6,LIGHT)
      }
    }else{
      const count=Math.max(1,Math.round(w/1.142))
      for(let j=0;j<count;j++)m.face(x+w*((j+.5)/count-.5),spandrel+h*.5,.014,w/count-.013,h-.013,tint(c,.959+.061*rnd()),STEEL)
    }
    m.face(x,sixRise-.324,.011,w-.014,.636,metal,STEEL)
    if(near)for(const s of [-1,1])m.box(x+s*(w*.5-.009),sixRise*.5,.026,.019,sixRise,.029,glass?silver:0xa3acaa,STEEL)
  }
  let prev=0
  for(const [a,b] of rows){
    panel(prev,a,false)
    const exit=floor===1&&width>40&&Math.min(a,width-b)<4.839
    if(exit){
      const x=(a+b-width)*.5
      m.box(x,1.154,.008,b-a,2.307,.069,0x69747a,STEEL)
      m.box(x,3.302,.008,b-a,2.015,.067,aluminum,STEEL)
      m.face(x,1.49,.047,(b-a)*.436,.878,0x314754,GLASS)
      m.box(x+.336,.994,.082,.029,.209,.065,aluminum,STEEL)
    }else panel(a,b,true)
    prev=b
  }
  panel(prev,width,false)
  m.box(0,spandrel,.013,width,.032,.051,silver,STEEL)
  m.box(0,sixRise-.638,.021,width,.039,.046,silver,STEEL)
}

function curtain(m:Batch,g:Batch,w:number,h:number,angle:number,near:boolean){
  const n=Math.max(1,Math.round(w/1.402))
  if(near)g.face(...m.world(0,h*.5,.004),w,h,0xadbdc2,universityGlass,angle)
  else m.face(0,h*.5,.007,w,h,0x537283,GLASS)
  for(let j=0;j<=n;j++)m.box(w*(j/n-.5),h*.5,.019,.062,h,.158,0x707d80,STEEL)
  for(let y=0;y<h;y+=sixRise){
    m.box(0,y+2.884,.029,w,.062,.136,0x6f7d7e,STEEL)
    m.box(0,y+.061,.026,w,.121,.159,0x88918f,STEEL)
  }
}
function mechanical(m:Batch,near:boolean){
  const cladding=(x:number,z:number,w:number,d:number,b:number,h:number)=>{
    m.box(x,(b+h)*.5,z,w,h-b,d,0x989b98,SLATS)
    m.box(x,h,z,w+.115,.202,d+.116,0x9ea29f,ROOF)
    for(const s of [-1,1]){
      m.box(x,h+.152,z+s*d*.5,w,.367,.118,aluminum,STEEL)
      m.box(x+s*w*.5,h+.152,z,.118,.367,d,aluminum,STEEL)
    }
  }
  cladding(-1.699,.017,41.472,23.963,roof,27.385)
  cladding(-.574,.056,23.248,11.674,27.41,27.98)
  for(const x of [-7.364,5.735]){
    cladding(x,-.727,5.193,3.482,28.041,29.112)
    m.box(x-1.117,29.877,1.922,2.239,3.795,1.652,0x555e61,STEEL)
    for(const k of [-1,1])m.post(x-1.12+k*.563,31.633,1.928,1.469,.431,0x777d7b,10,.281,STEEL)
    for(const s of [-1,1])m.post(x+s*1.052,29.145,-.877,.132,.703,graphite,12)
  }
  for(const z of [-4.031,3.176]){
    cladding(23.38,z,6.53,7.012,roof,24.855)
    m.post(23.38,24.911,z,.619,2.12,silver,17,2.412,STEEL)
    m.post(23.38,25.512,z,.054,2.207,graphite,17)
    if(near)for(let j=0;j<5;j++){
      const a=2*pi*j/5
      m.box(23.38+Math.cos(a)*1.06,25.58,z+Math.sin(a)*1.06,1.782,.087,.367,0xa1a7a9,STEEL,-a-.22)
    }
  }
  for(let i=0;i<5;i++)m.post(-26.095,roof,9.322-i*4.774,.624,.741,0x747d7a,10,.671,STEEL)
}

export function sixSkin(m:Batch,g:Batch,l:Layout,plan:Plan,near:boolean){
  const {base}=l.b
  m.frame(sixOrigin[0],base,sixOrigin[1],sixYaw,()=>{
    for(const [i,e] of edgeFrame(sixFloor).entries()){
      const common=i===0||i===1||i===11,w=e.length,before=m.indices.length
      m.frame(e.x,0,e.z,e.yaw,()=>{
        m.face(0,-.835,-.018,w,1.704,0x9b9c96,STONE)
        if(common&&i===0)curtain(m,g,w,sixRise*2,sixYaw+e.yaw,near)
        if(common&&i!==0)m.frame(0,sixRise,0,0,()=>curtain(m,g,w,sixRise,sixYaw+e.yaw,near))
        for(let floor=common?3:1;floor<=5;floor++){
          const row=facadeOpenings(plan.data.assembly?.['E6-'+floor],e)
          m.frame(0,(floor-1)*sixRise,0,0,()=>panels(m,w,row,floor,near,i*79))
        }
        m.box(0,(rim+5*sixRise)*.5,.018,w,rim-5*sixRise,.154,aluminum,STEEL)
        m.box(0,rim+.024,.019,w+.194,.072,.356,0x879090,STEEL)
      })
      const port=l.edges[3].link
      if(i===1&&port)aperture(m,before,port,.652,3.457)
    }
    m.slab(sixFloor,roof,0x969490,ROOF)
    for(const s of [-1,1]){
      const z=.028+s*15.906
      m.box(-25.793,4.047,z,8.551,.307,4.691,graphite,STEEL)
      m.box(-25.793,3.879,z,8.49,.043,4.654,0x768080,STEEL)
      if(near)for(const x of [-28.642,-25.676,-23.347])
        m.post(x,3.833,z+s*1.569,.036,.119,0xf9ead4,9,.12,LIGHT)
    }
    m.box(-29.16,4.047,.032,1.806,.307,27.439,graphite,STEEL)
    mechanical(m,near)
  })
  for(const [i,e] of l.edges.entries()){
    if(i<1||i>5&&i<15)continue
    m.frame(e.x,base,e.z,e.yaw,()=>{
      for(const [a,b] of strips(e)){
        if(b-a<.02)continue
        m.frame((a+b-e.length)*.5,0,0,0,()=>curtain(m,g,b-a,3.993,e.yaw,near))
      }
      if(e.door){
        m.face(0,3.413,.011,e.door.w,1.312,0x586c72,GLASS)
        m.box(0,2.785,.044,e.door.w,.084,.217,aluminum,STEEL)
      }
      m.box(0,-.416,0,e.length,.789,.164,0x8b8e8b,STONE)
    })
  }
}
