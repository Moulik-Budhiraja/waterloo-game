import {LIGHT,STEEL,STONE,WOOD,type V} from './mesh.ts'
import {local,type Pt,type Ring} from './geo.ts'
import {bench,fixture} from './park-kit.ts'
import {planting} from './west-gardens.ts'
import {iron,half,trim} from './west-shell.ts'
import {uWorld,uYaw} from './west-united-plan.ts'
import type {CampusProps} from './site.ts'

// The green chairs follow the rounded chapel wall. Sloping back slats
// and wide arms give the seat a different profile from the patio benches.
export function adirondack(site:CampusProps,p:Pt,a:number,paint=0x86b940,shade=0x6c9630,height?:number){
  const y=fixture(site,p,a,m=>{
    for(let j=-3;j<=3;j++){
      const x=j*.084,top=1.218-.011*j*j
      m.box(0,.442+j*.009,j*.079,.611,.038,.076,paint,WOOD)
      const v=-.302+.009*j*j
      const post=(x:number,y:number):V=>[x,y,v-(y-.412)*.388]
      const u=x-.039,w=x+.039
      m.quad(post(u,.412),post(w,.412),post(w,top),post(u,top),paint,WOOD)
      m.quad(post(w,.412),post(u,.412),post(u,top),post(w,top),shade,WOOD)
      m.box(x,top,v-(top-.412)*.388,.076,.028,.034,paint,WOOD)
    }
    for(const k of [-1,1]){
      const x=.287*k
      m.box(x,.289,.139,.052,.703,.068,paint,WOOD)
      m.box(x*.963,.244,-.216,.064,.582,.072,shade,WOOD)
      m.box(x,.632,-.052,.126,.046,.696,paint,WOOD)
      m.box(x,.358,.006,.054,.102,.576,shade,WOOD)
      m.tube([x,.582,-.301],[x,.856,-.43],.023,.022,shade,6,WOOD)
    }
    m.box(0,.353,.252,.604,.102,.048,shade,WOOD)
    m.box(0,.788,-.443,.628,.079,.033,shade,WOOD)
  },height)
  site.physics.outdoor.box(...p,.682,.826,a,y-.073,1.298,false)
  site.seat(p[0],y,p[1],a)
}

function lamp(site:CampusProps,x:number,z:number,a:number){
  const p=uWorld(x,z),c=0x282e34
  const y=fixture(site,p,uYaw+a,m=>{
    m.box(0,.051,0,.291,.538,.299,0xb1aa9e,STONE)
    m.box(0,1.953,0,.111,3.561,.112,c,STEEL)
    m.box(0,.327,0,.165,.201,.168,c,STEEL)
    m.box(0,3.686,.212,.141,.113,.486,c,STEEL)
    m.box(0,3.703,.462,.247,.109,.464,c,STEEL)
    m.box(0,3.639,.459,.214,.028,.366,0xfff5e4,LIGHT)
  })
  site.physics.outdoor.circle(...p,.132,y-.084,3.828)
}

function stair(site:CampusProps){
  const z=215.866,y=5.552,top=y+1.942,w=1.963
  site.add(-358,z,m=>{
    const tread=4/11
    for(let i=0;i<11;i++){
      const x=-356-tread*i,h=y+(top-y)*(i+1)/11
      m.box(x-tread*.5,h-.198,z,tread+.007,.396,w,0x999385,STONE)
      m.box(x-.032,h+.009,z,.058,.016,w-.073,0x4e504d)
    }
    m.box(-360.218,top-.119,z,.438,.238,w,0xa09d95,STONE)
    m.box(-355.79,y-.119,z,.423,.238,w,0xa09d95,STONE)
    for(const k of [-1,1]){
      const v=z+k*w*.5
      for(let j=0;j<=4;j++){
        const h=y+(top-y)*j*.25
        m.post(-356-j,h-.054,v,1.181,.028,iron,8,.028,STEEL)
      }
      for(const h of [.493,1.094]){
        m.tube([-356,h+y,v],[-360,h+top,v],.026,.026,iron,8,STEEL)
        m.tube([-355.641,h+y,v],[-356,h+y,v],.026,.026,iron,8,STEEL)
        m.tube([-360,h+top,v],[-360.359,h+top,v],.026,.026,iron,8,STEEL)
      }
    }
  })
  for(const k of [-1,1])site.physics.outdoor.line([-360.342,z+k*w*.5],[-355.665,z+k*w*.5],.031,y-.31,top+1.111,true)
}

function carving(site:CampusProps,p:Pt){
  const y=fixture(site,p,uYaw,m=>{
    const ebony=0x312d28,copper=0x9e4431,ochre=0xc59349
    m.box(0,.264,0,.791,.628,.763,0xc0b29c,STONE)
    m.box(0,.629,0,.655,.117,.651,ebony)
    m.post(0,.681,0,2.077,.227,0x724830,16,.268,WOOD)
    for(const [h,c] of [[.826,copper],[1.693,ochre],[2.387,0x3d6e62]]){
      m.post(0,h,0,.252,.283,ebony,16,.286,WOOD)
      m.post(0,h,0,.059,.293,c,16,.293,WOOD)
      for(const side of [-1,1]){
        const x=side*.138
        m.box(x,h+.181,.212,.187,.111,.073,c,WOOD)
        m.face(x,h+.186,.253,.061,.064,ebony)
      }
      m.post(0,h+.057,.233,.153,.106,c,6,.045,WOOD)
    }
    for(const k of [-1,1])m.tube([k*.146,1.686,.136],[k*.211,1.047,.217],.089,.058,ebony,6,WOOD)
    m.post(0,2.749,0,.137,.274,ebony,16,.171,WOOD)
  })
  site.physics.outdoor.box(...p,.799,.772,uYaw,y-.122,2.994)
}

export function unitedSite(site:CampusProps){
  stair(site)
  const outdoor=site.physics.outdoor
  for(const [x,z,a] of [[18.196,27.764,-.212],[19.415,28.117,-.123],[20.633,28.123,.086],
    [21.849,27.797,.216],[22.995,27.264,.399],[30.772,20.836,-.442],[32.127,22.115,-.981]]){
    adirondack(site,uWorld(x,z),uYaw+a)
  }
  bench(site,uWorld(26.073,20.318),uYaw,1.476,false)
  lamp(site,17.025,30.126,.828)
  lamp(site,28.765,28.228,-.785)
  carving(site,uWorld(31.738,20.755))
  // Pale stone blocks edge the lower walk and turn with the path.
  for(const [u,v,w,a] of [[18.136,29.763,1.477,-.254],[19.823,30.092,1.855,-.158],[21.503,30.253,1.493,-.051],
    [22.91,30.201,1.263,.126],[24.217,29.901,1.285,.284],[25.517,29.401,1.394,.444]]){
    const p=uWorld(u,v)
    const y=fixture(site,p,uYaw+a,m=>{
      m.box(0,.022,0,w,.442,.624,0xb3afa7,STONE)
      m.box(0,.244,-.011,w-.063,.067,.596,0xc5c0b7,STONE)
    })
    outdoor.box(...p,w,.609,uYaw+a,y-.21,.49,false)
  }
  for(const k of [-1,1]){
    const x=-13.995,z=-8.479+k*1.478
    const p=uWorld(x,z)
    const y=fixture(site,p,uYaw,m=>{
      for(const u of [-.866,.868])m.post(u,-.104,0,1.177,.024,iron,8,.024,STEEL)
      for(const h of [.481,1.047])m.tube([-.894,h,0],[.893,h,0],.023,.023,iron,8,STEEL)
    })
    outdoor.box(...p,1.764,.059,uYaw,y-.111,1.203)
    const q=uWorld(-12.52,-8.479+k*2.236)
    outdoor.box(...q,3.364,.121,uYaw,y-.341,3.421)
  }
  const col=uWorld(-13.993,-11.421)
  outdoor.box(...col,1.255,1.124,uYaw-half,9.461,5.076)
  for(const x of [24.817,32.251])outdoor.box(...uWorld(x,20.107),.435,1.959,uYaw,5.46,8.818)
  const bed=(r:Ring)=>planting(site,r.map(p=>uWorld(...p)),3.612)
  bed([[-11.057,-11.767],[-12.705,-11.818],[-13.794,-11.51],[-17.397,-10.561],[-15.446,-10.166],[-11.087,-10.135]])
  bed([[-11.04,-6.717],[-14.424,-6.701],[-17.238,-6.368],[-14.162,-4.306],[-11.011,-4.618]])
  bed([[15.285,23.881],[16.022,25.633],[17.121,26.71],[16.653,28.481],[15.812,27.917]])
  bed([[24.723,23.829],[24.618,25.062],[23.893,26.013],[24.731,26.942],[26.972,25.833],[26.061,24.41]])
}
