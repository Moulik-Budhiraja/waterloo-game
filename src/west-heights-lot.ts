import type {CampusProps} from './site.ts'
import {local,segments,type Ring} from './geo.ts'
import {GLASS,PAINT,STEEL,type Batch,type V} from './mesh.ts'
import {paint} from './streets-paint.ts'
import {heightsLot,heightsParking as at,heightsYaw,shuttle} from './west-heights-plan.ts'

const white=0xe9e8e1,trim=0x333337,tyre=0x191a1c,glass=0x263743
const chrome=0xb9b9ba,grey=0x63646a,marker=0xe4b354,red=0xaa2e32

// The high-roof shuttle is parked diagonally beyond the end of the
// second row. Its passenger door faces the reserved loading space.
function minibus(m:Batch){
  const profile=[
    [-3.162,.713,.927],[-2.881,.938,.968],[-2.087,1.105,1.002],
    [-1.479,2.024,.941],[-1.169,2.401,.904],[-.839,2.478,.893],
    [2.946,2.488,.891],[3.109,2.323,.946],[3.126,1.917,.987]
  ]
  for(let j=1;j<profile.length;j++){
    const [z,y,r]=profile[j-1],[b,h,w]=profile[j]
    m.quad([-r,y,z],[-w,h,b],[w,h,b],[r,y,z],j===3?glass:white,j===3?GLASS:PAINT)
    for(const s of [-1,1]){
      const top:V=[r*s,y,z],next:V=[w*s,h,b],right:V=[s,.516,b],left:V=[s,.516,z]
      if(s>0)m.quad(top,next,right,left,white,PAINT)
      else m.quad(next,top,left,right,white,PAINT)
      if(j===3){
        m.tube(top,next,.046,.046,white,6,PAINT,false)
        m.tube([s*.588,1.139,-2.095],[s*.079,1.19,-2.048],.013,.013,trim,6,STEEL,false)
      }
    }
  }
  m.box(0,.458,0,2.021,.361,6.265,white,PAINT)
  m.box(0,.362,-3.152,1.993,.269,.129,trim)
  m.box(0,.65,-3.102,1.053,.433,.192,tyre)
  for(let j=0;j<=5;j++)m.box(0,.524+j*.061,-3.203,1.044,.016,.017,chrome,STEEL)
  m.box(0,.327,-3.224,.456,.176,.029,0xc9d1d3)
  m.box(0,1.35,3.073,1.921,1.944,.142,white,PAINT)
  m.box(0,1.271,3.155,.035,1.906,.017,grey)
  m.box(0,.278,3.16,2.003,.189,.158,trim)
  m.box(.286,.826,3.164,.431,.195,.033,grey)
  m.box(.286,.826,3.187,.397,.158,.027,0xeae8dd)
  m.box(0,2.31,3.171,.514,.078,.064,red)
  m.box(.083,2.563,1.13,1.246,.196,.936,white,PAINT)
  for(let j=0;j<5;j++)m.box(.083,2.67,.881+j*.135,.796,.03,.038,grey)
  for(const s of [-1,1]){
    const x=s*1.008
    m.box(s*.747,.726,-3.107,.342,.205,.102,0xded9c8,STEEL)
    m.box(s*.913,.736,-3.104,.077,.198,.097,marker,PAINT)
    m.box(s*.836,1.122,3.167,.112,.822,.033,red)
    m.box(s*.836,1.181,3.19,.107,.143,.027,0xc6c3bc)
    m.box(s*.422,1.713,3.164,.753,.631,.036,glass,GLASS)
    m.box(x,.577,-.021,.029,.114,5.994,trim)
    m.box(x,.924,-1.109,.039,.051,.238,trim)
    m.box(s*1.118,1.303,-1.696,.276,.054,.058,trim)
    m.box(s*1.235,1.407,-1.666,.137,.283,.232,trim)
    m.box(s*1.235,1.407,-1.539,.109,.249,.023,chrome,STEEL)
    const a:V=[x,1.142,-1.957],b:V=[x,1.987,-1.387],c:V=[x,1.987,-.687],d:V=[x,1.142,-.687]
    if(s>0)m.quad(a,b,c,d,glass,GLASS)
    else m.quad(d,c,b,a,glass,GLASS)
    for(const u of [-.612,.595,1.797,2.947])m.box(x,1.568,u,.031,.953,.063,trim)
    for(let i=0;i<3;i++){
      m.box(x,1.587,-.006+i*1.189,.025,.855,1.17,glass,GLASS)
      m.box(s*1.031,1.802,-.006+i*1.189,.022,.046,1.17,trim)
    }
    for(const z of [-1.943,2.012]){
      const axle=(d:number):V=>[s*d,.363,z]
      m.tube(axle(.816),axle(1.058),.369,.369,tyre,17)
      m.tube(axle(1.059),axle(1.083),.244,.243,chrome,15,STEEL)
      m.tube(axle(1.083),axle(1.107),.184,.176,grey,13)
      m.tube(axle(1.109),axle(1.123),.081,.072,chrome,9,STEEL)
      for(let i=0;i<7;i++){
        const theta=i*Math.PI*2/7
        m.tube([s*1.104,.363,z],[s*1.109,.363+.197*Math.cos(theta),z+.197*Math.sin(theta)],.016,.037,chrome,5,STEEL,false)
      }
    }
  }
  m.box(1.041,1.013,-.389,.026,.059,.266,trim)
  m.box(1.003,.224,-.056,.332,.089,1.087,trim)
}

const cones=[28.099,32.112]
const triangles:Ring[]=[
  [[40.513,10.341],[40.868,5.894],[54.337,3.978],[54.191,4.571],[50.823,5.354],[47.382,6.614],[43.763,8.265]],
  [[32.588,22.109],[36.867,27.124],[32.426,26.668]]
]
export function heightsForecourt(site:CampusProps){
  if(!site.plan.data.areas.some(a=>a.lot===heightsLot))return
  const {u,v,yaw}=shuttle,[x,z]=at(u,v)
  const ground=site.plan.terrain
  const wheel=(s:number,t:number)=>ground.at(...local(x,z,yaw,s,t))
  const axle=(s:number)=>.5*(wheel(s,-1.943)+wheel(s,2.012))
  const y=.5*(axle(.957)+axle(-.957))
  const across=(axle(.957)-axle(-.957))/1.914
  const along=(wheel(0,2.012)-wheel(0,-1.943))/3.955
  const slopeX=across*Math.cos(yaw)+along*Math.sin(yaw)
  const slopeZ=along*Math.cos(yaw)-across*Math.sin(yaw)
  site.physics.outdoor.box(x,z,2.104,6.464,yaw,y-.163,2.881)
  site.physics.outdoor.line(local(x,z,yaw,0,-2.154),local(x,z,yaw,0,2.154),1.036,y-.161,y+2.522)
  for(const u of cones){
    const [a,b]=at(u,22.691)
    site.physics.outdoor.circle(a,b,.134,ground.at(a,b)-.068,.586)
  }
  site.add(x,z,m=>{
    for(const tri of triangles)for(const [a,b] of segments(tri,true))paint(m,ground,at(...a),at(...b),.128,0xe9bb63)
    // Two bright parking cones stand either side of the last bay.
    for(const u of cones){
      const [a,b]=at(u,22.691)
      m.frame(a,ground.at(a,b),b,heightsYaw,()=>{
        m.box(0,.038,0,.278,.066,.276,trim)
        m.post(0,.063,0,.458,.114,0xe46729,9,.037)
        m.post(0,.318,0,.089,.076,white,9,.061)
      })
    }
    const offset=m.positions.length
    m.frame(x,y-.019,z,yaw,()=>minibus(m))
    for(let i=offset;i<m.positions.length;i+=3){
      m.positions[i+1]+=slopeX*(m.positions[i]-x)+slopeZ*(m.positions[i+2]-z)
      const ny=m.normals[i+1],nx=m.normals[i]-slopeX*ny,nz=m.normals[i+2]-slopeZ*ny
      const h=Math.hypot(nx,ny,nz)
      if(h>0){m.normals[i]=nx/h;m.normals[i+1]=ny/h;m.normals[i+2]=nz/h}
    }
  })
}
