import {half,pi,ivory,ink} from './furniture.ts'
import {local} from './geo.ts'
import {CHALKBOARD,WHITEBOARD,BRICK,CARPET,LIGHT,PAINT,PANEL,STEEL,UPHOLSTERY,WOOD} from './mesh.ts'
import {presentation} from './lecture.ts'
import {swingDoors} from './room-door.ts'
import type {Room} from './room.ts'

const name='B2 350'
const west=-220.212,east=-209.372,north=85.363,south=95.709,drop=2.719
const grey=0xaba9a3,rail=0x777876,laminate=0xe3e0d9
const mid=(north+south)/2,centre=(east+west)/2
export const inBiologyClass=(x:number,z:number)=>x>west&&x<east&&z>north&&z<south

// Perpendicular pair at the lectern, three longer islands to the east
// and a single square near the front. The scan shows different wheels,
// orientations and gaps on every bank of mobile tables.
type Island=[x:number,z:number,yaw:number,length:number,along:number,near:number,far:number]
const islands:Island[]=[
  [-218.262,87.469,-.031,1.802,2,2,0],
  [-215.673,87.487,.021,1.812,2,2,0],
  [-215.704,89.697,-.029,1.802,3,0,0],
  [-213.209,88.987,.049,2.397,3,1,1],
  [-210.796,88.143,-.022,1.819,2,2,0],
  [-211.131,91.178,.016,2.339,3,0,2],
  [-214.761,91.906,-.016,1.181,1,0,0],
  [-217.687,91.643,half-.037,1.821,2,1,1]
]

function island(r:Room,[x,z,a,d,along,near,far]:Island){
  const m=r.m,w=1.172
  m.frame(x,0,z,a,()=>{
    const panels=d>2?4:d>1.3?3:2
    const pitch=d/panels
    for(let j=0;j<panels;j++){
      const v=(j-(panels-1)/2)*pitch
      m.box(0,.737,v,w,.034,pitch-.006,laminate,PAINT)
      m.box(0,.702,v,w-.184,.035,.046,rail,STEEL)
      for(const side of [-1,1]){
        const u=side*(w*.5-.114)
        m.box(u,.389,v,.049,.617,.049,0xd6d7d7,STEEL)
        m.box(u,.098,v,.053,.045,pitch-.118,grey,STEEL)
        for(const s of [-1,1]){
          const q=v+s*(pitch*.5-.088)
          m.tube([u-.022,.045,q],[u+.022,.045,q],.042,.042,0x46484a,7,PAINT)
        }
      }
    }
  })
  r.block(x,z,w,d,a,.754,false)
  const chair=(u:number,v:number,yaw:number)=>r.prop('chair-biology-task',...local(x,z,a,u,v),a+yaw,0,1,name)
  for(const side of [-1,1]){
    const count=side<0?near:far
    r.row(()=>{
      for(let i=0;i<along;i++)chair((w/2+.254)*side,(i-(along-1)/2)*(d>2?.731:.592),-side*half)
    })
    r.row(()=>{
      for(let i=0;i<count;i++)chair((i-(count-1)/2)*.583,side*(d/2+.26),side>0?pi:0)
    })
  }
}

function writingWalls(r:Room){
  const m=r.m
  for(const s of [-1,1]){
    const chalk=s===1
    m.frame(chalk?east-.063:west+.076,0,mid,-s*half,()=>{
      m.box(0,1.351,0,10.292,2.702,.053,0xd8cdb6,BRICK)
      m.box(0,2.464,.044,10.286,.473,.046,0x7d7981,UPHOLSTERY)
      m.box(0,1.474,.058,9.915,1.288,.057,rail,STEEL)
      const cuts=chalk?[-4.918,-2.227,2.508,4.918]:[-4.923,-1.718,1.668,4.923]
      for(let i=1;i<cuts.length;i++){
        const l=cuts[i-1],h=cuts[i]
        m.box((l+h)/2,1.478,.098,h-l-.031,1.229,.039,chalk?0x343338:0xe9e6df,chalk?CHALKBOARD:WHITEBOARD)
      }
      m.box(0,.864,.136,9.926,.033,.119,grey,STEEL)
      m.box(0,.069,.053,10.294,.128,.058,0x493628,WOOD)
      m.box(0,.346,.124,10.282,.161,.154,0xd5cdbf,STEEL)
      for(let j=-1;j<=1;j++){
        m.box(j*3.448,.351,.202,.139,.107,.017,0x998066,STEEL)
        for(const u of [-.028,.028])m.box(j*3.448+u,.356,.212,.016,.027,.013,ink,PAINT)
        m.box(j*2.971,.91,.151,.119,.04,.052,ink,PAINT)
        m.box(j*2.971+.237,.897,.151,.164,.031,.028,j<0?0xa65242:ivory,PAINT)
      }
    })
  }
  // Low roller blinds expose strips of the north-facing windows.
  for(const [x,d,b] of [[-217.833,1.598,1.245],[-215.609,1.589,1.372],[-210.41,1.611,1.439]]){
    m.box(x,(b+drop)/2,north+.099,d,drop-b,.046,0xd1c3aa,UPHOLSTERY)
    m.box(x,b,north+.102,d,.031,.061,grey,STEEL)
    m.box(x,.402,north+.106,d+.036,.801,.124,0xb4a080,PAINT)
    m.box(x,.807,north+.153,d+.069,.063,.18,0xe5dcc9,PAINT)
    for(const s of [-1,1])m.box(x+s*(d/2+.055),drop/2,north+.116,.104,drop,.141,0xe3d6c5,STEEL)
  }
  for(const x of [-216.717,-211.806]){
    m.box(x,1.34,north+.127,.398,2.681,.128,0x977853,WOOD)
    m.box(x,1.566,north+.199,.027,2.262,.026,ivory,STEEL)
    m.box(x,.426,north+.212,.071,.127,.036,ink,STEEL)
  }
  // The pull-down screen spans the board between the two hall doors.
  const x=-214.357,z=south-.124
  m.box(x,1.481,z,5.352,1.359,.097,rail,STEEL)
  m.box(x,1.48,z-.068,5.274,1.31,.043,0xedeae1,WHITEBOARD)
  m.box(x,.833,z-.129,5.33,.04,.121,grey,STEEL)
  m.box(x,1.699,z-.219,3.209,1.884,.056,ink,STEEL)
  m.box(x,1.699,z-.252,3.136,1.797,.015,0xe9e8e6)
  m.box(x,2.645,z-.224,3.271,.078,.106,0x332f2d,STEEL)
  presentation(r,x,z-.227,pi,3.141,1.699,1.8,[-218.163,93.318])
  r.screens.at(-1)!.owner=name
}

function avDesk(r:Room){
  const m=r.m
  m.frame(-218.698,0,94.143,pi,()=>{
    m.box(0,.491,0,1.555,.973,.647,0x9b9a98,STEEL)
    m.box(0,.993,0,1.576,.055,.699,laminate,PAINT)
    for(const x of [-.385,.385]){
      m.box(x,.516,.329,.757,.894,.029,0xbcbaba,STEEL)
      m.box(x*.189,.839,.353,.035,.097,.027,rail,STEEL)
    }
    m.box(-1.398,.427,.029,1.231,.816,.591,0xe6e2d9,PAINT)
    m.box(-1.398,.754,.363,1.236,.376,.041,0xb29475,WOOD)
    m.box(-.448,1.163,.141,.063,.289,.044,ink,STEEL)
    m.box(-.448,1.203,.026,.557,.316,.059,ink,PAINT)
    m.face(-.448,1.21,-.007,.521,.273,0x40535c,PAINT,pi)
    m.box(.101,1.092,.115,.229,.146,.229,ink,PAINT)
    m.box(.537,1.066,.078,.26,.109,.227,ivory,STEEL)
    m.box(.537,1.147,.078,.239,.05,.153,0xbebeb9,STEEL)
  })
  r.block(-218.081,94.122,2.805,.709,0,1.101,false)
  r.prop('chair-biology-task',-219.656,93.494,1.092)
}

function ceiling(r:Room){
  const m=r.m
  const old=r.headroom
  r.headroom=(x,z,feet)=>inBiologyClass(x,z)?drop:old(x,z,feet)
  m.box(centre,.007,mid,east-west,.014,south-north,0xc0a77e,CARPET)
  m.box(centre,drop+.048,mid,east-west,.096,south-north,0xe4dfdb,PANEL)
  for(let i=-9;i<=9;i++){
    const x=centre+i*.599
    m.box(x,drop-.006,mid,.021,.016,10.316,grey,STEEL)
    if(i===9||i%3!==1&&i%3!==-2)continue
    for(let j=-3;j<=3;j++){
      const z=mid+j*1.211
      if(j%2===0){
        m.box(x+.3,drop-.02,z,.576,.038,1.179,0xfffbef,LIGHT)
      }else if(j===1||j===-3){
        m.box(x+.3,drop-.029,z,.544,.059,.544,rail,STEEL)
        for(let k=0;k<4;k++)m.box(x+.3,drop-.066-k*.019,z,.461-k*.106,.036,.461-k*.106,grey,STEEL)
      }else m.post(x+.3,drop-.038,z,.039,.152,grey,14,.154,STEEL)
    }
  }
  for(let j=-4;j<=4;j++)m.box(centre,drop-.007,mid+j*1.211,.001+east-west,.018,.022,grey,STEEL)
  m.box(-214.365,drop-.092,89.942,.072,.176,.072,ink,STEEL)
  m.box(-214.365,drop-.248,89.942,.444,.172,.426,0x363737,STEEL)
  m.box(-214.365,drop-.312,89.942,.417,.073,.448,0x777876,STEEL)
  m.box(-214.227,drop-.231,90.168,.107,.095,.042,ink,PAINT)
}

export function flexibleBiology(r:Room){
  r.zone(name,centre,89.304,10.829,7.922)
  r.zone(name,-214.451,94.461,9.33,2.412)
  r.zone('Instructor desk',-219.668,94.49,1.041,2.429)
  ceiling(r)
  writingWalls(r)
  avDesk(r)
  for(const x of [-217.72,-211.13])swingDoors(r,x,95.851,0,.834,{
    name:'B2 350',style:'timber',color:0xdcb663,hinge:-1,swing:1,height:2.179
  })
  for(const q of islands)island(r,q)
}
