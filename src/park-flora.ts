import {action as boardAction} from './things/localized-text-system/controls.ts'
import {local,random,segments,type Pt} from './geo.ts'
import {gardenGuide} from './field-guides.ts'
import {Batch,BRICK,LIGHT,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {fixture,picnicTable} from './park-kit.ts'
import {butterflies} from './park-butterflies.ts'
import {arborPosts,butterflyWalk,butterflyYaw,floralYaw,garden,gardenPlate,gardenStop,gardenUV} from './park-flora-plan.ts'
import {planting} from './park-planting.ts'
import type {CampusProps} from './site.ts'

const limestone=0xd7c7af,cream=0xe2d6bb,brick=0xab6342,bronze=0x343936,pi=Math.PI

function climbingVine(m:Batch,u:number,v:number){
  const rnd=random(Math.floor(2534+u*117+v*857))
  for(let i=0;i<3;i++){
    const angle=rnd()*6.28
    const point=(t:number):V=>{
      const a=angle+11*t
      const f=1.372-t*.327+.038*Math.sin(11*t)
      return [u*f+.192*Math.sin(a),3.474*t-.036,v*f+.162*Math.cos(a)]
    }
    const color=tint(0x766344,.844+rnd()*.566)
    for(let j=0;j<16;j++){
      const r=(.037-j*.00124)*(i===0?1.38:.653)
      m.tube(point(j/16),point((j+1)/16),r,r*.941,color,5,WOOD,false)
      if(j<6||j%3!==1)continue
      const p=point(j/16),q=point((j+2)/16)
      m.tube(p,[q[0]+.325*Math.sin(j),q[1]+.113,q[2]+.217*Math.cos(j)],r*.647,.004,color,4,WOOD,false)
    }
  }
}
function post(m:Batch,u:number,v:number){
  m.frame(u,0,v,0,()=>{
    m.box(0,.392,0,.664,.984,.664,brick,BRICK)
    m.box(0,.894,0,.699,.038,.699,0x835034,BRICK)
    m.box(0,.958,0,.767,.094,.767,limestone,STONE)
    m.box(0,1.084,0,.421,.164,.421,limestone,STONE)
    m.box(0,1.192,0,.383,.068,.383,cream,WOOD)
    m.box(0,2.123,0,.298,1.809,.298,cream,WOOD)
    for(let side=0;side<4;side++)m.frame(0,0,0,side*pi/2,()=>{
      for(const a of [-.097,0,.097])m.box(a,2.126,.15,.029,1.812,.013,limestone,WOOD)
    })
    m.box(0,3.049,0,.356,.079,.356,cream,WOOD)
    m.box(0,3.152,0,.411,.123,.411,limestone,WOOD)
    m.box(0,3.227,0,.476,.065,.476,cream,WOOD)
  })
  const point=(t:number):V=>[u*Math.cos(pi*t*.5),3.264+1.115*Math.sin(pi*t*.5),v*Math.cos(pi*t*.5)]
  for(let i=0;i<9;i++)m.tube(point(i/9),point((i+1)/9),.089,.089,0xa08968,5,WOOD,false)
  climbingVine(m,u,v)
}
function arbor(site:CampusProps){
  const y=site.plan.terrain.at(...garden(0,0))
  const wall=site.physics.outdoor
  for(const [a,b,d,yaw] of segments(arborPosts,true)){
    const [u,v]=local(...a,yaw,d*.5,0)
    const [x,z]=garden(u,v)
    const p=garden(...a)
    wall.box(...p,.664,.664,floralYaw,y-.182,1.192)
    wall.box(...p,.315,.315,floralYaw,y+.97,2.258)
    if(a[1]===b[1])continue
    wall.box(x,z,d-.532,.45,floralYaw+yaw,y-.164,.641,false)
    site.seat(x,y+.025,z,floralYaw+Math.atan2(-u,-v))
  }
  fixture(site,garden(0,0),floralYaw,m=>{
    for(const [a,b,d,yaw] of segments(arborPosts,true)){
      post(m,...a)
      const [u,v]=local(...a,yaw,d*.5,0)
      m.box(u,3.307,v,d+.39,.166,.243,0xaa976f,WOOD,yaw)
      m.box(u,3.42,v,d+.457,.056,.279,0xb49e79,WOOD,yaw)
      if(a[1]===b[1])continue
      m.box(u,.142,v,d-.317,.494,.419,brick,BRICK,yaw)
      m.box(u,.434,v,d-.298,.094,.484,limestone,STONE,yaw)
    }
    m.post(0,4.298,0,.179,.194,0x725d47,6)
  },y)
}

// Tilt a completed sign about its long edge. The glyph atlas and the
// printed garden plan share the same local face coordinates.
function tiltPage(m:Batch,start:number,yaw:number){
  const pivot=m.world(0,1.039,0)
  const s=Math.sin(yaw),c=Math.cos(yaw),a=Math.cos(.913),b=Math.sin(.913)
  for(const values of [m.positions,m.normals]){
    const pos=values===m.positions
    for(let i=start;i<values.length;i+=3){
      const x=values[i]-(pos?pivot[0]:0),y=values[i+1]-(pos?pivot[1]:0),z=values[i+2]-(pos?pivot[2]:0)
      const v=x*s+z*c,d=v*(a-1)-y*b
      values[i]+=s*d
      values[i+1]+=y*(a-1)+v*b
      values[i+2]+=c*d
    }
  }
}
function plaque(site:CampusProps){
  const yaw=floralYaw+.948
  const [x,z]=gardenPlate
  const y=fixture(site,gardenPlate,yaw,m=>{
    for(const side of [-1,1])m.box(side*.324,.424,0,.091,1.165,.086,bronze,STEEL)
    const start=m.positions.length,face=0xebe6d5,ink=0x273f3d
    m.box(0,1.039,0,1.128,.768,.049,bronze,STEEL)
    m.face(0,1.039,.026,1.106,.742,face)
    site.gfx.poster.sign(m,'Victorian Garden',0,1.294,.029,1.014,.113,0,face,ink)
    m.box(0,1.209,.029,1,.01,.004,ink)
    const x=-.259,y=.961
    m.tube([x,y,.027],[x,y,.032],.216,.216,0x697949,36)
    m.tube([x,y,.033],[x,y,.036],.077,.077,0x39573a,6)
    for(let i=0;i<8;i++){
      const t=i*pi*.25-.167
      m.tube([x,y,.038],[x+.212*Math.sin(t),y+.212*Math.cos(t),.038],.007,.007,face,5)
    }
    for(const [i,label] of ['Arbour','Perennials','Circular walk'].entries()){
      m.face(.051,1.107-.093*i,.029,.033,.032,0x76864d)
      site.gfx.poster.sign(m,label,.286,1.107-.093*i,.029,.389,.048,0,face,ink)
    }
    site.gfx.poster.sign(m,'Waterloo Park',.262,.784,.029,.444,.064,0,ink,face)
    tiltPage(m,start,yaw)
  })
  site.physics.outdoor.box(x,z,1.121,.594,yaw,y-.113,1.384)
  site.points.add({x,z,y,...boardAction('city.prompt.take-a-garden-guide'),radius:1.73,book:gardenGuide},x,z,1.73)
}
function gardenPaths(site:CampusProps){
  const paths=site.plan.data.streets.filter(q=>q.type==='foot'&&q.p.every(p=>Math.hypot(...gardenUV(...p))<21.37))
  site.add(...garden(0,0),m=>{
    // Golden screenings, laid over the mapped aggregate. Follow the
    // grade and use short radial fans to round off the intersections.
    const tan=0xc4a586,gravel=46
    const ground=([x,z]:Pt,h=.019):V=>[x,h+site.plan.terrain.at(x,z),z]
    for(const s of paths){
      const w=s.w*.491
      for(const [a,b,d,theta] of segments(s.p)){
        const n=Math.ceil(d/.663)
        const point=(i:number,k:number)=>ground(local(...a,theta,i*d/n,k*w))
        for(let i=0;i<n;i++)m.quad(point(i,1),point(i+1,1),point(i+1,-1),point(i,-1),tan,gravel)
        const end=(t:number)=>ground(local(...b,t*pi/7,w,0),.024)
        for(let i=0;i<14;i++)m.tri(ground(b,.024),end(i),end(i+1),tan,gravel)
      }
    }
    for(let j=0;j<28;j++){
      const edge=(k:number)=>ground(garden(Math.cos(k*pi/14)*1.848,Math.sin(k*pi/14)*1.848),.027)
      m.tri(ground(garden(0,0),.027),edge(j+1),edge(j),tan,gravel)
    }
  })
}
function approach(site:CampusProps){
  picnicTable(site,garden(-3.647,23.697),floralYaw+1.524)
  for(const v of [23.177,31.115,39.378])for(const side of [-1,1]){
    const p=garden(-.423+2.051*side,v)
    const y=fixture(site,p,floralYaw,m=>{
      m.post(0,-.083,0,.168,.174,0xb5b09a,9,.163,STONE)
      m.post(0,.068,0,.651,.093,bronze,9,.093,STEEL)
      m.post(0,.718,0,.071,.092,0xf6ebca,10,.107,LIGHT)
      m.post(0,.788,0,.051,.126,bronze,10,.121,STEEL)
      m.post(0,.837,0,.02,.113,0x575851,10,.092,STEEL)
    })
    site.gfx.air?.add(p[0],y+.731,p[1],4.43,.55)
    site.physics.outdoor.circle(...p,.112,y-.091,.949)
  }
}

export function floralGardens(site:CampusProps){
  const {areas}=site.plan.data
  const patch=areas.find(a=>a.name==='Butterfly Garden'&&a.p[0][0]>900)
  if(patch){
    planting(site,patch.p)
    butterflies(site,butterflyWalk,butterflyYaw)
  }
  if(!areas.some(a=>a.name==='Victorian Garden'))return
  arbor(site)
  gardenPaths(site)
  plaque(site)
  approach(site)
  planting(site)
  butterflies(site,gardenStop,floralYaw+pi-.368)
}
