import {Batch,BRICK,ROOF,SLATS,STEEL,PLASTER,type V} from './mesh.ts'
import {type Ring} from './geo.ts'
import {gallery,court} from './pac-section.ts'

// The roof survey uses world elevations. The two long sheds have almost
// three times the pitch of the roofs over the end galleries. The centre
// has a much shallower ridge, with four projecting square exhaust towers.
export const wingEaves=8.584,waterEaves=9.648,westEaves=9.913
const grey=0x505457,silver=0xc8c9c5,iron=0x373a3c,wall=0x805943,pearl=0xe1e1d8
const west=-41.474,east=5.184,north=-27.034,south=18.933
const smallOuter=-54.824,lockerOuter=17.948
const sideN=-22.618,sideS=14.534
const endL=-37.224,endR=-.368,endS=29.689,endN=-37.932
const bay=0xb0b2b1

function roof(m:Batch,a:V,b:V,c:V,d:V,col:number){
  if((c[0]-a[0])*(b[2]-a[2])>(b[0]-a[0])*(c[2]-a[2]))m.quad(a,b,c,d,col,ROOF)
  else m.quad(d,c,b,a,col,ROOF)
}
function cheek(m:Batch,a:V,b:V,lo:number,col:number,kind=BRICK){
  const p:V=[a[0],lo,a[2]],q:V=[b[0],lo,b[2]]
  m.quad(p,q,b,a,col,kind);m.quad(a,b,q,p,col,kind)
}
function shed(m:Batch,x:number,z:number,X:number,Z:number,h:number,H:number,col:number,slopeX:boolean,near:boolean){
  const v=(s:number,t:number):V=>[x+s*(X-x),h+(H-h)*(slopeX?s:t),z+t*(Z-z)]
  const corners=[v(0,0),v(0,1),v(1,1),v(1,0)] as const
  roof(m,...corners,col)
  for(let j=0;j<4;j++){
    const a=corners[j],b=corners[(j+1)%4]
    cheek(m,a,b,wingEaves-.021,wall,BRICK)
    m.tube(a,b,.114,.114,iron,4,STEEL)
  }
  if(!near)return
  const count=Math.round(Math.abs(slopeX?Z-z:X-x)/.817)
  for(let i=1;i<count;i++){
    const t=i/count
    const p=slopeX?v(0,t):v(t,0),q=slopeX?v(1,t):v(t,1)
    const trim=col===silver?bay:0x626768
    m.tube(p,q,.039,.039,trim,4,STEEL,false)
    if(slopeX&&i%3===0)for(let j=0;j<6;j++){
      const [u,y,w]=v((j+.5)/6,t)
      m.box(u,y+.018,w,.067,.074,.136,iron,STEEL)
    }
  }
}
function hip(m:Batch,s:number,t:number,near:boolean){
  const x=s<0?-41.416:3.773,z=t<0?-26.821:18.914
  const square=(u:number,v:number,outer:number,inner:number,y:number):[V,V,V,V]=>[
    [x-u*s,y,z-v*t],[x+outer*s,y,z-v*t],[x+outer*s,y,z+inner*t],[x-u*s,y,z+inner*t]
  ]
  // Sloping hoods above the four stair cores. They wrap around the
  // masonry shafts, leaving a narrow flat gutter at their lower edge.
  const lip=square(4.283,4.479,7.987,7.621,9.674)
  const inside=square(3.996,4.197,6.893,6.358,9.717)
  const crown=square(1.972,1.994,2.034,2.018,14.563)
  const rebuilt=s>0&&t>0
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    roof(m,lip[i],lip[j],inside[j],inside[i],rebuilt?silver:grey)
    roof(m,inside[i],inside[j],crown[j],crown[i],rebuilt?silver:0x45494a)
    cheek(m,lip[i],lip[j],wingEaves-.027,grey,STEEL)
    m.tube(inside[i],crown[i],.084,.084,rebuilt?pearl:iron,5,STEEL)
    if(near)for(let k=1;k<9;k++){
      const blend=(v:V[])=>v[i].map((a,d)=>a+(v[j][d]-a)*k/9) as V
      m.tube(blend(inside),blend(crown),.033,.033,rebuilt?pearl:grey,4,STEEL,false)
    }
  }
  m.box(x,17.638,z,3.926,6.882,3.984,0xb2a58e,PLASTER)
  m.box(x,21.072,z,4.105,.163,4.154,0xd4d1c5,ROOF)
  m.box(x,21.14,z,3.829,.072,3.896,0x96938a,ROOF)
  for(let j=0;j<4;j++)m.frame(x,0,z,j*Math.PI/2,()=>{
    m.box(0,21.056,2.042,4.195,.253,.123,iron,STEEL)
    if(near){
      m.box(-2.417,16.213,1.842,.911,3.891,.246,0xa99e8c,PLASTER)
      m.tube([-2.802,14.328,1.924],[-6.837,9.708,5.957],.242,.237,0xb4aa96,4,PLASTER)
    }
  })
}
function mainRoof(m:Batch,near:boolean){
  const ridge=-4.054,peak=18.598
  for(const z of [north,south]){
    const a:V=[west,18.322,z],b:V=[east,18.322,z],c:V=[east,peak,ridge],d:V=[west,peak,ridge]
    roof(m,a,b,c,d,pearl)
    cheek(m,a,b,13.907,pearl,PLASTER)
    cheek(m,d,a,13.907,pearl,PLASTER)
    cheek(m,b,c,13.907,pearl,PLASTER)
    m.box((west+east)/2,18.422,z,east-west+.214,.199,.163,0xbabbb5,ROOF)
    if(near)for(let j=1;j<23;j++){
      const x=west+(east-west)*j/23
      m.tube([x,18.325,z],[x,peak+.009,ridge],.026,.026,0xcbcdc5,4,STEEL,false)
    }
  }
  for(const x of [west,east])m.box(x,18.526,ridge,.221,.229,south-north+.143,iron,ROOF)
}
export function pacRoof(m:Batch,outer:Ring,near:boolean){
  const first=m.indices.length
  // The base deck has no surface across the gym or any part of the
  // occupied gallery. A blanket plane here would bisect the climbing bays.
  const cut:Ring=[
    [-56.98,13.377],[-53.009,13.377],[-53.009,14.191],[-43.768,14.191],
    [-43.768,23.241],[-37.119,23.241],[-37.119,29.674],[-.512,29.674],[-.512,30.689],
    [14.041,30.689],[14.041,13.999],[17.814,13.999],[17.814,10.751],[57.132,10.751],
    [57.132,-19.779],[17.741,-19.779],[17.741,-22.309],[8.349,-22.309],
    [8.349,-29.149],[-.438,-29.149],[-.438,-37.303],[-36.196,-37.303],
    [-36.196,-31.168],[-43.541,-31.168],[-43.541,-22.381],[-56.98,-22.381]
  ]
  m.slab(outer,wingEaves,0xc6c7c3,ROOF,[cut])
  m.slab([outer[8],outer[9],outer[10],outer[11],[17.814,-20.126],[17.814,10.876]],waterEaves,0x898987,ROOF)
  m.box(19.842,9.111,-20.087,3.845,1.121,.17,wall,BRICK)
  m.box(-56.784,westEaves-.061,-4.049,3.947,.122,37.241,grey,ROOF)
  m.box(-58.736,5.012,-4.046,.152,9.812,37.224,wall,BRICK)
  for(const z of [-22.638,14.558]){
    m.box(-56.698,5.012,z,4.082,9.807,.14,wall,BRICK)
    m.box(-56.698,9.906,z,4.212,.081,.193,iron,STEEL)
  }
  shed(m,smallOuter,sideN,west,sideS,9.881,16.148,0x565a5b,true,near)
  shed(m,east,sideN,lockerOuter,sideS,16.108,9.842,0x3b4042,true,near)
  shed(m,endL,endN,endR,north,14.059,16.016,0x434647,false,near)
  shed(m,endL,south,endR,endS,16.024,14.064,silver,false,near)
  mainRoof(m,near)
  for(const s of [-1,1])for(const t of [-1,1])hip(m,s,t,near)
  // The lighter rebuilt east stair corner and the four roof fans are
  // visible in the aerial taken after the SLC expansion.
  m.box(7.172,11.759,22.531,15.22,.308,16.861,0xc1c1bb,ROOF)
  m.box(14.71,10.153,22.53,.155,3.442,16.841,0x6f7073,53)
  m.box(-.402,10.153,30.211,.181,3.442,1.326,0x676a6f,53)
  m.box(1.423,10.153,30.799,3.38,3.442,.16,0x676a6f,53)
  for(let j=0;j<4;j++){
    const x=-31.075+j*5.979,z=32.971
    m.box(x,9.186,z,3.177,1.253,2.937,0x8e8c86,SLATS)
    m.box(x,9.834,z,3.319,.149,3.118,0xd6d5d1,STEEL)
    m.post(x,9.9,z,.095,1.229,0x646666,14,1.249,SLATS)
    if(near)for(let k=0;k<4;k++)m.box(x,10.019,z,2.514,.045,.072,silver,STEEL,k*Math.PI/4)
  }
  m.box(-17.641,10.099,-39.657,15.891,1.466,3.339,grey,SLATS)
  m.box(-17.641,10.816,-39.657,16.139,.131,3.449,0x8a8d8a,ROOF)
  daylight(m,first)
  m.slab(gallery,11.391,grey,ROOF,[court])
}

// Clip the inside edges of the overlapping hips, fascias and gutter
// plates. The main floor and gallery are open up to the structural liner.
// Work in the local roof frame while preserving the source material UVs.
function daylight(m:Batch,first:number){
  const [x0,,z0]=m.world(0,0,0),[x1,,z1]=m.world(1,0,0)
  const c=x1-x0,s=z0-z1
  const local=(i:number):V=>{
    const x=m.positions[3*i]-x0,z=m.positions[3*i+2]-z0
    return [x*c-z*s,m.positions[3*i+1],x*s+z*c]
  }
  const split=(a:number,b:number,t:number)=>{
    const i=m.kinds.length
    for(const p of [m.positions,m.normals,m.colors]){
      for(let k=0;k<3;k++)p.push(p[3*a+k]+(p[3*b+k]-p[3*a+k])*t)
    }
    for(let k=0;k<2;k++)m.uvs.push(m.uvs[2*a+k]+(m.uvs[2*b+k]-m.uvs[2*a+k])*t)
    m.kinds.push(m.kinds[a])
    return i
  }
  // Each row is a strip of the stepped gallery footprint. Floor 3 is
  // above the lower corner roofs. The main court has no dropped ceiling.
  const bands=[
    [-36.358,-.568,-37.777,-30.968,11.377],
    [-43.272,-.568,-30.971,-29.066,11.377],
    [-43.272,8.243,-29.07,-22.266,11.377],
    [-43.272,14.275,-22.269,-19.308,11.377],
    [-40.075,14.275,-19.311,14.096,11.377],
    [-40.075,13.858,14.093,18.008,11.377],
    [-43.472,13.858,18.005,22.91,11.377],
    [-37.119,13.858,22.907,29.575,11.377],
    [-.571,13.858,29.572,30.847,11.377],
    [-38.122,2.796,-27.657,17.394,16.617]
  ]
  const src=m.indices.splice(first)
  for(let i=0;i<src.length;i+=3){
    const a=src[i],b=src[i+1],d=src[i+2]
    const low=Math.min(m.positions[a*3+1],m.positions[b*3+1],m.positions[d*3+1])
    if(low>=16.617){m.indices.push(a,b,d);continue}
    const p=local(a),q=local(b),r=local(d)
    const x0=Math.min(p[0],q[0],r[0]),x1=Math.max(p[0],q[0],r[0])
    const z0=Math.min(p[2],q[2],r[2]),z1=Math.max(p[2],q[2],r[2])
    let faces=[[a,b,d]]
    for(const [left,right,near,far,h] of bands){
      if(h<=low||x1<=left||x0>=right||z1<=near||z0>=far)continue
      const kept:number[][]=[]
      for(let f of faces){
        const p1=local(f[0])
        if(p1[1]>=h&&f.every(i=>m.positions[i*3+1]>=h)){kept.push(f);continue}
        for(const [axis,edge,sign] of [[1,h,-1],[0,left,1],[0,right,-1],[2,near,1],[2,far,-1]]){
          if(f.length<3)break
          const inside:number[]=[],outside:number[]=[]
          let u=f[f.length-1],a=sign*(local(u)[axis]-edge)
          for(const v of f){
            const b=sign*(local(v)[axis]-edge)
            if(a*b< -1e-12){
              const k=split(u,v,a/(a-b));inside.push(k);outside.push(k)
            }
            if(b<=1e-9)outside.push(v)
            if(b>=-1e-9)inside.push(v)
            u=v;a=b
          }
          if(outside.length===f.length&&!inside.some(v=>!outside.includes(v))){kept.push(f);break}
          if(outside.length>=3)kept.push(outside)
          f=inside
        }
      }
      faces=kept
      if(!faces.length)break
    }
    for(const f of faces)for(let k=2;k<f.length;k++)m.indices.push(f[0],f[k-1],f[k])
  }
}
