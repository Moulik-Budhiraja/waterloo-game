import {segments,type Pt,type Ring} from './geo.ts'
import {BRICK,ROOF,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {half,iron,trim} from './west-shell.ts'
import {sj1,sj2,sweeney,finn,louis,dorms,sjAcademic,sjResidence,sjLibrary,chapelOutline,sjCommunity} from './west-jerome-plan.ts'

const zinc=0x747676,tar=0x8f908d,drip=0x4e4f53,sand=0xc4a37c,red=0x965348
export function seams(m:Batch,p:Ring,lo:number,hi:number,c=drip,kind=STEEL){
  for(const [[x,z],[u,v],w,a] of segments(p))
    m.box((x+u)/2,(lo+hi)/2,(z+v)/2,w+.084,hi-lo,.166,c,kind,a)
}
function fanBox(m:Batch,x:number,z:number,y:number,w:number,d:number,h:number,n:number,near:boolean){
  m.box(x,y+h*.5,z,w,h,d,0xb7b7af,STEEL)
  for(const k of [-1,1]){
    m.box(x,y+h*.593,z+k*d*.5,w-.399,h*.611,.101,0x4b4f4e,STEEL)
    if(near)for(let j=1;j<6;j++)m.box(x,y+h*(.26+j*.107),z+k*(d*.5+.074),w-.346,.033,.119,zinc,STEEL)
  }
  const r=Math.min(w/4,d/n*.5)*.746
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const u=x+s*r*1.224,v=z+d*((i+.5)/n-.5)
    m.post(u,y+h,v,.107,r,0x494e4d,10,r,STEEL)
    if(near)m.post(u,y+h+.107,v,.034,r*.773,0x797b77,10,r*.773,STEEL)
  }
}

function gable(m:Batch,x0:number,x1:number,z0:number,z1:number,h:number,r:number,near:boolean){
  const centre=(z1+z0)*.5
  const a:V=[x0,h,z0],b:V=[x0,h,z1],c:V=[x1,h,z1],d:V=[x1,h,z0]
  const p:V=[x0,r,centre],q:V=[x1,r,centre]
  m.quad(b,c,q,p,zinc,ROOF)
  m.quad(p,q,d,a,zinc,ROOF)
  m.tri(a,b,p,sand,BRICK)
  m.tri(c,d,q,sand,BRICK)
  m.box((x0+x1)*.5,h-.097,centre,x1-x0,.191,z1-z0,0xcac6ae,STEEL)
  for(const z of [z0,z1])m.box((x0+x1)*.5,h-.068,z,x1-x0+.144,.241,.154,drip,STEEL)
  for(const [edge,top] of [[a,p],[b,p],[c,q],[d,q]])m.tube(edge,top,.104,.104,drip,5,STEEL)
  if(!near)return
  m.box((x0+x1)*.5,r,centre,x1-x0,.06,.133,drip,STEEL)
  for(let x=x0+.926;x<x1-.115;x+=.926)
    for(const z of [z0,z1])m.tube([x,h,z],[x,r,centre],.014,.014,0x525858,4,STEEL,false)
}

function sweeneyRoof(m:Batch,near:boolean){
  gable(m,-52.41,10.249,-34.569,-18.394,7.891,8.951,near)
  gable(m,-42.42,7.544,1.592,17.439,7.903,8.947,near)
  m.frame(-17.302,0,0,half,()=>gable(m,-9.749,26.558,-6.691,7.151,8.034,8.975,near))
  m.box(-29.763,5.637,-8.471,12.142,.31,22.534,tar,ROOF)
  m.box(-35.923,5.77,-8.471,.332,.283,22.597,drip,STEEL)
  fanBox(m,-32.66,-13.238,5.79,4.251,4.953,1.224,2,near)
  fanBox(m,-32.66,-5.363,5.79,4.042,3.983,1.12,1,near)
  for(const [x,z,h] of [[-18.33,-19.39,9.75],[-23.529,8.245,9.933],[-16.34,6.199,9.985]]){
    m.post(x,8.342,z,h-8.342,.317,0xc3c2bc,9,.317,STEEL)
    m.post(x,h,z,.102,.416,drip,9,.416,STEEL)
  }
}

function academicRoof(m:Batch,near:boolean){
  m.box(1.915,9.927,-56.042,17.113,.231,32.885,tar,ROOF)
  m.box(-8.526,8.357,-50.831,3.953,.186,18.689,tar,ROOF)
  seams(m,[sjAcademic[1],sjAcademic[4]],8.414,10.626,red,BRICK)
  seams(m,[sjAcademic[1],sjAcademic[4]],10.462,10.66,drip)
  m.box(16.464,11.925,-55.831,12.081,.207,28.533,0x8b908d,ROOF)
  seams(m,[[10.438,-70.009],[10.438,-41.538]],9.671,12.437,0x787b7c)
  m.box(8.982,11.913,-56.042,3.025,.285,8.933,tar,ROOF)
  seams(m,[[10.438,-60.496],[7.484,-60.496],[7.484,-51.574],[10.438,-51.574]],10.003,12.321,0x878782)
  m.box(27.747,9.916,-56.032,10.61,.182,32.901,tar,ROOF)
  m.box(27.841,11.397,-44.304,10.433,2.779,9.48,0xa8a7a4,ROOF)
  seams(m,[[22.46,-39.706],[22.46,-72.44]],9.733,13.482,red,BRICK)
  m.box(32.737,13.258,-56.06,1.011,.472,32.727,zinc,STEEL)
  m.box(27.578,13.258,-48.959,10.439,.494,.769,zinc,STEEL)
  m.box(27.578,13.258,-72.097,10.439,.494,.818,zinc,STEEL)
  m.box(23.81,11.309,-59.648,2.393,2.538,20.498,tar,ROOF)
  fanBox(m,27.713,-51.32,10.021,4.613,3.061,2.666,2,near)
  fanBox(m,28.931,-62.718,10.021,3.487,15.506,1.998,4,near)
  for(const z of [-68.762,-64.731,-60.453,-56.267]){
    m.box(25.187,11.398,z,4.358,.967,1.266,0xb1b2ad,STEEL)
    m.box(23.891,10.644,z,1.275,1.476,1.264,0xbcbeba,STEEL)
  }
  for(const x of [26.69,29.496])m.post(x,12.788,-46.233,.456,.432,drip,9,.432,STEEL)
}

// Ryan and Siegfried form a single bent volume above the recessed
// residence lobby. The low games wing continues along the service road.
export const residenceUpper:Ring=[
  [-102.532,-20.893],[-102.532,-16.692],[-105.828,-12.047],[-52.073,32.966],
  [-48.958,31.052],[-48.155,28.242],[-44.414,28.494],[-44.414,3.254],[-73.489,3.254],[-73.489,-20.893]
]
export const towerZinc=0x494749
const towerDeck=24.457
function residenceRoof(m:Batch,near:boolean){
  m.slab(residenceUpper,towerDeck,tar,ROOF)
  const plant:Ring=[[-81.947,5.397],[-81.691,6.993],[-80.681,7.837],
    [-59.164,24.991],[-57.381,25.162],[-56.135,24.758],[-52.179,20.129],
    [-52.294,19.28],[-57.722,15.492],[-57.722,3.964],[-78.956,3.964],[-80.033,4.291]]
  const rim=[...plant,plant[0]]
  m.slab(plant,29.058,tar,ROOF)
  seams(m,rim,towerDeck,29.331,towerZinc)
  seams(m,rim,29.315,29.483,0xa4a5a3)
  fanBox(m,-54.13,11.12,towerDeck,3.353,6.417,3.066,3,near)
  m.box(-78.463,25.215,2.335,2.748,1.523,7.144,0xb2b2ab,STEEL)
  m.box(-81.124,25.217,-2.091,2.746,1.527,6.713,0xc7c7bd,STEEL,-.882)
  const games:Ring=[sjResidence[3],sjResidence[4],sjResidence[5],[-33.181,34.759],
    sjResidence[11],sjResidence[12],[-51.023,26.334]]
  m.slab(games,6.683,tar,ROOF)
  m.slab([[-48.822,25.617],[-48.822,28.448],[-44.502,28.448],[-44.502,25.617]],6.659,tar,ROOF)
  m.box(-21.681,12.078,40.669,22.987,.239,14.701,tar,ROOF)
  m.box(-21.681,7.616,50.721,23.024,.321,5.595,tar,ROOF)
  seams(m,[[-33.181,34.759],[-33.181,48.015],[-10.204,48.015]],6.577,12.443,red,BRICK)
  seams(m,[[-33.181,34.759],[-33.181,48.015],[-10.204,48.015]],12.311,12.483,drip)
  fanBox(m,-21.473,50.681,7.777,6.264,2.82,2.131,1,near)
  fanBox(m,-15.522,50.778,7.777,3.681,3.951,1.756,1,near)
  if(near)for(const [[x,z],[u,v],w,a] of segments(plant,true)){
    m.frame((x+u)*.5,towerDeck,(z+v)*.5,a,()=>{
      for(let j=.169;j<w;j+=.547)m.box(j-w*.5,2.454,.094,.041,4.897,.047,0x5e6262,STEEL)
    })
  }
}

function libraryRoof(m:Batch,near:boolean){
  const deck=[sjLibrary[0],...sjLibrary.slice(5,29),sjLibrary[35],...sjLibrary.slice(44)]
  m.slab(deck,11.243,tar,ROOF)
  m.slab(sjLibrary.slice(1,5),7.182,zinc,ROOF)
  m.slab(chapelOutline,5.174,zinc,ROOF)
  m.slab(sjLibrary.slice(35,44),3.74,tar,ROOF)
  seams(m,[sjLibrary[28],sjLibrary[35],sjLibrary[44]],3.725,11.444,sand,BRICK)
  seams(m,[sjLibrary[28],sjLibrary[35],sjLibrary[44]],11.324,11.489,drip)
  seams(m,[sjLibrary[1],sjLibrary[4]],7.16,11.409,sand,BRICK)
  seams(m,[sjLibrary[1],sjLibrary[4]],11.324,11.489,drip)
  fanBox(m,14.897,43.809,11.248,4.183,6.221,1.279,3,near)
  fanBox(m,33.195,67.834,11.248,2.676,6.227,1.638,2,near)
  fanBox(m,38.556,71.456,11.248,2.762,4.271,1.697,2,near)
  m.frame(17.245,0,58.489,.757,()=>fanBox(m,0,0,11.247,4.066,7.984,2.523,2,near))
  for(const [x,z] of [[13.22,30.815],[11.862,41.744],[9.73,61.994],[42.64,64.859]])
    m.post(x,11.243,z,.483,.203,drip,7,.241,STEEL)
}
function slope(m:Batch,p:Ring,base:number,y:(q:Pt)=>number,c:number,fascia=drip){
  const a=p.map(q=>[q[0],y(q),q[1]] as V)
  m.quad(a[0],a[1],a[2],a[3],c,ROOF)
  for(const [i,q] of a.entries()){
    const r=a[(i+1)%a.length]
    m.quad([q[0],base,q[2]],[r[0],base,r[2]],r,q,fascia,STEEL)
  }
}

function letsonRoof(m:Batch,near:boolean){
  m.slab(sjCommunity,4.621,tar,ROOF)
  m.box(33.583,7.866,-28.639,7.014,.409,5.201,tar,ROOF)
  fanBox(m,33.571,-21.635,4.625,2.102,4.405,1.823,2,near)
  slope(m,[[39.465,-25.269],[39.465,1.69],[46.423,-5.134],[46.423,-18.763]],
    4.609,([x])=>6.84-(x-39.465)*.225,0xc0c1b8,0xbebfb9)
  for(const [x,z] of [[31.636,-16.56],[35.484,-16.56],[45.382,-42.492],[48.714,-42.492]])
    fanBox(m,x,z,4.63,2.341,3.697,.944,2,near)
  for(const [x,z] of [[30.14,3.049],[32.22,-3.036],[46.323,-32.318],[37.495,-9.147],[41.341,-29.153]])
    m.post(x,4.62,z,.66,.391,trim,8,.389,STEEL)
}
function louisRoof(m:Batch){
  // Spring 2026 aerial (Waterloo layer 44) and 2018 roof returns at
  // y 4.82–4.88. The soffit is inferred. No evidence for supports below.
  m.box(70.95,4.71,18.515,3.10,.24,4.71,0xbab7ab,STEEL)
  m.box(70.95,4.835,18.515,3.12,.03,4.71,tar,ROOF)
  for(const x of [69.4,72.5])
    m.box(x,4.739,18.515,.07,.262,4.71,drip,STEEL)
  // Close the north eave between the sloped fascia and the brick wall.
  m.box(72.22,4.415,20.511,14.94,.108,.785,0xbab7ab,STEEL)
  const west:Ring=[[59.192,22.078],[59.192,42.969],[67.66,42.969],[67.66,22.078]]
  const low:Ring=[[64.402,43.871],[64.402,51.842],[76.775,51.842],[76.775,43.871]]
  const back:Ring=[[69.556,20.129],[69.556,49.795],[82.497,49.795],[82.497,20.129]]
  const front=(a:number,b:number,x:number):Ring=>[[x,a],[x,b],[70.662,b],[70.662,a]]
  slope(m,west,3.499,([x])=>3.5+(x-59.19)*.138,zinc)
  for(const [a,b,x0] of [[20.117,27.802,64.742],[27.802,38.465,67.692],[38.465,44.768,64.742]])
    slope(m,front(a,b,x0),4.201,([x])=>5.574+(x-64.624)*.163,zinc,0x9f7a62)
  slope(m,back,4.317,([x])=>6.647-(x-69.556)*.172,zinc,0x906f59)
  slope(m,low,4.319,([x])=>4.398+(x-64.402)*.139,zinc)
  m.box(68.991,5.984,33.842,.837,1.605,.898,sand,BRICK)
  m.box(68.991,6.822,33.842,.948,.126,.987,iron)
}
export function sjRoofs(m:Batch,id:number,near:boolean){
  if(id===sj1)libraryRoof(m,near)
  else if(id===sj2)academicRoof(m,near)
  else if(id===dorms)residenceRoof(m,near)
  else if(id===sweeney)sweeneyRoof(m,near)
  else if(id===louis)louisRoof(m)
  else if(id===finn)gable(m,39.154,82.947,1.258,17.131,9.731,10.786,near)
  else letsonRoof(m,near)
}
