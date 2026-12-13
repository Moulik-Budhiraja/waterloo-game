import {local,distSq,along,type Pt} from './geo.ts'
import {edgeFrame,type Layout} from './layout.ts'
import {openings} from './joints.ts'
import {Batch,BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE,WOOD} from './mesh.ts'
import {marker} from './arts-skin.ts'
import {environment,envPlate,envSection,envGrade,envYaw,envSteps,envOrigin,terraceDoor,type Environment} from './environment-plan.ts'
import {drawSteps} from './site-stairs.ts'
import type {Graphics} from './graphics.ts'

const clay=0x8b6552,copper=0xab6851,frame=0x444c4d,lime=0xa6be65,silver=0xb7b8b0
type Skin={m:Batch,g:Batch,k:Environment,n:number,near:boolean,h:number,right:boolean,atrium:boolean,stair:boolean,blind:boolean}
function section({m,g,k,n,near,h,right,atrium,stair,blind}:Skin,x0:number,x1:number){
  if(x1-x0<.015)return
  const modern=k==='EV3',ev1=k==='EV1'
  const z=modern?.048:0,span=x1-x0,middle=(x0+x1)*.5
  const brick=ev1?clay:copper
  const high=modern&&n>2
  const screen=modern&&!high&&!atrium&&!stair&&!right
  const accent=high?lime:stair?0xb85532:atrium?0x747d7e:screen?0x808080:0x93af53
  if(blind||span<(modern?.664:.938)){
    m.box(middle,h/2,0,span+.014,h+.022,.26,modern?stair?0xb35234:frame:brick,modern?SLATS:BRICK)
    return
  }
  const width=modern?1.582:ev1?2.528:3.097
  const bays=Math.max(1,Math.round(span/width)),pitch=span/bays
  const bottom=atrium?.129:high?1.046:modern?.759:ev1?.633:1.01
  const top=Math.min(h-.166,atrium?h-.23:high?2.861:modern?h-.83:ev1?2.871:2.565)
  const hGlass=top-bottom
  const wall=(u:number,y:number,w:number,height:number,kind=modern?STEEL:BRICK,col=modern?frame:brick)=>{
    if(height>.014&&w>.008)m.box(u,y,.008,w+.012,height+.008,.263,col,kind)
  }
  wall(middle,bottom*.5,span,bottom)
  wall(middle,(top+h)/2,span,h-top)
  if(modern){
    const band=high?Math.min(.994,h-top-.166):.46
    if(!atrium)m.box(middle,top+band/2,.147,span+.023,band,.054,accent,STEEL)
    if(high&&near){
      for(let j=0;j<Math.ceil((h-top-band)/.523);j++){
        const y=top+band+.509*j
        m.box(middle,y,.146,span,.022,.021,0x22292b)
      }
    }
  }
  for(let i=0;i<bays;i++){
    const x=x0+(i+.5)*pitch
    const glass=modern?pitch-.074:ev1?Math.min(.932,pitch*.532):Math.min(1.755,pitch*.65)
    const halfWall=(pitch-glass)/2
    for(const sign of [-1,1])wall(x+sign*(pitch-halfWall)*.5,(top+bottom)*.5,halfWall,hGlass)
    const y=(top+bottom)/2
    if(near){
      g.box(x,y,z,glass+.018,hGlass+.046,.042,high?0x84989b:0x798286,GLASS)
      for(const s of [-1,1]){
        m.box(x+s*glass*.5,y,.056,.055,hGlass+.074,.187,modern?frame:silver,STEEL)
        m.box(x,s>0?top:bottom,.054,glass+.062,.064,.197,modern?frame:silver,STEEL)
      }
      m.box(x,bottom-.035,.144,glass+.136,.076,.223,modern?0x606663:0xcac3b4,STONE)
      if(ev1||atrium||modern&&n<3)m.box(x,top-.587,.086,glass,.045,.105,ev1?0xd1d0c9:frame,STEEL)
      if(modern&&i%3===0)m.box(x-pitch/2,h*.5,.159,.066,h,.074,0x3b4144,STEEL)
      if(ev1&&n>1)m.box(x+hGlass*.012,top+.371,.137,glass-.033,.661,.079,0xc3bfb8,STEEL)
    }else m.box(x,y,z,glass,hGlass,.058,modern?0x6f8388:0x53626a,GLASS)
  }
  if(!modern){
    m.box(middle,h-.093,.119,span+.019,.189,.157,ev1?0x876855:n===2?lime:0x8f6b5b,ev1||n===1?BRICK:STEEL)
    if(near&&ev1)for(let i=1;i<bays;i++)m.box(x0+i*pitch,h*.5,.136,.174,h,.109,0x76533f,BRICK)
  }
}
export function envSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  if(!environment(l.b))return
  const k=l.b.ref,stops=envSection[k],end=stops.length-1
  const [x,z]=envOrigin(k),toRoom=([u,v]:Pt)=>local(0,0,-envYaw,u-x,v-z)
  const at=(p:Pt,y:number,yaw:number,fn:()=>void)=>{
    const [u,v]=local(x,z,envYaw,...p)
    m.frame(u,y,v,envYaw+yaw,()=>g.frame(u,y,v,envYaw+yaw,fn))
  }
  for(let n=1;n<=end;n++){
    const f=envPlate(k,n),floor=envGrade+stops[n-1],h=stops[n]-stops[n-1]
    const portals=openings(l,n)
    for(const e of edgeFrame(f)){
      const gates=portals.filter(p=>distSq(...toRoom([p.x,p.z]),e.a,e.b)<.01)
        .map(p=>({...p,s:along(...toRoom([p.x,p.z]),e.a,e.b)*e.length})).sort((a,b)=>a.s-b.s)
      const modern=k==='EV3',high=n>2
      if(modern&&n===3&&Math.abs(e.x-terraceDoor.x)<.01){
        const d=terraceDoor,s=along(d.x,d.z,e.a,e.b)*e.length
        gates.push({x:d.x,z:d.z,w:d.w,s,edge:-1,t:s,y:floor,owner:l,yaw:e.yaw+envYaw,label:'Terrace',level:n,official:true})
      }
      const atrium=modern&&e.z> -29&&e.z< -21.06
      const stair=modern&&(e.z>22.38||e.x>19&&e.z< -25||e.x< -14.4&&e.z> -35&&e.z< -28)
      const side=Math.abs(e.b[0]-e.a[0])<.096
      const party=k==='EV2'&&(e.z< -20.978||e.x>31.112)||modern&&!high&&e.z> -21.063
      const blind=party||k==='EV1'&&(e.z>12.14||side||n===1&&e.z> 10.8)||
        k==='EV2'&&e.z> -6.997&&e.z< -4.961||modern&&(stair||n===1&&e.x>1.24&&e.z< -31.624)
      const config:Skin={m,g,k,n,h,near,atrium,stair,blind,right:e.x>0}
      at(e.a,floor,e.yaw,()=>{
        if(n===1)m.box(e.length/2,-.984,-.026,e.length+.013,1.972,.249,0x8a857e,STONE)
        if(n===end)m.box(e.length/2,h+.066,.021,e.length+.081,.171,.412,modern?frame:0xbbbbaf,STEEL)
        let last=0
        for(const gate of gates){
          const to=gate.s-gate.w/2
          section(config,last,to)
          last=gate.s+gate.w/2
          const y=2.802
          m.box(gate.s,(h+y)*.5,0,gate.w+.029,h-y+.033,.217,party?0xc6c4b8:modern?frame:clay,party?STONE:modern?STEEL:BRICK)
          if(party||gate.label!=='EXIT')continue
          if(k==='EV1'&&n===2){
            m.box(gate.s,3.059,1.324,4.821,.256,2.711,0xbab8b0,STONE)
            for(const s of [-1,1]){
              m.box(gate.s+s*2.315,1.63,.384,.368,3.286,1.053,0x795541,BRICK)
              m.box(gate.s+s*.976,2.921,1.553,.535,.051,.534,0xffffed,LIGHT)
              m.tube([gate.s+s*1.687,3.212,2.517],[gate.s+s*1.687,4.824,.123],.041,.041,silver,8,STEEL)
            }
          }
          if(near)marker(m,gfx,k,l.b.name||'Environment '+k[2],gate.s+gate.w/2+.581,1.826,k==='EV1'&&n===2?.958:.27)
        }
        section(config,last,e.length)
      })
    }
    if(n===end)at([0,0],floor+h,0,()=>m.slab(f,.028,0x666a6b,ROOF))
    if(k==='EV3'&&n===3)at([0,0],floor-.15,0,()=>{
      // The projecting soffit only covers the EV2 wing and the glass
      // entrance. Cutting it across the full footprint caps the atrium.
      m.slab([[-15.061,-21.041],...f.slice(2,9),[14.798,-28.017],[14.798,-21.041]],0,0x40484d,STEEL,[],true)
    })
  }
  if(k==='EV1')for(const s of envSteps)drawSteps(m,s)
  if(k==='EV3'){
    at([0,0],envGrade,0,()=>{
      for(const side of [-1,1]){
        const z=-25.272,x=side>0?14.799:-15.065
        m.box(x+side*1.487,4.19,z,3.362,.42,7.044,lime,STEEL)
        m.box(x+side*1.486,3.973,z,3.317,.043,6.806,0x92734c,WOOD)
        if(near)for(let j=-2;j<=2;j++)m.box(x+side*1.6,3.927,z+1.158*j,.158,.042,.159,0xfff4dc,LIGHT)
      }
      for(const z of [-18.836,-9.246])m.post(16.246,0,z,8.625,.292,0xadadab,12,.303,STONE)
    })
  }
}
