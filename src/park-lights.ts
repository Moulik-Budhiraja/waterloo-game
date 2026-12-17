import {local,sampleLine,segments,type Pt,type Ring} from './geo.ts'
import {Batch,LIGHT,STEEL,STONE} from './mesh.ts'
import {parkLamps} from './park-light-plan.ts'
import {silverDeck} from './park-lake-plan.ts'
import {arc,fixture,stripe} from './park-kit.ts'
import type {CampusProps} from './site.ts'

const metal=0x2f3536,trim=0x44494b,black=0x262929,lens=0xf6f0dc,pi=Math.PI

function lantern(m:Batch,h:number){
  m.post(0,h-.593,0,.113,.161,metal,8,.231)
  m.post(0,h-.481,0,.493,.194,lens,8,.292,LIGHT)
  for(let j=0;j<8;j++)m.frame(0,0,0,j*pi*.25,()=>{
    m.tube([0,h-.493,.189],[0,h,.288],.016,.014,metal,5,STEEL)
  })
  m.post(0,h,0,.054,.372,metal,12,.361,STEEL)
  m.post(0,h+.051,0,.214,.363,trim,8,.084,STEEL)
  m.post(0,h+.264,0,.113,.067,metal,8,.017,STEEL)
}
function head(m:Batch,h:number){
  m.box(0,h-.036,.236,.113,.108,.523,metal,STEEL)
  m.box(0,h-.016,.644,.468,.12,.634,metal,STEEL)
  m.box(0,h-.088,.661,.406,.056,.517,trim)
  m.box(0,h-.114,.676,.354,.026,.449,lens,LIGHT)
}
function banner(m:Batch,h:number){
  m.frame(.018,h-1.632,.503,0,()=>{
    for(const y of [-.718,.717])m.tube([0,y,-.479],[0,y,.431],.025,.023,black)
    for(const side of [-1,1])m.frame(side*.014,0,0,side*pi*.5,()=>{
      m.face(0,0,0,.758,1.382,0x263e6a)
      m.face(0,-.449,.004,.757,.485,0xa13439)
      m.tube([0,.192,0],[0,.192,.01],.213,.213,0xefb131,12)
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const x=s*(.036+.091*i)
        m.tube([x,-.507,.011],[x+.063,-.312,.011],.012,.012,0xe6c179,4)
      }
    })
  })
}

function mast(site:CampusProps,[id,x,z,yaw,kind]:typeof parkLamps[number]){
  const old=kind==='lantern',bridge=kind==='bridge',pair=bridge||kind==='twin'
  const h=old?4.237:kind==='flag'?6.013:kind==='tall'?7.911:pair?5.324:5.086
  const foot=bridge?silverDeck:site.plan.terrain.at(x,z)
  fixture(site,[x,z],yaw,m=>{
    if(bridge){
      m.box(0,-.174,0,.371,.311,2.77,0x713925,STEEL)
      m.box(0,.013,0,.451,.116,.448,trim,STEEL)
    }else{
      const radius=kind==='trail'?.301:.235
      m.post(0,-.143,0,.502,radius,0xaba79c,12,radius-.033,STONE)
      m.post(0,.038,0,.078,radius+.008,0xbcb9ad,12,radius+.008,STONE)
    }
    m.post(0,.067,0,.469,.141,metal,9,.111,STEEL)
    m.post(0,.493,0,h-(old?.945:.49),.083,metal,9,.053,STEEL)
    if(old)lantern(m,h)
    else{
      head(m,h)
      if(pair)m.frame(0,0,0,pi,()=>head(m,h))
      if(kind==='flag'||[66,70,74,78].includes(id))banner(m,h)
    }
  },foot)
  if(!bridge)site.physics.outdoor.circle(x,z,kind==='trail'?.281:.226,foot-.192,h+.363)
  for(const side of pair?[-1,1]:[1]){
    const [u,v]=local(x,z,yaw,0,old?0:.679*side)
    site.gfx.air?.add(u,foot+h-(old?.254:.109),v,h*2.168,old?.759:1.063,true)
  }
}

function paint(site:CampusProps,p:Ring){
  for(const [a,b] of segments(p)){
    site.add(...a,m=>stripe(site,m,[a,b],.089,0xdcbc66,.034,.72))
  }
  for(const centre of [63.1,151.4,238.1,312.77]){
    const a=sampleLine(p,centre),b=sampleLine(p,centre+.38)
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    site.add(...a,m=>{
      for(const side of [-1,1]){
        const line=(points:Ring,w=.052)=>stripe(site,m,points.map(([x,z]):Pt=>local(...a,yaw,x*side,(z+.835)*side)),w,0xeee8d8,.041,.498)
        line([[.724,0],[1.912,0]],.109)
        line([[1.553,-.29],[1.93,0],[1.553,.29]],.097)
        for(const s of [-1,1])line(arc(s*.419,0,.211,12))
        line([[-.419,0],[-.128,-.158],[.141,0],[-.419,0]])
        line([[-.128,-.158],[.262,-.158],[.141,0],[-.128,-.158],[-.226,-.237]])
        line([[.419,0],[.214,-.251],[.382,-.269]])
      }
    })
  }
}

export function trailLights(site:CampusProps){
  for(const q of parkLamps)mast(site,q)
  // City active transportation light 1074. The head points across Waterloop
  // from the rail verge, normal to the trail north of the evolv1 bend.
  mast(site,[1074,-267.07,-1168.35,-1.406,'trail'])
  const path=site.plan.data.streets.find(s=>s.type==='bike'&&s.name==='Laurel Trail'&&s.p[0][0]>1300)
  if(path)paint(site,path.p)
}
