import {clinicBase,clinicPublic,clinicWorld as P,clinicYaw as A} from './eye-clinic-plan.ts'
import {eyeMark} from './eye-clinic-skin.ts'
import {STEEL,STONE,type Batch,type V} from './mesh.ts'
import {local} from './geo.ts'
import {paint} from './streets-paint.ts'
import type {CampusProps} from './site.ts'

const paper=0xeeeae4,ink=0x23252a,iron=0x515457,alloy=0xa4a7a5,amber=0xf2c343
export const patientPads=[[36.57,-9.15],[39.45,-9.103]] as const
export const mobileTower={u:-87.112,v:-15.599,y:57.784}

function locator(m:Batch,site:CampusProps){
  for(const s of [-1,1])m.box(s*.739,.692,0,.077,1.609,.08,ink,STEEL)
  m.box(0,1.155,0,1.557,.685,.097,ink)
  m.box(0,1.155,.056,1.482,.628,.027,paper)
  eyeMark(m,-.275,1.224,.084,.252)
  const signs=site.gfx.poster
  signs.sign(m,'WATERLOO',.263,1.295,.083,.705,.139,0,paper,ink)
  signs.sign(m,'EYE INSTITUTE',.247,1.094,.083,.659,.073,0,paper,ink)
  signs.sign(m,'Unit C',.105,.949,.083,.394,.118,0,paper,ink)
  m.quad([-.691,1.161,.078],[-.54,.916,.078],[-.461,.916,.078],[-.568,1.161,.078],ink)
  m.quad([-.691,1.161,.078],[-.568,1.161,.078],[-.461,1.396,.078],[-.54,1.396,.078],ink)
}
function banner(m:Batch,site:CampusProps){
  m.post(0,-.016,0,.052,.259,ink,12)
  m.post(0,.029,0,3.325,.017,ink,6,.012,STEEL)
  const at=(u:number,t:number):V=>{
    const x=-.094*t*t-.476*t*t*t*t*t
    return [x-u*.623,.721+3.225*t+u*.386*(1-t),.023*Math.sin(t*6.42)*u]
  }
  for(let i=0;i<28;i++){
    const t=i/28,f=(i+1)/28,w=1-t**13,v=1-f**13
    m.tube(at(0,t),at(0,f),.014,.015,ink,6)
    for(let j=0;j<8;j++){
      const u=j/8,q=(j+1)/8
      const col=t<.109+u*.157?0xe69d3f:t<.362+u*.107?amber:paper
      const p=at(u*w,t),b=at(q*w,t),c=at(q*v,f),d=at(u*v,f)
      m.quad(p,b,c,d,col);m.quad(d,c,b,p,col)
    }
  }
  for(const a of [0,Math.PI])m.frame(-.361,2.987,.023,a,()=>{
    site.gfx.poster.sign(m,'WATERLOO',0,.093,.027,.518,.108,0,paper,ink)
    site.gfx.poster.sign(m,'EYE INSTITUTE',0,-.031,.027,.523,.075,0,paper,ink)
    eyeMark(m,0,.311,.016,.202)
  })
}

// The lattice tower is on the sight line down the 419 entrance lane.
// Use the raw laser elevation at the top of the array and interpolate
// the taper from the lower, middle and upper bands of returns.
function communicationTower(site:CampusProps){
  const {u,v,y}=mobileTower,[x,z]=P(u,v),base=site.plan.terrain.at(x,z),h=y-base
  site.add(x,z,m=>m.frame(x,base,z,A,()=>{
    const point=(i:number,t:number):V=>{
      const a=i*2*Math.PI/3,r=.781+2.136*Math.max(0,1-t/(h-7.18))
      return [Math.cos(a)*r,t,Math.sin(a)*r]
    }
    for(let k=0;k<3;k++){
      const [a,,b]=point(k,0)
      m.post(a,-.569,b,1.087,.419,0xb2aba4,8,.365,STONE)
      for(let j=0;j<15;j++){
        const t=(h-.155)*j/15,d=(h-.155)*(j+1)/15
        const p=point(k,t),q=point(k+1,t),r=point(k+1,d),s=point(k,d)
        m.tube(p,s,.106-j*.003,.102-j*.003,alloy,6,STEEL,false)
        for(const [a,b] of [[p,q],[p,r],[q,s]])m.tube(a,b,.034,.033,0x767a7a,5,STEEL,false)
      }
      for(const a of [h-.326,h-3.887,h-7.446,h-13.774]){
        const [u,,v]=point(k,a)
        m.frame(u,a,v,Math.atan2(u,v),()=>{
          m.box(0,-.831,.178,1.884,.082,.103,iron)
          for(const s of [-1,0,1]){
            m.box(s*.623,-.805,.359,.314,1.814,.174,0xa6a9a8,STEEL,-s*.35)
            m.box(s*.623,-.805,.211,.147,1.519,.114,0x686e70)
          }
        })
      }
    }
  }))
  for(let k=0;k<3;k++){
    const a=k*2*Math.PI/3
    site.physics.outdoor.circle(...local(x,z,A,2.917*Math.cos(a),2.917*Math.sin(a)),.414,base-.393,3.718)
  }
}

export function clinicSite(site:CampusProps){
  if(!site.plan.data.blocks.some(clinicPublic))return
  const ground=site.plan.terrain
  const place=(u:number,v:number,yaw:number,r:number,h:number,draw:(m:Batch)=>void)=>{
    const [x,z]=P(u,v),y=ground.at(x,z)
    site.add(x,z,m=>m.frame(x,y,z,A+yaw,()=>draw(m)))
    if(r>0)site.physics.outdoor.circle(x,z,r,y-.178,h)
    return [x,z,y] as const
  }
  const [x,z,y]=place(105.627,-22.057,.155,0,0,m=>locator(m,site))
  site.physics.outdoor.box(x,z,1.538,.117,A+.155,y,.889)
  place(17.865,-1.114,-.718,.075,3.228,m=>banner(m,site))
  for(const u of [8.384,9.218])site.physics.outdoor.circle(...P(u,-.706),.063,clinicBase-.126,1.166)
  for(const u of [1.736,16.82,27.024,36.896]) {
    const [x,z]=P(u,-.248)
    site.gfx.air?.add(x,clinicBase+4.191,z,5.812,.61,false)
  }
  // Two large yellow route markings and the bollard-protected service
  // enclosure sit beyond the row of striped patient spaces.
  for(const [u,v] of patientPads){
    site.add(...P(u,v),m=>{
      const at=(x:number,z:number)=>P(u+x,v+z)
      for(const j of [-1,0,1])paint(m,ground,at(-.699,j*.48),at(.699,j*.48),.482,0xf1d662,.025)
      paint(m,ground,at(-.432,0),at(.422,0),.123,0x669483,.039)
      for(const s of [-1,1])paint(m,ground,at(-.437,0),at(-.003,s*.341),.123,0x669483,.04)
    })
  }
  const [a,b,c]=place(40.922,-1.314,0,0,0,m=>{
    m.box(0,1.475,0,4.992,2.652,2.734,0x76797a,STEEL)
    m.box(0,2.816,0,5.13,.093,2.89,0x4f5857)
    for(let i=0;i<6;i++)m.box((i-2.5)*.83,1.461,-1.377,.032,2.671,.035,iron)
    m.box(1.962,2.42,-1.395,.631,.199,.017,paper)
  })
  site.physics.outdoor.box(a,b,4.989,2.731,A,c-.17,3.132)
  for(const u of [37.847,39.335,40.831,42.432,43.905]){
    place(u,-3.324,0,.076,1.254,m=>{
      m.post(0,-.14,0,1.371,.081,amber,8,.078)
      m.post(0,1.217,0,.052,.079,amber,8,.042)
    })
  }
  for(const [u,v] of [[108.031,-21.968],[101.742,-22.471],[96.55,-22.236],[91.425,-22.419]])
    place(u,v,.122*u,.473,.504,m=>m.post(0,-.117,0,.421,.563,0xb0a79c,6,.39,STONE))
  communicationTower(site)
}
