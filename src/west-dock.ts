import {cap} from './things/ledge-grab-and-mantle/caps.ts'
import {Batch,BRICK,GLASS,LIGHT,STEEL,STONE} from './mesh.ts'
import type {CampusProps} from './site.ts'
import type {Graphics} from './graphics.ts'
import {vBase,vDock,vWorld,vYaw,vSidewalk} from './west-plan.ts'
import {fixture} from './park-kit.ts'
import {brick,cream,gold,half,iron,pi,trim} from './west-shell.ts'

const steel=0x9a9c9c,white=0xecebe7,black=0x232323

// The truck bay sits about 1.2 m lower than the community centre. The
// receiving door is beside it, reached from the path or the short stair.
export function dockWall(m:Batch,gfx:Graphics,near:boolean){
  for(const u of [-8.643,-5.174]){
    m.box(u,1.492,-31.996,3.109,3.117,.146,iron,STEEL)
    m.box(u,1.463,-32.087,2.823,2.957,.091,steel,STEEL)
    for(const k of [-1,1]){
      m.box(u+k*1.269,-.433,-32.079,.223,.856,.236,black)
      m.box(u+k*1.513,1.422,-32.041,.116,2.87,.172,gold)
    }
    m.box(u,-.132,-32.026,2.276,.173,.224,0x525451,STEEL)
    if(!near)continue
    for(let j=0;j<18;j++)m.box(u,.105+j*.156,-32.139,2.812,.019,.028,trim)
    for(const k of [-1,0,1]){
      m.box(u+k*.871,1.586,-32.146,.648,.345,.03,iron)
      m.face(u+k*.871,1.586,-32.165,.573,.268,0x455764,GLASS,pi)
    }
  }
  const {x}=vDock
  m.box(x,3.74,-31.866,1.545,2.018,.291,brick,BRICK)
  m.box(x,2.89,-32.037,1.472,.305,.106,iron)
  gfx.poster.sign(m,'Receiving',x,2.888,-32.099,1.153,.227,pi,iron,cream)
  gfx.poster.sign(m,'EXIT',x,2.94,-31.711,.958,.245,0,0x24734a,cream)
  m.box(-7.819,3.37,-32.237,8.138,.226,.944,trim,STEEL)
  for(const u of [x,-8.642,-5.175]){
    m.box(u,3.231,-32.184,.849,.067,.158,0xfff4cf,LIGHT)
    m.box(u,3.571,-32.053,.276,.164,.141,iron)
    m.face(u,3.575,-32.13,.221,.116,0xfff1c9,LIGHT,pi)
  }
}

// A short-wheelbase box van occupies the east berth in both the 2018
// cloud and the 2026 orthophoto. The swept front leaves the west bay clear.
function delivery(site:CampusProps){
  const p=vWorld(-5.117,-35.655)
  const base=fixture(site,p,vYaw+pi,m=>{
    m.box(0,.677,-.191,1.571,.338,5.909,black)
    m.box(0,2.267,-1.212,2.389,2.477,4.344,white,STEEL)
    m.box(0,.963,-1.212,2.422,.171,4.359,steel,STEEL)
    m.box(0,3.519,-1.212,2.435,.076,4.375,trim,STEEL)
    m.box(0,.948,2.09,2.139,.847,1.961,white,STEEL)
    m.box(0,1.326,1.541,2.124,.539,1.121,white,STEEL)
    m.box(0,1.662,1.569,2.048,.916,1.031,0x313843,GLASS)
    m.box(0,2.177,1.516,2.146,.152,1.118,white,STEEL)
    m.box(0,2.458,1.118,2.096,.433,.377,white,STEEL)
    m.quad([-1.042,1.349,2.552],[1.042,1.349,2.552],[1.042,2.123,2.056],[-1.042,2.123,2.056],0x465764,GLASS)
    m.box(0,.617,3.068,2.139,.238,.182,steel,STEEL)
    m.box(0,1.013,3.076,1.223,.453,.059,black)
    for(let j=0;j<5;j++)m.box(0,.854+j*.078,3.118,1.153,.029,.054,trim,STEEL)
    m.box(0,.638,3.181,.342,.167,.052,white)
    for(const side of [-1,1]){
      const a=side*half,x=side*1.059
      m.box(x,1.527,1.064,.128,1.336,.13,white,STEEL)
      m.tube([x,1.309,2.545],[x,2.147,2.039],.052,.061,white,6,STEEL)
      m.box(x,1.587,1.566,.065,.834,.852,iron,GLASS)
      m.box(x,.619,1.546,.225,.087,1.079,steel,STEEL)
      m.box(side*1.118,1.213,1.305,.051,.064,.219,black)
      m.box(side*1.187,1.452,2.104,.339,.037,.072,black)
      m.box(side*1.334,1.62,2.134,.128,.409,.249,iron)
      m.box(side*.826,1.034,3.081,.386,.207,.074,cream)
      m.box(side*.948,.881,3.083,.175,.063,.066,0xe8ad43)
      for(const v of [-2.294,2.368]){
        const axis=(u:number):[number,number,number]=>[side*u,.424,v]
        m.tube(axis(.851),axis(1.16),.423,.423,0x252325,18)
        m.tube(axis(1.159),axis(1.189),.236,.226,steel,14,STEEL)
        m.tube(axis(1.188),axis(1.214),.126,.106,trim,10,STEEL)
      }
      for(const v of [-3.344,.927])m.box(side*1.207,2.259,v,.074,2.463,.091,trim,STEEL)
      for(let j=0;j<19;j++){
        const v=-3.238+j*.222
        m.box(side*1.198,2.252,v,.023,2.384,.029,0xd9d8d4,STEEL)
        if(j%3===0)m.box(side*1.217,.949,v,.027,.073,.279,j%2?0xbc382c:white)
      }
      m.box(side*1.228,2.297,-1.169,.038,.588,2.528,white)
      site.gfx.poster.sign(m,'WATERLOO',1.251*side,2.298,-1.169,2.349,.453,a,white,black)
    }
  })
  site.physics.outdoor.box(...vWorld(-5.117,-34.434),2.443,4.501,vYaw,base-.104,3.671)
  site.physics.outdoor.box(...vWorld(-5.117,-37.719),2.29,2.237,vYaw,base-.141,2.497)
}

export function dockSite(site:CampusProps){
  const {x,w,back,front,low}=vDock,high=vBase+.025
  const step=(back-front)/7
  const upper=high-low
  const outside=site.physics.outdoor
  const [ox,oz]=vWorld(0,0)
  site.add(...vWorld(x,back),m=>m.frame(ox,0,oz,vYaw,()=>{
    m.box(x,high-.682,-32.393,w,1.363,1.103,0xa7a499,STONE)
    for(let j=0;j<7;j++){
      const v=front+step*(j+.5),h=low+upper*(j+1)/7
      m.box(x,h-.296,v,w,.592,step+.008,0xa8a69f,STONE)
      m.box(x,h+.009,v-step*.387,w-.058,.016,.051,0xb18c42,STEEL)
    }
    for(const k of [-1,1]){
      const u=x+k*w*.5
      m.tube([u,low+1.061,front],[u,high+1.061,back],.027,.027,iron,7,STEEL)
      for(const [v,y] of [[front,low],[(front+back)*.5,low+upper*.5],[back,high]]){
        m.post(u,y-.107,v,1.171,.028,iron,7,.028,STEEL)
      }
      if(k>0){
        m.tube([u,high+1.061,back],[u,high+1.061,-31.896],.027,.027,iron,7,STEEL)
        m.post(u,high-.083,-32.068,1.147,.026,iron,7,.026,STEEL)
      }
    }
    for(let i=0;i<12;i++){
      const a=-32.012-1.52*i,b=a-1.52,h=vSidewalk(a),j=vSidewalk(b)
      m.quad([-14.791,h,a],[-11.798,h,a],[-11.798,j,b],[-14.791,j,b],0xb6b2a8,STONE)
      m.quad([-11.798,h,a],[-11.798,h-1.481,a],[-11.798,j-1.481,b],[-11.798,j,b],0xa4a197,STONE)
      if(i===0)continue
      m.post(-11.896,h-.218,a,1.281,.031,iron,8,.031,STEEL)
      for(const d of [.5,1.049])m.tube([-11.896,h+d,a],[-11.896,j+d,b],.024,.024,iron,7,STEEL)
    }
  }))
  outside.line(vWorld(-11.896,-33.521),vWorld(-11.896,-50.219),.043,8.346,11.012)
  const rail=outside.line(vWorld(x+w*.5,front),vWorld(x+w*.5,-31.896),.04,8.347,11.027)
  const [cx,cz]=vWorld(x,-32.393)
  cap([rail],{x:cx,z:cz,w,d:1.103,a:vYaw,top:high},'loading dock')
  delivery(site)
}
