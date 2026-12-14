import {local,segments,type Pt,type Ring} from './geo.ts'
import {BRICK,GLASS,ROOF,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {hallHeights,hallman,hallmanYaw,healthOutline,office,officeYaw} from './health-plan.ts'

const steel=0x727372,flashing=0xb8bcba,stone=0x878583
function raised(m:Batch,outline:Ring,base:number,top:number,col=0x92887b,kind=BRICK,cap=stone){
  m.slab(outline,top,cap,ROOF)
  for(const [[x,z],[u,v]] of segments(outline,true)){
    const w=Math.hypot(x-u,z-v),a=Math.atan2(z-v,u-x)
    m.box((x+u)/2,(base+top)/2,(z+v)/2,w+.027,top-base,.124,col,kind,a)
    m.box((x+u)/2,top+.033,(z+v)/2,w+.117,.086,.188,steel,STEEL,a)
  }
}
const rect=(x:number,z:number,u:number,v:number):Ring=>[[x,z],[x,v],[u,v],[u,z]]

// The light well on BMH-03 has two sloping faces meeting at a hip.
// The kerbs on the perimeter follow the 43.5° office grid.
// Flight returns at 21.18 m and the glazing falls 4.85 m to the gutter.
export function clerestoryEdge():Ring{
  const third=healthOutline('BMH',3)
  return [...third.slice(0,16),office(83.09,-44.774),office(83.09,-48.08),
    office(102.41,-48.08),office(102.41,-28.08),...third.slice(18)]
}
export function aboveCourt(x:number,z:number){
  const [u,v]=local(0,0,-officeYaw,x,z)
  return u>83.09&&u<102.433&&v> -48.08&&v< -28.08
}
export function matthewsSkylight(m:Batch,g:Batch,near:boolean){
  const eave=8.408,ridge=13.247
  const l=83.09,r=100.041,b=105.803,a=-50.524,t=-44.996,v=-28.08
  const low=hallHeights[3]-.093,flat=hallHeights[4]
  m.frame(0,0,0,officeYaw,()=>{
    const rim=(x:number,z:number,u:number,v:number,f:number,h:number)=>{
      const a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
      m.box((x+u)/2,(f+h)/2,(z+v)/2,w+.062,h-f,.212,0x75685d,BRICK,a)
      m.box((x+u)/2,h+.013,(z+v)/2,w+.099,.071,.291,flashing,STEEL,a)
    }
    rim(l,t,r,t,low,eave)
    rim(r,t,r,v,low,eave)
    rim(l,a,b,a,flat-.073,ridge)
    rim(b,a,b,v,flat-.073,ridge)
    m.horizontal((l+r)/2,low+.031,t+.231,r-l,.517,steel,STEEL)
    m.horizontal(r-.778,low+.031,(t+v)/2,1.561,v-t,steel,STEEL)
    // End cheeks and the short continuation to the Hallman core.
    m.quad([l,low,t],[l,eave,t],[l,ridge,a],[l,low,a],steel,STEEL)
    m.quad([r,low,v],[b,low,v],[b,ridge,v],[r,eave,v],steel,STEEL)
    rim(77.84,-44.88,l,-44.774,low,flat)
    const panel=(A:V,B:V,C:V,D:V,n:number)=>{
      if(near)g.quad(m.world(...A),m.world(...B),m.world(...C),m.world(...D),0x8daab5,64)
      else m.quad(A,B,C,D,0x455c69,GLASS)
      const point=(x:V,y:V,t:number):V=>[x[0]+t*(y[0]-x[0]),x[1]+t*(y[1]-x[1]),x[2]+t*(y[2]-x[2])]
      for(let i=0;i<=n;i++){
        const a=point(A,B,i/n),b=point(D,C,i/n),d=i&&i<n?.052:.102
        m.tube(a,b,d,d,flashing,6,STEEL)
        if(near&&i%3===0)m.tube([a[0],a[1]-.153,a[2]],[b[0],b[1]-.153,b[2]],.088,.088,steel,7,STEEL)
      }
      for(const k of [.31,.651])m.tube(point(A,D,k),point(B,C,k),.042,.042,steel,6,STEEL)
    }
    panel([l,eave,t],[r,eave,t],[b,ridge,a],[l,ridge,a],25)
    panel([r,eave,t],[r,eave,v],[b,ridge,v],[b,ridge,a],23)
    // Stair heads beside each end of the glazing.
    raised(m,rect(81.526,-53.884,88.643,-50.624),flat-.041,13.05)
    raised(m,rect(105.771,-33.749,108.935,-27.871),flat-.041,13.029)
  })
}

// 1646 is an open court behind a short brick screen. The north and west
// edges follow the outer line on the first sheet, leaving the planter
// within the floor but outside the roof and suspended ceiling.
const notch:Ring=[[40.658,62.042],[40.658,65.927],[39.499,65.927],[39.499,72.217],[34.509,72.217]]
export const insetCourt=(p:Ring,at:number):Ring=>[
  ...p.slice(0,at),...notch.map(([x,z])=>hallman(x,z)),...p.slice(at+1)
]
export const openCourt=(x:number,z:number)=>{
  const [u,v]=local(0,0,-hallmanYaw,x,z)
  return u>34.493&&v>=62.041&&v<72.217&&u<(v>65.927?39.499:40.658)
}

export function oldRoofs(m:Batch,near:boolean){
  m.frame(0,0,0,hallmanYaw,()=>{
    // North stair and the broad truncated penthouse facing Ring Road.
    raised(m,rect(76.192,-.343,85.346,8.145),11.254,13.547,0x87513f)
    raised(m,[[114.67,38.976],[123.874,48.18],[130.557,48.18],[130.557,29.898],[123.748,29.898]],11.226,13.243,0x9a7155)
    for(const [x,z,w,y,d] of [[80.791,-.413,7.51,12.31,1.342],[127.046,48.266,5.129,12.259,1.104]]){
      m.box(x,y,z,w,d,.12,0x424545,STEEL)
      if(near)for(let j=.051;j<d;j+=.093)m.box(x,y-d*.5+j,z,w,.035,.18,steel,STEEL)
    }
    // Two narrow lower roofs flank the south study wing.
    raised(m,[[37.32,55.786],[37.32,62.058],...notch,[34.512,87.38],
      [48.28,87.38],[48.28,82.121],[57.33,82.121],[57.33,69.717],
      [85.967,69.717],[85.967,66.51],[47.882,66.51],[47.882,55.786]],3.283,4.318)
    raised(m,[[48.213,68.291],[48.213,72.997],[44.207,72.997],[44.207,77.086],
      [48.213,77.086],[48.213,82.989],[57.421,82.989],[57.421,68.291]],3.277,5.315,0x845441,BRICK,0x938f84)
    raised(m,rect(47.899,65.311,84.533,66.802),3.317,7.376,0x964f39)
    if(near)for(const [x,z] of [[44.16,66.54],[54.046,80.432],[52.194,62.119],[68.942,27.27]]){
      const y=z<64?7.338:z>80?5.313:4.326
      m.box(x,y+.188,z,.972,.383,.725,0x848a8d,STEEL)
      m.post(x,y+.281,z,.491,.206,steel,10,.26,STEEL)
    }
  })
}

export function hallmanSouthRoof(m:Batch){
  // The covered walk east of the LHI offices has a lower deck. Keep the
  // parapet at the building line and the laboratory roof behind it.
  const south=healthOutline('LHI')
  m.slab(south,3.329,0x898580,ROOF)
  const high:Ring=[...south.slice(0,18),...[[28.406,96.251],[28.406,63.952],
    [23.922,63.952],[23.922,59.499],[22.094,59.499],[22.094,58.587]].map(([x,z]):Pt=>local(0,0,hallmanYaw,x,z))]
  raised(m,high,3.283,4.32,0x8c503b,BRICK,0x999489)
  m.frame(0,0,0,hallmanYaw,()=>{
    raised(m,rect(-17.136,56.859,-9.831,66.214),4.292,8.174,0x914f39,BRICK,0xa29f98)
    m.box(-13.55,6.153,56.783,4.253,2.096,.184,0x5b5451,63)
    m.box(-13.55,7.307,56.667,4.454,.162,.431,flashing,STONE)
  })
}
