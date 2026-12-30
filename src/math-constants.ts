import {ref,literal} from './things/localized-text-system/index.ts'
import {half,pi} from './furniture.ts'
import {clamp} from './geo.ts'
import {PAINT,STEEL} from './mesh.ts'
import {mcHeights} from './math-plan.ts'
import type {Room} from './room.ts'

// The numbered spiral is in the corner beside the north lifts. Its two
// strings are continuous with the stripes across the end landings.
// Along the real line 22/7 and pi are closer than the width of a plaque.
export const constants:[number,string,string,number?][]=[
  [1.09317,'S₁','First Smarandache constant'],
  [1.1762808183,'σ₁','Smallest known Salem number'],
  [1.324717957,'P','Plastic number'],
  [1.36945140399377,'SC','Shallit constant',1],
  [1.4142135623,'√2','Square root of two'],
  [1.6180339887,'ϕ','Golden ratio'],
  [2.3999632297,'α','Golden angle'],
  [2.685452001,'K','Khinchin’s constant'],
  [2.71828182845,'e','Euler’s number',1],
  [2.807770242,'F','Fransén–Robinson constant'],
  [3.1415926535,'π','Pi'],
  [3.142857143,'22/7','Approximation of pi',1],
  [3.2469796037,'S','Silver constant'],
  [3.3598856662,'Ψ','Reciprocal Fibonacci constant'],
  [4.1327313541,'√(2πe)','Square root of 2πe'],
  [4.5278295661,'F','Freiman’s constant'],
  [4.6692016091,'δ','Feigenbaum constant'],
  [5.167712783,'π³/6','Volume of a unit ball in 6D'],
  [5.263789015,'8π²/15','Volume of a unit ball in 5D']
]
const pink=0xce216f,black=0x252329,wall=0xf4f2ed,silver=0xd1d1ce
export function numberLine(r:Room,x:number,z:number,run:number){
  const {m,level}=r,first=x-2.24,end=x+run+1.732,w=end-first,edge=2.15
  const stripe=2.035
  // The lift-side and hall-side doors must stay clear at every landing.
  m.frame(first,.005,z+1.05,half,()=>{
    m.box(0,1.464,0,1.273,1.274,.043,wall,PAINT)
    r.label(String(level),0,1.481,.022,1.153,1.079,0,wall,pink)
    m.box(.532,stripe,.023,1.178,.026,.018,black)
  })
  if(level<6)m.frame(end,(mcHeights[level+1]-mcHeights[level])*.5,z,-half,()=>{
    m.box(0,1.697,0,2*edge,1.149,.045,wall,PAINT)
    m.box(0,stripe,.027,2*edge,.026,.017,black)
    r.label(String(level+.5),0,1.582,.024,1.71,.845,0,wall,pink)
  })
  for(const j of [0,1]){
    const start=level-j
    if(start<1||start>=6)continue
    const rise=mcHeights[start+1]-mcHeights[start]
    const side=j?-1:1,v=z+side*edge
    const y=(u:number)=>stripe+side*clamp((u-x)/run,0,1)*rise*.5
    const face=j?0:pi
    const at=(t:number)=>first+w*(j?1-t:t)
    const xp=[first,x,x+run,end]
    for(let i=0;i<3;i++){
      const a=xp[i],b=xp[i+1]
      m.tube([a,y(a),v],[b,y(b),v],.014,.014,black,5,PAINT)
    }
    for(let k=0;k<=50;k++){
      const p=at(k/50),h=k%10===0?.149:k%5===0?.091:.049
      m.box(p,y(p)-h/2,v,.011,h,.012,black,PAINT)
    }
    for(const [val,symbol,title,above] of constants){
      if(Math.floor(val*2)!==start*2+j)continue
      const X=at((val-start)*2-j)
      const a=clamp(X,first+.298,end-.354)
      const H=y(a)+(above?.442:-.445),Z=v-side*.036
      m.tube([X,y(X),v-side*.012],[a,H,v-side*.019],.011,.011,pink,6,PAINT)
      m.frame(a,H,Z,face,()=>{
        m.box(0,0,0,.565,.36,.057,0x939593,STEEL)
        m.box(0,0,.03,.548,.345,.006,silver,STEEL)
        r.label(symbol,0,.076,.036,.367,.163,0,silver,black)
        r.label(title,0,-.048,.036,.529,.066,0,silver,black)
        r.label(String(val),0,-.119,.036,.514,.065,0,silver,pink)
      })
      // The active floor changes as the walker steps onto the upper run.
      // Allow the first plaque on that run to be read from its bottom tread.
      const viewFrom=j?Math.min(a,x+run-.097):a
      const [u,b]=r.world(viewFrom,Z-side*.53),[cx,cz]=r.world(a,Z-side*.04)
      const read=r.activity.interact(u,r.y+y(viewFrom)-stripe,b,ref('math-constants.action.plaque',{symbol:literal(symbol)}),play=>play(480,.026,.09,0),1.156)
      read.inspect={x:cx,y:r.y+H,z:cz,yaw:r.yaw+face,width:.676,height:.408,seconds:9,dismiss:'Step away'}
    }
  }
}
