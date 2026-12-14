import type {TeachingSpace} from './data.ts'
import {avDesk,looseBank,roll,wallClock} from './eng-instruction.ts'
import {board} from './classroom.ts'
import {half,ink,pi,silver} from './furniture.ts'
import {WHITEBOARD,BRICK,CARPET,LIGHT,PAINT,PLASTER,SLATS,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

const paper=0xebeae4,blue=0x6fc7cb,red=0xb95326
function plenum(r:Room){
  const {m,h}=r,x=-22.204,z=207.834
  // Exposed concrete coffers run through the room. The suspended rails,
  // orange pipe and two narrow luminaires form a rectangle beneath them.
  for(let j=-8;j<=8;j++)m.box(x+j*.572,h-.104,z,.086,.213,11.757,paper,PAINT)
  for(let j=-1;j<=1;j++)m.box(x,h-.313,z+j*4.063,9.915,.309,.241,paper,PAINT)
  for(const s of [-1,1]){
    m.tube([x+s*4.454,h-.554,202.197],[x+s*4.454,h-.554,213.543],.059,.059,s<0?red:0xc5993a,9,STEEL)
    m.tube([x-4.458,h-.554,z+s*5.372],[x+4.454,h-.554,z+s*5.372],.059,.059,s<0?red:0xc5993a,9,STEEL)
    for(const d of [-4.914,-1.705,1.714,4.957]){
      m.box(x+s*3.083,h-.369,z+d,.024,.704,.024,silver,STEEL)
      m.box(x+s*4.454,h-.553,z+d,.139,.139,.115,silver,STEEL)
    }
    m.box(x+s*3.083,h-.694,z,.086,.096,9.964,paper,PAINT)
    m.box(x+s*3.083,h-.742,z,.069,.024,9.901,0xfff6ee,LIGHT)
    for(const p of [-4.931,4.931])m.box(x+s*1.847,h-.362,z+p,.027,.712,.029,silver,STEEL)
    m.box(x,h-.694,z+s*4.932,6.13,.096,.094,paper,PAINT)
    m.box(x,h-.741,z+s*4.932,6.123,.021,.072,0xfff7ed,LIGHT)
  }
  for(const d of [-.814,.814]){
    m.box(x+d,h-.612,z,.09,.087,8.823,paper,PAINT)
    m.box(x+d,h-.658,z,.063,.022,8.814,0xfffaff,LIGHT)
  }
}

function acoustics(r:Room){
  const {m}=r
  const tiles=[[1,2],[2,2],[3,1],[5,3],[6,3],[7,2],[9,1],[10,2],[10,3],[12,0],[13,0],[14,2],[16,3],[17,2],[19,2],[20,1]]
  for(let j=0;j<21;j++)for(let k=0;k<4;k++){
    const x=-26.959+j*.469,z=202.038
    const c=tiles.some(([i,t])=>i===j&&t===k)?blue:(j*7+k*11)%29===2?ink:k%2?paper:0xe5e5e3
    m.box(x,2.322-k*.47,z,.464,.462,.065,c,PLASTER)
  }
  m.box(-20.222,1.09,202.085,.947,2.187,.084,silver,STEEL)
  m.box(-20.222,1.069,202.133,.804,2.115,.076,0x9fc8c5,PAINT)
  m.box(-20.483,.962,202.19,.191,.037,.073,ink)
  for(const z of [203.695,211.65]){
    r.label('PHY 313',-27.451,2.486,z,.924,.251,-half,0x304248,paper)
    m.box(-26.698,2.406,z,.102,.174,.355,0x258064)
    m.box(-26.642,2.407,z,.016,.029,.192,0xe8fffe,LIGHT)
  }
}

// Seven rows, three table groups per row. The missing pair of two-seat
// tables forms the entrance bay in the northwest corner on the 2026 tour.
export function physics313(r:Room,space:TeachingSpace){
  if(space.id!=='313'||space.capacity!==80)throw Error('Unexpected PHY upper classroom')
  const {m}=r,name='PHY 313',[l,t,u,v]=space.box
  r.zone(name,(l+u)/2,(t+v)/2,u-l,v-t)
  m.horizontal(-22.105,.008,207.816,10.06,11.803,0x607985,CARPET)
  plenum(r)
  acoustics(r)
  m.box(-22.186,1.582,213.667,9.785,3.127,.098,0x6e4e3e,BRICK)
  m.box(-22.197,1.641,213.563,8.84,1.523,.123,silver,STEEL)
  m.box(-22.197,1.641,213.481,8.767,1.454,.042,paper,WHITEBOARD)
  m.box(-22.197,.889,213.416,8.884,.058,.138,silver,STEEL)
  wallClock(r,-22.611,213.507,pi,2.697)
  board(r,-26.66,207.656,half,4.987,false,1.619)
  for(const z of [204.611,208.283,211.952]){
    m.box(-17.288,2.48,z,.071,.643,2.997,0xdcd9d3,PLASTER)
    m.box(-17.347,.432,z,.184,.817,3.238,paper,PAINT)
    m.box(-17.432,.871,z,.037,.114,3.069,silver,SLATS)
  }
  for(const [i,z] of [203.373,204.643,205.942,207.272,208.604,209.94,211.174].entries()){
    for(let j=-1;j<=1;j++){
      if(!i&&j===-1)continue
      const x=-22.091+j*3.354
      looseBank(r,name,[x,z],0,4,.564,true,j?[x-j*1.681,z]:undefined)
    }
  }
  avDesk(r,-23.636,212.598,pi,1.477)
  m.box(-22.402,.424,212.598,.958,.82,.592,0xb59a72,WOOD)
  m.box(-22.402,.862,212.598,.997,.062,.614,paper,PAINT)
  r.block(-22.402,212.598,.917,.612,0,.889)
  roll(r,name,-21.953,213.302,pi,3.541,1.751,1.966,r.h-.282,[-23.186,213.159])
}
