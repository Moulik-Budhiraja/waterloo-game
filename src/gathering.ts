import {redPoint,redSouth,redGrade} from "./union-plan.ts"
import {Batch,WOOD,BOARD,STONE,STEEL,SOIL,tint,type V} from './mesh.ts'
import {local,random,type Pt} from './geo.ts'
import type {CampusProps} from './site.ts'
import {gathering,pavilionHeight,unionWorld,gridAngle,green} from './union-plan.ts'

const pi=Math.PI,half=pi/2
const cedar=0xdbc3a2,wood=0xb98b55,white=0xe4ded1,frame=0x28292c
const polar=(r:number,a:number):Pt=>[r*Math.sin(a),r*Math.cos(a)]
const pos=(r:number,a:number,h:number):V=>[r*Math.sin(a),h,r*Math.cos(a)]
const pigments=[
  [0xcc7259,0xd2906b,0xd8976b,0xba5342,0xc77a5c,0xc99172,0xc48c7c,0xe0aa73,0x965b47,0xcd6a43,0x8e7652],
  [0xe1ae76,0xbf795d,0xca8457,0xa96949,0xb06144,0xd8bb7d,0x876854,0xbd9c6b,0x9c8f79,0xb5844e,0xda9c5d],
  [0x719998,0x607c71,0x759b89,0x6c8470,0x91b6a1,0xa59d72,0x9fb29b,0xae7f5a,0xa8694b,0x86997c,0xca6f51],
  [0x487b81,0x43828a,0x3e737d,0x678d87,0x477678,0x34666c,0x5e8d8c,0x76a295,0xbdc699,0x8ea394,0x9a4c3b]
]
// Clip the coloured diamond shingles at the joints of each canted roof wing.
function shingles(m:Batch,band:number,A:V,B:V,C:V,D:V,rng:()=>number){
  const nx=2*Math.round(Math.hypot(A[0]-B[0],A[2]-B[2])/.784),nz=4
  const project=([u,v]:Pt):V=>{
    const x=u/nx,z=v/nz
    return [0,1,2].map(i=>(A[i]*(1-x)+B[i]*x)*(1-z)+(D[i]*(1-x)+C[i]*x)*z+(i===1?.022:0)) as V
  }
  for(let j=0;j<=nz;j++)for(let i=j%2;i<=nx;i+=2){
    const pts:Pt[]=[]
    if(i===0||j===0)pts.push([i,j])
    if(j)pts.push([i,j-1])
    if(i<nx)pts.push([i+1,j])
    if((i===nx||j===nz)&&!(i===0||j===0))pts.push([i,j])
    if(j<nz)pts.push([i,j+1])
    if(i)pts.push([i-1,j])
    // The centres on a boundary need just three corners. A winding sort
    // also covers the four partial diamonds at the ends of the panel.
    const x=pts.reduce((n,p)=>n+p[0],0)/pts.length,z=pts.reduce((n,p)=>n+p[1],0)/pts.length
    pts.sort((a,b)=>Math.atan2(b[1]-z,b[0]-x)-Math.atan2(a[1]-z,a[0]-x))
    const p=pts.map(project),color=pigments[band][Math.floor(rng()*11)]
    for(let k=2;k<p.length;k++)m.tri(p[0],p[k-1],p[k],color,STEEL)
  }
}
function roof(m:Batch){
  const rng=random(187)
  for(let band=0;band<4;band++){
    const start=2.677+band*1.254,end=start+1.58,top=5.993-.765*band
    for(let wing=0;wing<4;wing++){
      const az=wing*half+.312
      const edge=half-.264
      for(let j=0;j<3;j++){
        const a=az+edge*j/3,b=a+edge/3
        const A=pos(start,a,top),B=pos(start,b,top),C=pos(end,b,top-.555),D=pos(end,a,top-.555)
        m.quad(A,B,C,D,0x966d45,WOOD)
        m.quad(A,D,C,B,0x47473c)
        shingles(m,band,A,B,C,D,rng)
        for(const [r,h] of [[end,top-.567],[start,top]]){
          const l=pos(r,a,h),f=pos(r,b,h),p=pos(r,a,h-.165),v=pos(r,b,h-.165)
          m.quad(l,f,v,p,0x685747,WOOD);m.quad(p,v,f,l,wood,WOOD)
          m.tube(pos(r,a,h-.204),pos(r,b,h-.204),.074,.074,cedar,6,WOOD)
        }
        if(j===0||j===2){
          const angle=j===0?a:b
          m.tube(pos(start,angle,top-.083),pos(end,angle,top-.641),.136,.136,wood,7,WOOD)
          if(!j)m.tube(pos(start+.532,a-.264,top-.351),pos(start+.532,a,top-.351),.095,.095,white,6,STEEL)
        }
        for(let k=0;k<5;k++){
          const t=(k+.5)/5
          const lerp=(P:V,Q:V):V=>[P[0]+(Q[0]-P[0])*t,P[1]-.035,P[2]+(Q[2]-P[2])*t]
          m.tube(lerp(A,B),lerp(D,C),.031,.031,cedar,5,WOOD)
        }
      }
    }
  }
}
function gatheringSpace(site:CampusProps){
  const [X,Z]=gathering,y=pavilionHeight,block=site.physics.outdoor
  site.add(X,Z,m=>m.frame(X,y,Z,0,()=>{
    m.post(0,-.166,0,.164,8.314,0xa06e59,55,8.316,SOIL)
    m.post(0,-.052,0,.062,8.193,0xb57c60,51,8.193,SOIL)
    roof(m)
  }))
  // Thirty-three circular posts, with open radial approaches between the tables.
  const rows=[[6.71,3.087,4],[4.939,4.268,2],[3.319,5.288,2]]
  for(let wing=0;wing<4;wing++){
    const start=wing*half+.312
    for(const [r,h,n] of rows)for(let j=0;j<n;j++){
      const a=start+j*(half-.264)/(n-1)
      const [x,z]=polar(r,a)
      site.add(X+x,Z+z,m=>m.frame(X+x,y,Z+z,a,()=>{
        m.post(0,-.087,0,h+.231,.225,white,16,.219,WOOD)
        m.post(0,-.043,0,.14,.247,frame,12,.247,STEEL)
        m.tube([0,h+.066,0],[0,h+.209,-.74],.108,.088,cedar,6,WOOD)
      }))
      block.circle(X+x,Z+z,.206,y-.023,h)
    }
    const a=start+(half-.264)*.5
    const [x,z]=polar(5.298,a)
    site.add(X+x,Z+z,m=>m.frame(X+x,y,Z+z,a,()=>{
      for(const k of [-1,0,1]){
        const width=k===0?1.012:.519,h=k===0?.768:.467,rad=5.298+k*.903
        const n=k===0?8:4,w=(rad*1.032+.27)/n
        for(let i=0;i<n;i++){
          const alpha=(i-(n-1)/2)*.984/n
          const [u,v]=polar(rad,alpha)
          m.frame(u,0,v-5.298,alpha,()=>{
            const pieces=k===0?6:3
            for(let j=0;j<pieces;j++)m.box(0,h,(j-(pieces-1)*.5)*width/pieces,w*.959,.066,width/pieces-.012,tint(0xe9c490,.98+(j%3)*.039),WOOD)
            if(i%2===0||k!==0)m.box(0,h*.5,0,.086,h-.051,width*.712,0x393939,STEEL)
            m.box(0,h-.091,0,w,.096,.085,frame,STEEL)
          })
        }
      }
    }))
    for(let j=0;j<5;j++){
      const alpha=a+(j-2)*.205
      const p=polar(5.227,alpha)
      block.box(X+p[0],Z+p[1],1.087,2.145,alpha,y-.068,.926,true)
    }
  }
  const [x,z]=polar(3.367,.311+.642)
  block.circle(X+x,Z+z,.194,y-.083,5.439)
  site.add(X+x,Z+z,m=>m.post(X+x,y,Z+z,5.446,.201,white,16,.201,WOOD))
}
function terrace(m:Batch){
  for(const d of [-1,1]){
    for(const s of [-1,1]){
      m.box(d*.88,.351,s*.385,.039,.701,.066,frame,STEEL)
      m.box(d*.76,.192,s*.788,.05,.385,.061,frame,STEEL)
    }
    m.box(d*.88,.105,0,.059,.073,1.743,frame)
    m.box(0,.457,d*.786,2.029,.078,.444,frame)
    for(let t=0;t<8;t++)m.box(0,.51,d*.786+(t-3.5)*.052,2.035,.028,.047,0xba9158,WOOD)
  }
  m.box(0,.755,0,2.166,.071,.935,frame)
  for(let j=0;j<14;j++)m.box(0,.801,(j-6.5)*.061,2.136,.037,.055,0xd8b377,WOOD)
}
export function unionSite(site:CampusProps){
  gatheringSpace(site)
  redSouthCourt(site)
  const block=site.physics.outdoor
  for(const u of [-22.9,-16.127,-10.61,-2.366,5.767])for(const z of [-42.566,-25.145]){
    if(u> -10&&z> -36)continue
    const [x,v]=unionWorld(u,z),y=site.plan.terrain.at(x,v)
    site.add(x,v,m=>m.frame(x,y,v,gridAngle,()=>terrace(m)))
    block.box(x,v,2.095,1.827,gridAngle,y,.866,false)
  }
  for(const [u,v,a] of [[-52.527,40.085,.421],[-47.416,40.672,.458],[-42.294,40.351,.366],[-36.694,40.517,.276],[-47.79,45.407,.306],[-42.079,45.05,.291],[-42.245,50.028,.412]]){
    const [x,z]=unionWorld(u,v),y=site.plan.terrain.at(x,z)
    site.add(x,z,m=>m.frame(x,y,z,a,()=>terrace(m)))
    block.box(x,z,2.114,1.858,a,y,.835,false)
  }
  for(const [u,v] of [[5.367,-44.63],[4.107,-21.672],[5.766,24.475],[4.071,55.896]]){
    const [x,z]=green(u,v),y=site.plan.terrain.at(x,z)
    site.add(x,z,m=>{
      m.post(x,y-.218,z,4.127,.056,frame,10,.049,STEEL)
      m.post(x,y+3.892,z,.332,.09,0xfff8ea,8,.194)
      m.post(x,y+4.208,z,.115,.222,frame,10)
    })
    block.circle(x,z,.079,y,4.159)
  }
}

function redSouthCourt(site:CampusProps) {
  const {x,z,yaw,platform,tread,count,w,ground,top}=redSouth
  const block=site.physics.outdoor
  const rise=(top-ground)/count,end=platform+tread*count
  site.add(x,z,m=>m.frame(x,0,z,yaw,()=>{
    m.box(0,ground+1.446,platform/2-.011,w,2.946,platform+.022,0x887e73,STONE)
    m.box(0,top-.136,platform/2,w,.272,platform+.018,0xd9d6ca,STONE)
    for(let j=0;j<count;j++){
      const y=redGrade(platform+(j+.5)*tread),v=platform+(j+.5)*tread
      m.box(0,y-.148,v,w,.297,tread+.059,0xd1cfc4,STONE)
      m.box(0,y-.018,v+tread*.5+.028,w,.041,.029,0x696964)
    }
    for(const s of [-1,1]){
      const u=s*(w/2+.19)
      // Brick cheek walls follow both runs of the outdoor stair.
      const side=(u:number,v:number,t:number,h:number)=>m.box(u,ground+(h-ground)*.5-.331,v,.402,h-ground+.662,t,0x88543b,1)
      for(let j=0;j<count;j++)side(u,platform+(j+.5)*tread,tread+.011,redGrade(platform+j*tread)+.425)
      side(u,platform/2,platform,top+.435)
      m.box(u,top+.496,platform/2,.484,.141,platform+.069,0x9b9890,STONE)
      m.tube([u,top+.473,platform],[u,ground+.454,end+.072],.289,.289,0xb4b1aa,4,STONE)
      block.line(redPoint(u,0),redPoint(u,end+.143),.219,ground-.527,top+.562,true)
    }
    for(const u of [-3.981,0,3.981]){
      for(let j=0;j<=6;j++){
        const z=platform+tread*3*j
        m.post(u,redGrade(z)-.157,z,1.181,.036,0x8a9294,8,.036,STEEL)
      }
      m.tube([u,top+1.011,platform-.128],[u,ground+1.011,end+.068],.048,.048,0x878e90,9,STEEL)
      for(const v of [platform-.119,end+.042])m.tube([u,redGrade(v)+1.019,v],[u,redGrade(v)+1.019,v+(v<4?-.457:.461)],.047,.047,0x8a9395,9,STEEL)
      block.line(redPoint(u,platform-.474),redPoint(u,end+.368),.043,ground-.316,top+1.043,false)
    }
  }))
}
