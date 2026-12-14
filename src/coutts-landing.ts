import type {Rect} from './geo.ts'
import {fanSill} from './coutts-fan.ts'
import {half} from './furniture.ts'
import {CARPET,CMU,PAINT,STEEL,TILE} from './mesh.ts'
import type {Room} from './room.ts'

// The rear doors do not open at corridor grade. The two groups of four
// lines on RCH-01 are the rises to 127 and 104. RCH-02 has two narrower
// return passages at the back of 211 and 204.
type Return={level:number,room:string,x:number,width:number,from:number,to:number,count:number,top:Rect[]}
const returns:Return[]=[
  {level:1,room:'110',x:-7.169,width:2.117,from:-7.942,to:-9.221,count:4,
    top:[[-8.495,-19.621,-4.657,-9.221]]},
  {level:1,room:'105',x:-7.169,width:2.117,from:6.438,to:7.717,count:4,
    top:[[-9.329,7.717,-3.751,18.109]]},
  {level:2,room:'211',x:-19.901,width:1.018,from:-8.26,to:-9.6,count:5,
    top:[[-21.584,-19.621,-19.164,-9.6]]},
  {level:2,room:'204',x:6.742,width:1.036,from:7.092,to:8.117,count:4,
    top:[[6.02,8.117,7.398,9.8],[6.122,9.737,8.656,17.617]]}
]
const height=(r:Room,room:string)=>{
  const space=r.plan.data.assembly?.['RCH-'+r.level]?.[4]?.find(q=>q.id===room)
  if(!space?.rise)throw Error('Missing rear landing for RCH '+room)
  return space.rise+.016
}
const inside=(r:Rect,x:number,z:number)=>x>=r[0]&&z>=r[1]&&x<=r[2]&&z<=r[3]

export function rearSill(r:Room,x:number,z:number){
  if(r.level===3&&x>15.061)return fanSill(x,z)
  const f=returns.find(q=>q.level===r.level&&q.top.some(b=>inside(b,x,z)))
  return f?height(r,f.room):0
}

export function couttsReturns(r:Room){
  const {m}=r
  for(const f of returns){
    if(f.level!==r.level)continue
    const {x,width,from,to,count,top}=f
    const rise=height(r,f.room),tread=(to-from)/count
    r.stairs.push({bottom:r.world(x,from),top:r.world(x,to),width,lower:r.level,level:r.level,
      y:r.y,rise,landing:0})
    for(let j=0;j<count;j++){
      const z=from+tread*(j+.5),y=rise*(j+1)/count
      m.box(x,y/2,z,width,y,Math.abs(tread)+.011,0x78767a,CARPET)
      m.box(x,y-.01,z-tread*.45,width,.039,.048,0xe7cf57,PAINT)
    }
    for(const s of [-1,1]){
      const u=x+s*width/2
      r.wall([u,from],[u,to],.038,rise+.88,true)
      m.box(u,rise*.42,(from+to)/2,.094,rise*.845,Math.abs(to-from),0xb3b1ad,STEEL)
      m.tube([u,.91,from],[u,rise+.91,to],.033,.033,0x9a989c,7,STEEL)
      for(const j of [0,1])m.post(u,j*rise,from+(to-from)*j,.91,.027,0x898785,7,.027,STEEL)
    }
    for(const [a,b,c,d] of top)m.box((a+c)/2,rise/2,(b+d)/2,c-a,rise,d-b,r.level===1?0x4f5d72:0xb6b0a3,TILE)
    r.decks.push((u,v)=>top.some(b=>inside(b,u,v))?rise:undefined)
    if(f.level===1){
      // Narrow side returns stop the walker stepping off the landing
      // between a column and the end of the stair.
      for(const [A,B]of [[top[0][0],x-width*.5],[x+width*.5,top[0][2]]]){
        if(B-A<.043)continue
        m.box((A+B)/2,rise*.5,to,B-A,rise+.021,.065,0x3f4146,PAINT)
        r.wall([A,to],[B,to],.046,rise+.014,false)
      }
    }
  }
  if(r.level===3){
    // Between the rear edge of 309 and the curved stair is the cheek
    // of the stair tower. The cladding crop omits the short return.
    for(const [t,b] of [[-19.528,-16.973],[15.461,18.016]]){
      m.box(8.464,r.h*.5,(b+t)/2,.283,r.h,b-t,0xdad6cb,CMU)
      r.wall([8.464,t],[8.464,b],.14,r.h)
    }
  }
  if(r.level!==1)return
  // The rooms beyond these walls are below the entrance canopies.
  // Keep the service door of 111A and close its two masonry cheeks.
  for(const [l,u,z]of [[-9.774,-7.068,-19.49],[-6.075,-5.774,-19.49],[-9.774,-5.788,17.953]]){
    m.box((l+u)/2,r.h*.5,z,u-l,r.h,.279,0xdad6cb,CMU)
    r.wall([l,z],[u,z],.138,r.h)
  }
  const y=height(r,'110')+1.766
  for(const [s,x,id]of [[1,-8.111,'110'],[-1,-5.036,'112']] as const){
    const a=half*s
    m.box(x,y,-11.639,.057,.478,.621,0xba7042,PAINT)
    r.label(id,x+s*.033,y,-11.639,.477,.293,a,0xba7042,0x332b22)
  }
}
