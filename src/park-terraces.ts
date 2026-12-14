import {local} from './geo.ts'
import {Batch,LIGHT,STEEL,STONE,WOOD,tint} from './mesh.ts'
import {aluminium,arc,charcoal} from './park-kit.ts'
import {fountain,lowerFlights,parkingFlight,plaza,plazaYaw,quay,stairY,terrace,upperFlights} from './park-lake-plan.ts'
import type {CampusProps} from './site.ts'

const cream=0xc7bdad,brass=0x8d8781
function flight(site:CampusProps,m:Batch,u:number,w:number,start:number,finish:number,bands:number[],count=4){
  const rail=w>3?1.056:w*.44,run=.344
  let edge=start
  const block=(a:number,b:number)=>{
    const z=(a+b)*.5,y=stairY(z)
    m.box(u,y-.433,z,w,.886,b-a-.005,cream,STONE)
    m.box(u,y-.023,b-.021,w-.031,.032,.029,0x726f6a,STONE)
  }
  for(const v of bands){
    block(edge,v)
    const y=stairY(v-.01)
    m.horizontal(u,y+.015,v-.38,w-.101,.421,0x8c9295,STEEL)
    for(let t=.114;t<w-.094;t+=.112){
      m.horizontal(u+t-w*.5,y+.02,v-.38,.022,.382,brass)
    }
    for(let j=1;j<count;j++)block(v+(j-1)*run,v+j*run)
    edge=v+(count-1)*run
    const drop=.15*count
    for(const sign of [-1,1]){
      const x=u+sign*rail,low=edge+.417,top=v-.386
      const line=(a:number,h:number,b:number,k:number)=>{
        m.tube([x,y+h,a],[x,y+k,b],.031,.031,aluminium,8,STEEL)
      }
      line(top,-.016,top,.931)
      line(top,.931,v-.069,.931)
      line(v-.069,.931,edge+.078,.931-drop)
      line(edge+.078,.931-drop,low,.931-drop)
      line(low,.931-drop,low,-.026-drop)
      for(const z of [low,top])m.post(x,stairY(z)+.008,z,.044,.071,brass,10)
      site.physics.outdoor.line(fountain(x,top),fountain(x,low),.034,y-drop-.096,y+.945,false)
    }
  }
  block(edge,finish)
}
function sittingWall(site:CampusProps,m:Batch,u:number,v:number,base:number,a:number,w:number,metal=false){
  const c=metal?0x32353c:0x885035
  const kind=metal?STEEL:WOOD
  m.frame(u,base,v,a,()=>{
    if(!metal)m.box(0,.088,0,w,.642,.522,cream,STONE)
    for(const side of [-1,1]){
      const x=side*(w*.5-.213)
      if(metal){
        m.box(x,.211,0,.074,.479,.342,charcoal,STEEL)
        m.box(x,.023,0,.178,.047,.522,charcoal,STEEL)
      }
      m.tube([x,.377,-.15],[x,.844,-.24],.027,.027,charcoal,6,STEEL)
      m.box(x,.659,-.01,.048,.038,.435,charcoal)
      m.box(x,.557,.191,.048,.197,.035,charcoal)
    }
    const n=metal?14:5
    for(let j=0;j<n;j++){
      m.box(0,.439,.479*((j+.5)/n-.5),w-.02,.051,.421/n,tint(c,.91+.041*(j%4)),kind)
      m.box(0,.477+(j+.5)*.381/n,-.172-.077*j/n,w-.02,.336/n,.03,tint(c,.91+.052*(j%3)),kind)
    }
  })
  const [x,z]=fountain(u,v),yaw=plazaYaw+a
  site.physics.outdoor.box(x,z,w,.478,yaw,base-.117,.958)
  for(const offset of [-.247,.247]){
    const [x,z]=local(u,v,a,w*offset,0),[a0,b0]=fountain(x,z)
    site.seat(a0,base,b0,yaw)
  }
}
function fountainWalls(site:CampusProps,m:Batch){
  for(const side of [-1,1]){
    for(const t of [.731,1.107]){
      const a=(Math.PI-t)*side
      sittingWall(site,m,.19+5.241*Math.sin(a),.33+5.241*Math.cos(a),plaza,a+Math.PI,1.794)
    }
    for(const t of [31.824,34.346,36.845]){
      sittingWall(site,m,.16+side*6.164,t,quay,-side*Math.PI*.5,1.846,true)
    }
    for(const v of [9.826,15.261,20.727]){
      const u=.17+side*2.269
      const y=stairY(v)
      m.box(u,y+.064,v,1.46,.726,.583,cream,STONE)
      m.box(u,y+.442,v,1.395,.052,.55,0x856146,WOOD)
      const [x,z]=fountain(u,v)
      site.seat(x,y,z,plazaYaw)
      site.physics.outdoor.box(x,z,1.413,.526,plazaYaw,y-.168,.626,false)
    }
    for(const v of [6.234,11.313,16.676,21.976]){
      const x=.17+side*5.901
      light(site,m,x,stairY(v)-.248,v)
      site.physics.outdoor.circle(...fountain(x,v),.061,stairY(v)-.156,.98)
    }
    // The pier lip has small recessed marker lights and a low granite
    // border. Gaps between seats and the border remain open.
    for(let j=0;j<9;j++){
      const a=(j+.5)*Math.PI*side/18
      const u=.16+6.846*Math.sin(a),v=37.75+6.846*Math.cos(a)
      m.box(u,quay+.027,v,1.188,.151,.332,0xb3ab9d,STONE,a)
      m.post(u,quay+.108,v,.017,.063,0xf9e7ba,12,.054,LIGHT)
      const [x,z]=fountain(u,v)
      site.gfx.air?.add(x,quay+.132,z,2.854,.589)
    }
    for(const v of [31.679,34.159,36.538])m.box(.16+side*6.898,quay+.417,v,.196,.861,.211,0x9b9c97,STEEL)
    for(const v of [-18.466,-6.294])light(site,m,.17+side*2.773,stairY(v)-.123,v)
  }
}
function light(site:CampusProps,m:Batch,u:number,y:number,v:number){
  m.post(u,y-.127,v,.217,.131,0xa49e93,9)
  m.post(u,y+.089,v,.981,.077,charcoal,10)
  m.post(u,y+1.031,v,.063,.11,0xd1c7ab,10,.134,LIGHT)
  m.post(u,y+1.096,v,.053,.154,charcoal,10,.144)
  const [x,z]=fountain(u,v)
  site.gfx.air?.add(x,y+1.06,z,4.712,.763)
}
function pier(m:Batch){
  m.post(.16,quay-1.61,37.75,1.618,7.002,0xb8afa1,72,7.002,STONE)
  m.slab(arc(.16,37.75,7.002,72).slice(0,-1),quay+.019,cream,STONE)
  m.box(.16,quay-.769,30.59,14.004,1.568,14.369,cream,STONE)
  for(let j=-6;j<=6;j++){
    const v=37.75+Math.sqrt(47.21-j*j)
    m.horizontal(.16+j,quay+.022,(v+23.421)*.5,.012,v-23.421,0x8b8782)
  }
  for(let j=1;j<=11;j++){
    const v=23.46+j*1.773,w=v<37.74?13.822:2*Math.sqrt(48.15-(v-37.75)**2)
    m.horizontal(.16,quay+.023,v,w,.012,0x8e8882)
  }
}
export function terraces(site:CampusProps){
  const m=new Batch()
  m.frame(1067.435,0,358.537,plazaYaw,()=>{
    for(const [u,w] of [[.17,4.953],[-19.08,2.17],[-35.92,2.17]])flight(site,m,u,w,-33.517,-27.225,parkingFlight,5)
    flight(site,m,.17,5.016,-19.978,-4.225,upperFlights)
    for(const u of [-4.104,4.434])flight(site,m,u,2.517,4.706,23.493,lowerFlights)
    m.post(.19,plaza-.6,.33,.609,5.582,cream,64,5.582,STONE)
    m.slab(arc(.19,.33,5.582,64).slice(0,-1),plaza+.019,cream,STONE)
    m.box(.17,terrace-.269,-23.27,10.965,.549,6.727,cream,STONE)
    pier(m)
    fountainWalls(site,m)
  })
  const obj=m.mesh(site.gfx.walls)
  obj.name='Silver Lake terraces'
  site.group.add(obj)
}
