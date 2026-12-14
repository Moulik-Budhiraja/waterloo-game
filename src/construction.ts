import type {CampusProps} from './site.ts'
import {dcWorld,dcOrigin,dcYaw,m4Plan} from './davis-plan.ts'
import {local,segments,type Ring} from './geo.ts'
import {Batch,GLASS,PAINT,PLASTER,STEEL,STONE,ROOF,SLATS,WOOD,type V} from './mesh.ts'
import {half,pi,ink,ivory} from './furniture.ts'

const base=2.542,blue=0x357cc8,navy=0x30516e,frame=0x9f9c8e,glass=0x415768
const deck=12.628,top=21.935,slab=0x968f81
function wrap(m:Batch,w:number,n:number,detail:boolean){
  const pitch=w/n
  m.box(0,17.142,.062,w,9.081,.334,blue,63)
  m.box(0,21.652,.072,w+.237,.182,.63,0x4e5665,STEEL)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*pitch
    if(detail){
      for(const u of [x-pitch*.5,x]){
        m.box(u,17.113,.234,.035,8.973,.021,0x2862a8,PAINT)
        for(let k=0;k<13;k++)m.box(u,13.024+k*.636,.246,.031,.024,.014,0xbcd6e2)
      }
    }
    for(const y of [14.989,18.752]){
      const w=1.196
      m.box(x,y,.273,w+.202,1.809,.089,0x21394e,STEEL)
      m.face(x,y,.326,w,1.638,glass,GLASS)
      if(detail)for(const s of [-1,1]){
        m.box(x+s*(w*.5+.085),y,.314,.078,1.777,.082,ivory)
        m.box(x,y+.859*s,.304,w+.113,.096,.109,0xc6cbd0)
      }
    }
  }
}
function glazing(m:Batch,w:number,x:number,y:number,h:number,near:boolean){
  const n=Math.ceil(w/1.539)
  m.box(x,y,0,w,h,.206,0x3c5665,GLASS)
  for(let i=0;i<=n;i++)m.box(x-w/2+i*w/n,y,.167,.116,h,.193,0x3b4146,STEEL)
  for(const rise of [-h/2,0,h/2]){
    m.box(x,y+rise,.093,w,.124,.198,0x646b6b,STEEL)
    if(near)m.box(x,y+rise-.076,.16,w,.031,.138,0x333639)
  }
}
function joist(m:Batch,w:number){
  m.box(0,-.093,0,w,.601,.074,0x72583d,STEEL)
  for(const y of [-.386,.183])m.box(0,y,0,w,.064,.34,0x5d5346,STEEL)
}
const grid=[-103.76,-94.08,-84.746,-75.315,-65.741,-56.097,-46.727,-37.126,-27.382]
const columns:Ring=grid.flatMap(u=>[-100.335,-92.036,-78.383,-68.229]
  .filter(v=>!(u<-96&&v> -71||u>-65&&v> -90&&v< -72)).map(v=>[u,v] as [number,number]))
export function mathematics4(m:Batch,near:boolean){
  m.frame(dcOrigin[0],base,dcOrigin[1],dcYaw,()=>{
    const z=-85.211
    function plate(p:Ring,y:number,h:number,color:number,kind:number){
      m.slab(p,y,color,kind)
      m.slab(p,y-h,color,kind,[],true)
      for(const [a,b,w,yaw] of segments(p,true))m.box((a[0]+b[0])*.5,y-h*.5,(a[1]+b[1])*.5,w,h,.082,color,kind,yaw)
    }
    plate(m4Plan,top-.139,.377,0x797878,ROOF)
    plate(m4Plan,deck+.043,.463,slab,STONE)
    for(const [a,b,w,yaw] of segments(m4Plan,true)){
      m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,yaw,()=>{
        if(w<12)m.box(0,17.142,0,w,9.081,.254,blue,63)
        else wrap(m,w,Math.round(w/(a[0]===b[0]?2.906:2.747)),near)
        if(a[1]===b[1])m.frame(0,deck-.549,-.34,0,()=>joist(m,w))
      })
    }
    for(const [u,v] of columns){
      m.post(u,-1.292,v,13.733,.412,0xc6b7a3,14,.412,STONE)
      m.post(u,-.994,v,2.221,.483,0xd07a37,14,.484,PAINT)
      m.post(u,11.546,v,.721,.539,slab,14,.608,STONE)
      m.box(u,11.677,v,1.22,.834,1.277,slab,STONE)
    }
    // Retained DC at one end, the new two-storey glazed hall at the other.
    for(const y of [4.417,8.215]){
      plate([[-96.34,-68.971],[-59.118,-68.971],[-59.118,-103.583],[-106.912,-103.583],...m4Plan.slice(-2)],y+.184,.368,slab,STONE)
      m.box(-83.015,y,-103.586,47.794,.406,.137,blue,PAINT)
    }
    m.frame(-104.613,0,-88.319,-half,()=>{
      glazing(m,29.894,0,8.55,7.169,near)
      glazing(m,22.013,1.031,2.217,4.677,near)
    })
    m.frame(-85.794,0,-103.756,pi,()=>glazing(m,41.965,0,8.371,7.814,near))
    m.frame(-79.615,0,-69.214,0,()=>glazing(m,30.789,0,7.927,7.535,near))
    m.frame(-22.748,0,-95.572,half,()=>glazing(m,16.567,0,7.669,7.618,near))
    if(near){
      for(const u of grid.slice(4)){
        for(const v of [-100.335,-68.229])m.frame(u,12.061,v,0,()=>joist(m,9.702))
        for(let j=0;j<8;j++)m.box(u+j*.87,11.842,z,.104,.354,37.54,0x564840,STEEL)
      }
      for(const v of [-98.215,-94.117,-88.987]){
        m.frame(-51.138,11.994,v,0,()=>joist(m,57.61))
      }
      for(let j=0;j<8;j++){
        const u=-27.119-j*4.193
        m.box(u,5.858,-100.296,.163,10.277,.16,frame,STEEL)
        for(let i=0;i<4;i++)m.box(u+i*.864,9.243,-100.139,.059,5.016,.076,0xb49e72,WOOD)
      }
      scaffold(m,-92.821,-65.36,0)
      scaffold(m,-68.84,-104.837,pi)
      for(const u of [-94.213,-81.667,-48.837])m.box(u,22.469,-86.123,5.719,1.914,3.685,frame,SLATS)
    }
    // Existing enclosed crossing from M3. The M4 end is closed during the work.
    m.frame(-97.844,0,-115.789,0,()=>{
      m.box(0,6.032,0,4.402,.694,24.146,0xb9b5a8,STONE)
      m.box(0,9.058,0,4.373,.233,24.158,0x7a807e,STEEL)
      for(const s of [-1,1])m.frame(s*2.093,0,0,s*half,()=>glazing(m,24.098,0,7.634,2.933,near))
    })
  })
}
function scaffold(m:Batch,x:number,z:number,a:number){
  m.frame(x,0,z,a,()=>{
    for(let i=-1;i<=1;i++)for(const s of [-1,1])m.post(i*2.49,-1.067,.651*s,22.615,.048,frame,6,.046,STEEL)
    for(let i=0;i<10;i++){
      const h=1.253+i*2.142
      m.box(0,h,0,5.223,.099,1.476,0xb89d73,WOOD)
      for(const y of [h+.568,h+1.031])m.box(0,y,.746,5.088,.044,.057,frame,STEEL)
      for(const s of [-1,1])m.tube([s*2.487,h,.712],[0,h+2.146,.712],.026,.026,frame,6)
    }
  })
}
const works:Ring=[[-122.35,-77.476],[-122.36,-105.684],[-17.946,-105.684],[-17.945,-87.394]]
const quad:Ring=[[-97.44,-61.975],[-91.511,-62.06],[-80.123,-43.033],[-38.813,-42.991],[-25.114,-53.282],[-22.048,-66.537]]
export function buildingSite(site:CampusProps){
  const {physics:phy,plan,gfx}=site
  for(const [u,v] of columns)phy.outdoor.circle(...dcWorld(u,v),.485,base-1.292,13.733)
  const screen=(a:number,c:number,w:number,yaw:number)=>phy.outdoor.line(
    dcWorld(...local(a,c,yaw,-w*.5,0)),dcWorld(...local(a,c,yaw,w*.5,0)),.218,base-.24,base+4.57)
  screen(-104.613,-87.288,22.013,-half)
  for(const [u,v] of [[-92.821,-65.36],[-68.84,-104.837]]){
    phy.outdoor.box(...dcWorld(u,v),5.264,1.526,dcYaw,base-.3,10)
    phy.outdoor.line(dcWorld(u-1.853,v),dcWorld(u+1.853,v),.763,base-.3,base+10)
  }
  for(let j=0;j<8;j++)phy.outdoor.circle(...dcWorld(-27.119-j*4.193,-100.296),.119,base+.715,10.284)
  for(const points of [works,quad])for(const [a,b,length,yaw] of segments(points)){
    const u=dcWorld(...a),v=dcWorld(...b)
    const n=Math.ceil(length/3.208),pitch=length/n
    phy.outdoor.line(u,v,.113,1.161,6.931)
    for(let i=0;i<n;i++){
      const [x,z]=local(...u,dcYaw+yaw,(i+.5)*pitch,0),base=plan.terrain.at(x,z)
      site.add(x,z,m=>{
        m.frame(x,base,z,dcYaw+yaw,()=>{
          m.post(-pitch/2,-.3,0,2.519,.035,0xb9bdbe,7,.034,STEEL)
          m.box(-pitch/2,.044,0,.239,.129,.658,0x564f44)
          for(const y of [.125,2.099])m.box(0,y,0,pitch,.043,.039,frame,STEEL)
          m.box(0,1.094,0,pitch-.071,1.884,.021,0x383d43,SLATS)
          if(i%7===3)for(const s of [-1,1]){
            const a=s>0?0:pi
            m.box(0,1.31,.043*s,1.258,.74,.044,0xf0c136)
            gfx.poster.sign(m,'CONSTRUCTION',0,1.469,.074*s,1.129,.193,a,0xe9b61f,ink)
            gfx.poster.sign(m,'Mathematics 4',0,1.179,.074*s,1.129,.207,a,ink,ivory)
          }
        })
      })
    }
  }
  for(const [u,v] of [[-78.311,-59.702],[-68.585,-55.653],[-55.736,-50.119],[-43.998,-51.667],[-87.043,-88.263],[-113.221,-87.047],[-46.944,-99.437]]){
    const [x,z]=dcWorld(u,v),y=plan.terrain.at(x,z)
    site.add(x,z,m=>m.frame(x,y,z,dcYaw,()=>{
      m.box(0,1.131,0,6.249,2.658,2.671,0xd7d4c8,63)
      m.box(0,2.499,0,6.36,.185,2.728,0x635e54,STEEL)
      m.box(-1.799,1.057,1.354,1.131,2.15,.127,frame,STEEL)
      for(const u of [.112,1.927])m.box(u,1.522,1.37,1.185,.816,.091,0x4b5562,GLASS)
    }))
    phy.outdoor.box(x,z,6.32,2.774,dcYaw,y-.311,3.04)
  }
}
