import {pavilion} from './west-luther-court.ts'
import {villaGardens} from './west-villa-gardens.ts'
import {boxRing,local,type Pt,type Ring} from './geo.ts'
import {LIGHT,ROOF,SOIL,STEEL,STONE,WOOD,type Batch,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {arc,fixture} from './park-kit.ts'
import {planterBeds} from './park-planting.ts'
import {vPoint as at,villageYaw as yaw} from './west-luther-plan.ts'
import {lamp} from './west-luther-garden.ts'

const white=0xf8f5ed,cream=0xe4ddcd,steel=0x383939,oak=0x906046,roof=0x675749
type Seat=(site:CampusProps,p:Pt,a:number,width?:number,height?:number)=>void
type Bed=[Ring,number,number?]
const turn=Math.PI/4,r=3.723,s=Math.tan(turn/2)
const face=(k:number)=>Math.PI*(.5+1/24)-k*turn
function spire(m:Batch,radius:number,high:number,low:number){
  const d=radius*s,L:V=[-d,low,radius],R:V=[d,low,radius],top:V=[0,high,0]
  m.tri(L,R,top,roof,ROOF)
  m.tri([d,low-.044,radius],[-d,low-.044,radius],[0,high-.044,0],oak,WOOD)
  m.tube(L,top,.074,.052,roof,6,ROOF,false)
  m.box(0,low-.082,radius,d*2+.051,.167,.098,white,WOOD)
  if(radius<2)return
  for(let i=-3;i<=3;i++){
    m.tube([i*d/3,low-.131,radius-.015],[0,high-.135,0],.082,.058,oak,6,WOOD,false)
  }
}
function frame(m:Batch,open:boolean,hanging:boolean){
  const d=r*s
  m.box(-d,1.38,r,.212,2.81,.212,white,WOOD)
  m.box(-d,.225,r,.284,.446,.284,cream,WOOD)
  for(const y of [2.211,2.65])m.box(0,y,r,d*2,.09,.143,white,WOOD)
  for(let i=-7;i<=7;i++)m.box(i*d/8,2.433,r,.057,.37,.065,white,WOOD)
  m.box(0,2.737,r,d*2+.059,.186,.225,cream,WOOD)
  if(open)return
  for(const y of [.14,.936])m.box(0,y,r,d*2,.073,.133,white,WOOD)
  for(let i=-9;i<=9;i++)m.box(i*d/10,.546,r,.065,.839,.068,white,WOOD)
  for(let i=0;i<12;i++){
    const p=(j:number):V=>[d*(j/6-1),1.089+.167*Math.sin(j*Math.PI/12),r+.025]
    m.tube(p(i),p(i+1),.048,.048,white,5,WOOD,false)
    if(i>0)m.box(p(i)[0],(p(i)[1]+.921)/2,r,.049,p(i)[1]-.921,.047,white,WOOD)
  }
  if(!hanging)return
  const z=r+.387
  for(const side of [-1,1])m.tube([0,2.395,z],[side*.209,1.872,z],.009,.008,steel,4,STEEL,false)
  m.tube([0,2.395,z],[0,2.438,r],.016,.019,steel,5,STEEL,false)
  m.post(0,1.651,z,.21,.148,0x955e47,12,.228,WOOD)
  m.post(0,1.854,z,.051,.243,oak,12)
}

function gazebo(site:CampusProps,seat:Seat,beds:Bed[]){
  const p=at(...pavilion),base=-.741
  const atPost=(a:number,u:number,v:number)=>local(...pavilion,a,u,v)
  fixture(site,p,yaw,m=>{
    const pad:Ring=[]
    for(let k=0;k<8;k++){
      const a=face(k)
      pad.push(local(0,0,a,-r*s,r))
      m.frame(0,0,0,a,()=>{
        spire(m,4.24,4.973,2.529)
        spire(m,1.536,5.323,4.443)
        m.box(0,4.246,1.265,1.052,.417,.067,oak,WOOD)
        for(let i=-3;i<=3;i++)m.box(i*.143,4.261,1.311,.046,.375,.051,cream,WOOD)
        frame(m,k===0||k===4||k===6,k===1||k===3||k===5||k===7)
      })
    }
    m.slab(pad,.036,0xd1c4b1,STONE)
    m.post(0,5.261,0,.261,.097,white,8,.031)
    m.post(0,3.585,0,.565,.037,steel)
    m.post(0,3.474,0,.343,.146,0xffeccb,8,.187,LIGHT)
    m.post(0,3.789,0,.081,.241,steel,8,.054)
  },base)
  site.gfx.air?.add(p[0],base+3.58,p[1],6.05,1.241,true)
  for(let k=0;k<8;k++){
    const a=face(k),post=at(...atPost(a,-r*s,r))
    site.physics.outdoor.box(...post,.227,.227,yaw+a,base-.12,2.984)
    if(k===0||k===4||k===6)continue
    site.physics.outdoor.box(...at(...atPost(a,0,r)),2*r*s,.114,yaw+a,base,.999)
    if(k!==2){
      seat(site,atPost(a,0,r-.41),a+Math.PI,1.854,base+.018)
      const pot=at(...atPost(a,0,r+.38))
      beds.push([boxRing(...pot,.577,.575,a+yaw),.293,base+1.82])
    }
  }
}

// The south end of the garden walk meets a round tree grille and an
// arc of planting. The paths pass over a flush metal rim.
function circle(site:CampusProps,beds:Bed[]){
  const p=at(-175.013,111.216)
  fixture(site,p,yaw,m=>{
    m.post(0,-.074,0,.119,.893,0x9d917d,28,.889,STONE)
    m.post(0,.033,0,.018,.784,steel,28,.784,STEEL)
    for(let j=0;j<32;j++)m.frame(0,0,0,j*Math.PI/16,()=>m.box(0,.053,.476,.018,.009,.581,0x776e60,STEEL))
    m.post(0,.026,0,.053,.182,0xbdab91,12)
  })
  for(const side of [-1,1]){
    const ring:Ring=[[side*.841,3.588],[side*3.276,2.182],[side*4.117,.193],[side*7.884,.055],
      [side*7.153,2.841],[side*5.509,4.975],[side*2.864,6.642],[side*.929,7.013]]
    beds.push([ring.map(([u,v])=>local(...p,yaw,u,v)),.515])
  }
}

const streetLamps:Pt[]=[
  [-91.834,91.3],[-97.37,68.411],[-115.086,21.543],[-113.271,68.723],[-114.49,94.82],
  [-160.921,23.811],[-159.981,45.821],[-158.957,68.116],[-157.632,96.67],[-170.11,125.29],
  [-202.23,43.051],[-199.74,60.018],[-194.41,96.03],[-189.8,134.9]
]
export function villaCourt(site:CampusProps,seat:Seat){
  villaGardens(site)
  const beds:Bed[]=[]
  gazebo(site,seat,beds)
  circle(site,beds)
  // The recessed walk has two pairs of facing benches and a further
  // two seats on the through path towards the allotments.
  seat(site,[-185.776,70.963],Math.PI*.5+.095,1.906)
  seat(site,[-172.139,69.257],-Math.PI*.5+.093,1.906)
  seat(site,[-154.453,131.872],Math.PI+.068,1.958)
  seat(site,[-122.335,129.665],Math.PI+.061,1.887)
  for(const [i,[u,v]] of streetLamps.entries()){
    const p=at(u,v),base=fixture(site,p,yaw,lamp)
    site.physics.outdoor.circle(...p,.103,base-.092,4.518)
    site.gfx.air?.add(p[0],base+4.094,p[1],9.467,.969,true)
    if(i%3!==0)continue
    fixture(site,p,yaw,m=>{
      m.box(0,2.891,.292,.044,.058,.638,steel,STEEL)
      for(const x of [-.231,.231])m.tube([0,2.889,.541],[x,2.439,.541],.008,.007,steel,5,STEEL)
      m.post(0,2.231,.541,.211,.119,0x855247,12,.223,WOOD)
      m.post(0,2.41,.541,.038,.235,0x805745,12,.225,WOOD)
    },base)
    const pot=local(...p,yaw,0,.541)
    beds.push([boxRing(...pot,.623,.633,yaw),.343,base+2.405])
  }
  const shrubs:Ring[]=[
    [[-103.54,88.1],[-102.406,87.571],[-100.521,94.362],[-101.769,93.798],[-103.603,93.991]],
    [[-102.731,115.781],[-99.62,116.831],[-95.123,115.938],[-95.284,117.729],[-101.058,119.656],[-102.352,118.642]],
    [[-175.767,30.652],[-175.147,22.64],[-172.854,22.855],[-172.406,28.294]],
    [[-180.688,5.744],[-184.677,5.181],[-182.696,3.361],[-177.592,1.693]],
    [[-164.172,127.142],[-163.678,128.536],[-166.181,129.818],[-167.161,127.435]]
  ]
  for(const p of shrubs)beds.push([p.map(q=>at(...q)),.621])
  const centre=at(-182.837,21.271)
  for(const start of [.043,1.787,4.114]){
    const p=arc(0,0,1,16,start,start+1.227).concat(arc(0,0,1.167,16,start+1.227,start))
    beds.push([p.map(([u,v])=>local(...centre,yaw-.153,5.288*u,10.764*v)),.926])
  }
  planterBeds(site,at(-148,59),'Garden Court',beds)
}
