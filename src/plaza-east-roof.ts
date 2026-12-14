import {BOARD,STEEL,SLATS,type Batch,type V} from './mesh.ts'

// 160 University W. Heights in the same datum as the terrain and the
// classified laser returns. The back arm rises a storey above the plaza
// soffit. Its two ridge lines meet at a vertical step in the west slope.
const west=-36.037,front=3.368,rear=-18.836,step=-4.617,end=10.282,edge=60.867
const shingle=0x685045,cap=0x493933,lap=0xb2a08c,steel=0xa8aaa8
const lower=(x:number)=>5.952+.25033*x
const upper=(x:number)=>7.268+.24711*x
const outer=(x:number)=>28.633-.25101*x
const face=(z:number)=>12.996-.2505*z
const back=(z:number)=>16.879+.2495*z
const ridge=(12.996-16.879)/.5,turn=27.97
const high=(28.633-7.268)/(.25101+.24711),low=(28.633-5.952)/(.25101+.25033)
const r0=(upper(turn)-16.879)/.2495,r1=(12.996-upper(turn))/.2505
const r2=(face(ridge)-7.268)/.24711,r3=(face(step)-5.952)/.25033
const bend=(face(front)-5.952)/.25033
const walls=[turn,turn,r2,turn,r3,bend]
const forward=(z:number)=>z<ridge?back(z):face(z)
function plate(z:number,t:number,x:number,u:number,b:number,d:number,y:(x:number,z:number)=>number):V[]{
  return [[x,y(x,z),z],[b,y(b,z),z],[d,y(d,t),t],[u,y(u,t),t]]
}
const returns=[rear,r0,ridge,r1,step,front,end]
const eastPlates:V[][]=[]
for(let i=0;i<returns.length-1;i++){
  const a=returns[i],b=returns[i+1],f=a<step?upper:lower
  const x=walls[i],u=b===step?turn:(walls[i+1]??bend),v=a<step?high:low
  if(a<front)eastPlates.push(plate(a,b,west,west,x,u,(_,z)=>forward(z)))
  eastPlates.push(plate(a,b,x,u,v,v,f),plate(a,b,v,v,edge,edge,outer))
}
export {eastPlates}
function rake(m:Batch,a:V,b:V,h:number,c=lap){
  const u:V=[a[0],h,a[2]],v:V=[b[0],h,b[2]]
  m.quad(u,v,b,a,c,SLATS)
  m.quad(v,u,a,b,c,SLATS)
}

function hoods(m:Batch){
  for(const [x,z,y,r] of [
    [-32.693,-9.519,15.797,.367],[-32.35,-12.47,14.46,.159],[-31.848,-9.39,15.69,.219],
    [-30.351,-9.865,15.826,.471],[-29.509,-9.52,15.64,.209],[-28.09,-15.93,13.44,.233],
    [-21.98,-12.27,14.67,.324],[-20.927,-12.25,15.26,.428],[-20.436,-9.402,15.73,.404],
    [-19.6,-12.95,14.17,.314],[-17.74,-11.83,14.66,.288],[-9.72,-16.004,13.49,.218],
    [-4.27,-15.945,13.42,.238],[-.107,-16.068,13.48,.269],
    [2.92,-11.225,15.42,.433],[4.185,-11.456,15.48,.409],[5.284,-11.427,15.44,.396],
    [8.968,-12.667,15.47,.249],[13.643,-13.94,14.22,.26],[15.26,-16.53,14.09,.23],
    [26.686,-15.78,13.51,.179],[45.282,-12.81,18.47,.503],[45.596,-9.324,18.39,.279],
    [45.86,2.95,17.99,.144],[48.55,-9.40,17.35,.332],[49.45,-9.21,17.39,.383],
    [49.729,-3.874,17.01,.452],[50.72,-3.4,16.96,.193],[53.489,-3.75,16.69,.497]]){
    const bottom=(x>44?outer(x):forward(z))-.196
    const depth=Math.min((y-bottom)*.55,.442)
    m.post(x,bottom,z,y-bottom-depth,r*.664,steel,12,r*.703,STEEL)
    m.post(x,y-depth,z,.077,r*.75,cap,12,r*.83)
    m.post(x,y-depth+.073,z,depth-.106,r,steel,14,r*.988,STEEL)
    m.post(x,y-.057,z,.057,r*1.059,0xe6e4dd,14,r*.973,STEEL)
  }
  for(const [x,z,y,w,d]of [[-27.63,-12.17,14.73,1.256,1.405],[-18.71,-12.37,15.67,1.081,1.803],
    [-3.801,-13.02,14.97,1.255,1.317],[.426,-13.03,15.08,1.307,1.322],[14.06,-16.32,14.55,.913,1.702],
    [31.84,6.46,15.47,1.103,1.113]]){
    m.box(x,y-.849,z,w,1.608,d,0x948f87,BOARD)
    m.box(x,y-.422,z,w+.032,.59,d+.059,0x7d7976,SLATS)
    m.box(x,y-.092,z,w+.092,.119,d+.107,cap)
    m.box(x,y-.022,z,w+.067,.044,d+.104,steel,STEEL)
  }
}

function cornerBlade(m:Batch){
  // Hollow extension over the accessible stall. The tall diagonal wall
  // and the two narrow horizontal members have distinct shadows.
  const colour=0xc3b298
  for(const [x,z,w,d] of [[18.97,6.126,.226,5.899],[21.963,9.092,6.073,.232]]){
    m.box(x,12.133,z,w,.227,d,colour,SLATS)
    m.box(x,12.252,z,w+.058,.047,d+.058,cap)
    m.box(x,12.022,z,w+.037,.039,d+.045,0x8f7962)
  }
  m.box(18.97,11.606,9.092,.195,6.987,.188,colour,SLATS)
  for(const s of [-1,1])for(const t of [-1,1])m.box(18.97+s*.088,11.606,9.092+t*.089,.059,6.997,.064,0xd6c6ae)
  m.box(18.97,14.996,9.092,.229,.291,.222,cap)
  m.box(18.97,8.342,9.092,.241,.218,.237,0x5c574e)
  m.box(26.988,15.222,6.445,10.516,.278,.334,0x98826e,SLATS)
  m.box(26.988,15.415,6.445,10.601,.115,.396,cap)
  m.box(31.981,14.049,6.455,.264,2.541,.268,0x948571,STEEL)
  m.frame(18.826,0,9.199,Math.PI/4,()=>{
    const bottom=12.001,w=13.73
    for(const s of [-1,1]){
      const a:V=[0,bottom,.153*s],b:V=[w,bottom,.153*s]
      const c:V=[w,12.943,.153*s],d:V=[0,16.37,.153*s]
      if(s>0)m.quad(a,b,c,d,lap,SLATS)
      else m.quad(b,a,d,c,lap,SLATS)
    }
    m.quad([0,16.37,.153],[w,12.943,.153],[w,12.943,-.153],[0,16.37,-.153],cap)
    m.box(.004,14.177,0,.149,4.353,.345,cap)
    m.box(w/2,bottom,0,w,.067,.373,cap)
    m.tube([0,16.369,0],[w,12.949,0],.155,.155,cap,6)
  })
}

export function eastRoof(m:Batch,near:boolean){
  for(const [a,b,c,d] of eastPlates)m.quad(d,c,b,a,shingle,28)
  for(const [x,z,t,y]of [[high,rear,step,upper(high)],[low,step,end,lower(low)]]){
    m.box(x,y,(z+t)/2,.181,.067,t-z,cap)
  }
  m.box((west+r2)/2,face(ridge),ridge,r2-west,.091,.193,cap)
  // Along the service alley and the return the grade changes by a metre.
  // Return the cladding under the edge so the thinner side stays sealed.
  for(const [a,b,h] of [[rear,ridge,11.913],[ridge,front,11.913]]){
    rake(m,[west,forward(a),a],[west,forward(b),b],h)
  }
  for(const [a,b]of [[rear,r0],[r1,step]]){
    rake(m,[turn,upper(turn),a],[turn,upper(turn),b],12.063)
  }
  for(const [x,u,z,h,y]of [
    [west,turn,rear,11.973,forward(rear)],
    [turn,high,rear,11.973,upper(turn)],
    [high,edge,rear,13.011,outer(high)],
    [bend,low,end,11.995,lower(bend)],
    [low,edge,end,13.011,outer(low)]
  ]){
    const b:V=[u,u===turn?y:u===edge?outer(edge):u===low?lower(u):upper(u),z]
    rake(m,[x,y,z],b,h)
  }
  rake(m,[turn,upper(turn),step],[high,upper(high),step],13.958)
  rake(m,[high,outer(high),step],[low,outer(low),step],14.049)
  for(const [x,u,z,h]of [[west,turn,rear,11.997],[turn,44.93,rear,11.981],[44.93,edge,rear,13.061],[bend,44.93,end,12.006],[44.93,edge,end,13.052]]){
    m.box((x+u)/2,h-.051,z,u-x,.235,.176,0xa18e77,BOARD)
    m.box((x+u)/2,h-.165,z+(z===end?-1:1)*(z===end?.896:.311),u-x,.069,z===end?1.85:.699,lap,BOARD)
  }
  // Fire separation visible above Yummy Chongqing, continuous over the crest.
  for(const [a,b]of [[rear,ridge],[ridge,front]]){
    const p:V=[10.105,forward(a)+1.022,a],q:V=[10.105,forward(b)+1.022,b]
    rake(m,p,q,11.971,0x837364)
    m.tube(p,q,.124,.124,cap,6)
  }
  cornerBlade(m)
  // Low skirt above the service walk. The exposed portion angles up at
  // the third storefront. It casts the long shadow on the brick return.
  const bottom=10.542,level=11.981,split=39.667
  rake(m,[bend,level,end],[split,level,end],bottom)
  const a:V=[split,bottom,end],b:V=[44.924,level,end],c:V=[split,level,end]
  m.tri(a,b,c,lap,SLATS);m.tri(c,b,a,lap,SLATS)
  m.tube(a,b,.052,.052,0x98826c,6)
  const length=split-bend,centre=(bend+split)/2
  m.box(centre,bottom,end,length,.079,.083,0x988474)
  m.box(centre,bottom,end-.831,length,.074,1.655,0x9e8164,BOARD)
  for(let j=0;j<12;j++)m.box(centre,bottom+.062+j*.117,end+.011,length,.105,.038,0xc4b299,BOARD)
  if(near)hoods(m)
}
