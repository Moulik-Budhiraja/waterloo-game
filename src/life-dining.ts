import {tableGroup} from './things/restaurant-seating/groups.ts'
import {inRing,local,type Pt,type Ring} from './geo.ts'
import {BOARD,LIGHT,PANEL,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {cup,half,ink,pi,silver} from './furniture.ts'
import {east,expansionAngle as ea} from './union-plan.ts'
import {lifeCentre,lifeHead,lifeRing} from './life-centre-plan.ts'
import type {Room} from './room.ts'

const maple=0xc6a472,ivory=0xedece7,dark=0x2b292a
// The walnut ledge winds along the three-storey opening. The first
// riser of the gallery stair sits to its west, immediately over the
// lower stair. Each wall, slab cut and stool uses this same line.
const bend:Ring=[
  [-35.172,40.561],[-33.569,40.882],[-32.591,40.913],[-31.403,40.752],
  [-30.47,40.444],[-29.472,39.914],[-28.361,39.057],[-27.54,38.819],
  [-26.542,38.303],[-25.652,37.923],[-24.794,37.578],[-23.994,37.332],
  [-22.717,36.993],[-21.724,37.222],[-20.773,37.628],[-19.757,38.124],[-18.672,38.679]
]
export const foodWell:Ring=[...lifeRing(bend),[-16.921,4.142],[-22.672,6.884],[-26.282,11.917],[-26.31,3.414],[-24.37,3.403],[-24.368,1.636],[-24.349,-5.651]]
function stool(r:Room,x:number,z:number,a:number,round:boolean,guest:boolean){
  const {m}=r
  const p=east(x,z),yaw=ea+a,h=round?.734:.749
  m.frame(x,0,z,a,()=>{
    m.post(0,.004,0,.029,.137,dark,10,.122,STEEL)
    m.post(0,.025,0,h-.047,.038,dark,9,.036,STEEL)
    if(round){
      m.post(0,h-.082,0,.043,.193,dark,14,.188,STEEL)
      m.post(0,h-.041,0,.052,.21,0xd69740,16,.205,WOOD)
    }else{
      m.box(0,h-.048,0,.366,.04,.349,dark,STEEL)
      m.box(0,h-.021,.009,.395,.032,.395,ivory,PLASTER)
      m.box(0,h+.108,-.195,.389,.267,.043,ivory,PLASTER)
      for(const s of [-1,1]){
        m.box(.123*s,.254,.132,.019,.023,.289,dark,STEEL)
        m.box(.141*s,h+.059,-.221,.029,.183,.021,dark,STEEL)
      }
      m.box(0,.254,.271,.267,.024,.023,dark,STEEL)
    }
    if(guest)cup(m,.233,1.056,.564)
  })
  if(guest)r.patron('dining',...p,yaw,h-.457)
  else r.seat(...p,yaw,h-.457)
  r.barriers.circle(...r.world(...p),.147,r.y-.097,h+.148,false)
}
function ledges(r:Room){
  const {m}=r
  let pos=.566
  const ledge=(points:Ring,round:boolean)=>{
    let offset=0,j=0
    for(let k=1;k<points.length;k++){
      const [u,v]=points[k-1],[x,z]=points[k]
      const a=Math.atan2(v-z,x-u),w=Math.hypot(x-u,v-z),dx=(x+u)*.5,dz=(z+v)*.5
      const finishArc=tableGroup(r,'arc',...east(dx,dz),ea+a,w,.501,1.0555)
      m.frame(dx,0,dz,a,()=>{
        const top=round?maple:ivory,t=round?-.221:.017
        m.box(0,1.024,t,w+.065,.063,.501,top,round?BOARD:PLASTER)
        m.box(0,.543,t+.193,w+.014,.945,.098,round?0xad835a:ivory,round?BOARD:PLASTER)
        if(round){
          for(const h of [.193,.427,.661,.895])m.box(0,h,-.089,w+.026,.026,.022,dark,STEEL)
        }else if(k===1||k===points.length-1){
          m.box((k===1?-1:1)*w/2,.491,0,.086,.989,.535,ivory,PLASTER)
        }
      })
      r.wall(east(u,v),east(x,z),round?.383:.214,1.057,false)
      while(pos<offset+w){
        const p=local(dx,dz,a,pos-offset-w*.5,round?-.693:-.456)
        if(!round||Math.hypot(p[0]+28.361,p[1]-38.702)>.554)stool(r,...p,a,round,round?[1,5,7,14].includes(j):j===0)
        pos+=round?.671:1.25
        j++
      }
      finishArc()
      offset+=w
    }
  }
  ledge(bend,true)
  const arc:Ring=Array.from({length:17},(_,i)=>lifeCentre(19.668,-.974-.03*i))
  pos=.399
  ledge(arc,false)
  for(const [x,z,a] of [[-7.793,31.409,.088],[-18.972,35.139,.684]]){
    m.frame(x,0,z,a,()=>{
      m.box(0,.425,0,1.708,.846,.651,ivory,PANEL)
      m.box(0,.867,0,1.747,.048,.713,dark,STONE)
      for(let j=-1;j<=1;j++){
        m.box(.56*j,.438,-.328,.552,.773,.023,ivory,PANEL)
        m.box(.56*j,.773,-.358,.102,.023,.036,silver,STEEL)
        m.box(.555*j,.963,0,.517,.149,.338,j?0x363634:ink,STEEL)
      }
    })
    r.block(...east(x,z),1.753,.748,ea+a,1.036,false)
  }
}
function table(r:Room,u:number,v:number,a:number,width:number,count:number,ends=false){
  const {m}=r,w=width,d=ends?.813:count===8?1.118:.746
  const p=east(u,v),yaw=ea+a
  const finishCourt=tableGroup(r,'court',...p,yaw,w,d,.7645)
  m.frame(u,0,v,a,()=>{
    m.box(0,.725,0,w,.056,d,0xb99774,BOARD)
    m.box(0,.757,0,w+.004,.015,d+.004,0xe8dcbb,PLASTER)
    const n=Math.max(1,Math.round(w/1.41))
    for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w
      m.box(x,.046,0,.46,.043,.46,0x383637,STEEL)
      m.post(x,.036,0,.697,.044,0x564f47,7,.042,STEEL)
    }
    if(r.rnd()<.29)cup(m,.253,.767,-.071)
  })
  r.block(...p,w+(ends?.724:.007),d+.721,yaw,.773,false)
  for(let j=0;j<count;j++)for(const s of [-1,1]){
    const t=local(...p,yaw,w*((j+.5)/count-.5),s*(d*.5+.223))
    r.prop('chair-black',...t,yaw+(s===1?pi:0)+.041*(r.rnd()-.5))
  }
  if(ends)for(const s of [-1,1])r.prop('chair-black',...local(...p,yaw,s*(w*.5+.214),0),yaw-s*half)
  finishCourt()
}
export function diningRoom(r:Room){
  const {m}=r
  const p=east(0,0)
  r.zone('SLC Marketplace',...east(-11.643,50.913),23.181,30.271,ea)
  m.frame(p[0],0,p[1],ea,()=>{
    ledges(r)
    for(const v of [35.51,38.052,40.814,43.414,48.881,51.624,54.375,57.872,60.507,63.108])table(r,-1.811,v,0,1.79,3)
    for(const v of [47.371,55.97])table(r,-6.472,v,half,6.034,8)
    for(const [x,z,n] of [[-15.011,44.846,3],[-14.819,53.791,2],[-14.126,58.129,1],[-12.162,42.116,4],[-11.986,53.34,4],[-9.518,41.348,4],[-9.136,53.218,4],[-6.601,41.606,1],[-6.446,60.606,1]]){
      for(let j=0;j<n;j++)table(r,x+.058*j,z+j*2.416,0,.893,1,true)
    }
    // Pairs of tables follow the curved edge of the lower roof.
    for(const [radius,start,end,n] of [[17.744,-1.504,-1.163,4],[15.176,-1.497,-1.112,4],[12.712,-1.482,-1.266,3],[17.256,-.751,-.105,6],[13.227,-.426,-.097,3],[13.183,.386,.624,2],[13.199,.925,1.221,3]]){
      for(let j=0;j<n;j++){
        const a=start+(end-start)*j/(n-1),[x,z]=lifeCentre(radius,a)
        if(inRing(...east(x,z),foodWell))continue
        table(r,x,z,a+half,1.154,2)
      }
    }
    const columns:Pt[]=[[-13.641,39.427],[-10.943,44.102],[-18.565,44.359],[-20.375,51.091],[-14.981,51.092],[-18.568,57.823],[-10.939,58.079],[-13.624,62.746]]
    for(const [x,z] of columns){
      m.post(x,-.015,z,lifeHead+.023,.311,0xbfbab1,18,.311,STONE)
      r.barriers.circle(...r.world(...east(x,z)),.315,r.y-.07,lifeHead+.103,true)
    }
    for(let i=0;i<30;i++){
      const a=(i+.5)*pi/30-half
      const [x,z]=lifeCentre(16.722,a)
      m.box(x,4.471,z,.303,.972,1.782,0xd2cdc2,PLASTER,a)
      m.box(x,4.034,z,.312,.084,1.791,0x928d87,STONE,a)
      m.box(x,4.836,z,.324,.081,1.792,0xa19e97,STEEL,a)
      if(i%2===0){
        const [u,v]=lifeCentre(14.417,a)
        m.box(u,4.563,v,3.991,.062,.069,0xfff8e9,LIGHT,a)
      }
    }
    m.box(-3.337,2.672,51.196,6.534,.131,33.879,0xe8e6df,PANEL)
    for(let j=0;j<16;j++)m.box(-3.809,2.589,34.887+j*2.122,4.092,.036,.067,0xfffbe9,LIGHT)
  })
}
