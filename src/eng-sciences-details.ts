import type {Room} from './room.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {LIGHT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {longLight} from './eng-atrium.ts'

const trim=0x5d6162,white=0xe5e7e6,smoke=0x494d4e,gold=0xf8c74d
function telephone(r:Room){
  const {m}=r,x=-89.435,z=107.704
  m.frame(x,0,z,0,()=>{
    m.box(0,1.302,0,.463,.812,.109,0x535657,STEEL)
    m.box(0,1.281,.127,.395,.687,.166,0x9c9e9e,STEEL)
    m.box(.037,1.477,.223,.228,.082,.056,0x162327)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)m.box(.024+j*.033,1.349-i*.034,.223,.028,.026,.037,smoke,STEEL)
    m.box(0,.944,.198,.582,.056,.363,0x535859,STEEL)
    m.box(0,1.777,.036,.531,.167,.12,0x204776)
    r.label('Telephone',0,1.775,.104,.474,.119,0,0x204776,ivory)
    m.tube([-.121,1.16,.305],[-.121,1.461,.305],.032,.032,ink,9)
    for(const y of [1.175,1.454])m.tube([-.121,y,.197],[-.121,y,.319],.059,.045,ink,10)
    m.tube([-.117,1.176,.279],[-.182,.758,.293],.012,.012,ink,6)
    m.tube([-.182,.758,.293],[-.221,.777,.237],.012,.012,ink,6)
    m.tube([-.221,.777,.237],[-.183,1.081,.157],.012,.012,ink,6)
  })
  r.block(x,z+.126,.581,.368,0,1.836)
}

function suspended(r:Room,x:number,z:number,a:number,text:string,w:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,2.542,0,w,.283,.073,ink)
    for(const s of [-1,1]){
      m.box(s*w*.367,(r.h+2.684)*.5,0,.018,r.h-2.674,.017,silver,STEEL)
      m.box(0,2.446,.039*s,w-.01,.016,.005,gold)
    }
    r.label(text,0,2.559,.04,w-.114,.152,0,ink,ivory)
  })
}

// Across the lab doors on the west side, the renovation retained
// the window reveals and exposed the white supply and cable runs.
function greenLabs(r:Room){
  const {m,h}=r
  const signs=[[42.92,3102],[49.43,3108],[62.58,3109],[66.58,3902],[68.94,3116],
    [78.55,3117],[82.44,3123],[91.97,3124],[96.02,3131],[98.41,3132]]
  for(const [z,id] of signs){
    m.frame(-96.268,0,z,-half,()=>{
      m.box(0,2.299,0,1.074,.067,.119,trim,STEEL)
      for(const u of [-.484,.484])m.box(u,1.163,0,.062,2.321,.111,trim,STEEL)
      m.box(0,2.427,0,.548,.229,.124,ink)
      m.box(0,2.451,.066,.54,.009,.005,gold)
      r.label('ESC '+id,0,2.396,.066,.468,.098,0,ink,ivory)
      m.box(.306,.994,.105,.146,.054,.119,silver,STEEL)
    })
  }
  for(const [x,z0,z1] of [[-97.156,31.821,53.476],[-95.658,53.476,59.853],[-97.156,59.853,103.743]]){
    const count=Math.ceil((z1-z0)/3.323),d=z1-z0,z=(z0+z1)*.5
    m.box(x-.339,h-.286,z,.326,.297,d,white,STEEL)
    m.box(x+.308,h-.413,z,.468,.051,d,white,STEEL)
    for(const [u,y,b] of [[-.028,h-.164,.083],[.17,h-.15,.036],[.34,h-.156,.038],[-.604,h-.241,.029]])
      m.tube([x+u,y,z0],[x+u,y,z1],b,b,white,7,STEEL)
    for(let j=0;j<count;j++){
      const v=z0+d*(j+.5)/count
      longLight(r,x+.149,v,2.186,h-.651,half)
      for(let k=0;k<3;k++){
        const at=v+(k-1)*.894
        m.box(x,h-.473,at,1.281,.038,.037,0xc0c3c1,STEEL)
        for(const s of [-1,1])m.box(x+.577*s,h-.264,at,.014,.484,.014,silver,STEEL)
      }
      m.box(x-.338,h-.446,v,.272,.036,.527,0xbbbebd,STEEL)
      for(let k=0;k<6;k++)m.box(x-.338,h-.465,v+.066*k-.161,.199,.026,.009,0x818587)
    }
  }
  for(const z of [37.415,58.5,60.825,73.817,89.262,102.758]){
    for(const x of [-93.626,-91.667])longLight(r,x,z,1.683,h-.561)
  }
  for(const x of [-88.667,-85.255,-81.769,-78.428])longLight(r,x,36.652,1.663,h-.563)
  suspended(r,-97.117,38.913,0,'Chemistry 2',1.293)
  suspended(r,-97.114,101.322,pi,'Biology 1   /   EIT',1.562)
}

function terrazzo(r:Room){
  const {m,level:n}=r
  const warm=n===1?0x9f8f75:0x88847f
  const south=n===1?-96.333:-122.04
  for(const s of [-1,1])m.horizontal((south-73.576)/2,.004,109.447+s*.984,-south-73.576,.042,warm,STONE)
  if(n!==3){
    for(const s of [-1,1])m.horizontal(-85.113+s*.769,.004,70.509,.061,70.486,warm,STONE)
    for(let j=0;j<18;j++)m.horizontal(-85.113,.005,36.915+j*3.761,1.596,.022,0x92887c,STONE)
  }
}

function passages(r:Room){
  const {m,h,level:n}=r
  if(n!==3){
    m.box(-85.117,h-.339,70.035,2.772,.111,69.945,0xe5e3d6,PLASTER)
    for(let j=0;j<19;j++){
      const z=36.293+j*3.69
      m.box(-85.117,h-.404,z,2.614,.031,.023,0xc7c3bb,STEEL)
      m.box(-85.117,h-.421,z,.337,.083,1.639,0xbbbbb6,STEEL)
      m.box(-85.117,h-.48,z,.284,.045,1.578,0xfff7e8,LIGHT)
    }
    for(const [x,z] of [[-93.875,58.396],[-90.459,58.396],[-87.443,58.396],[-90.321,44.416],[-80.596,44.416]])
      longLight(r,x,z,1.579,h-.254)
    suspended(r,-85.112,55.147,0,n===1?'Exit   /   Chemistry 2':'Chemistry 2',1.517)
    suspended(r,-85.112,101.491,pi,n===1?'Earth Sciences Museum':'Biology 1   /   EIT',1.834)
  }
  for(let j=0;j<(n===1?6:13);j++)longLight(r,-75.213-j*3.691,109.442,1.673,h-.261)
  if(n>1){
    for(let j=0;j<3;j++)longLight(r,-85.115,22.494+j*3.224,1.684,h-.364,half)
    for(const s of [-1,1]){
      // The north connector has a window band above a low brick sill.
      m.box(-85.111+s*1.451,1.34,25.987,.211,.092,10.468,0xb9b6aa,STONE)
      m.box(-85.111+s*1.425,.893,25.987,.059,.061,10.351,0xac8464,WOOD)
    }
    suspended(r,-102.398,109.441,half,'Biology 1',1.338)
    suspended(r,-80.119,109.438,-half,'EIT',.956)
  }
}

export function scienceDetails(r:Room){
  if(r.level===1)telephone(r)
  if(r.level===3)greenLabs(r)
  passages(r)
  terrazzo(r)
}
