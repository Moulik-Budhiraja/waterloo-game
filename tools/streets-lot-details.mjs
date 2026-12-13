// Positions measured in the spring flight. The entrance frames use +v
// down the cropped image and turn clockwise. Lamp locations are the bases,
// not the offset heads at the tops of the poles.
import {rotated,traces} from './streets-lots.mjs'
import {nearLine} from '../src/geo.ts'

const pi=Math.PI,round=x=>Math.round(x*100)/100
// Front faces +v. Add pi/2 to face the right edge of the crop.
const equipment={
  30689463:[[14.21,32.76,-1.92,'permit','A']],
  232461252:[[207.27,38.19,pi/2,'visitor','C'],[91.21,80.23,0,'meter'],[136.72,98.55,pi,'meter']],
  133945891:[[37.63,44.7,0,'permit','R'],[46.07,29.65,0,'gate'],[46.67,25.93,pi,'gate','open']],
  133945892:[[55.99,45.4,0,'visitor','N']],
  133945967:[[124.39,38.71,1.92,'permit','L']],
  137280554:[[61.84,-5.29,pi,'visitor','M']],
  133945881:[[83.13,43.59,pi/2,'permit','B']],
  56067797:[[-5.48,2.3,pi,'visitor','H'],[-1.6,12.05,pi,'gate'],[-2.41,16.89,0,'gate','open']],
  157487007:[[8.71,2.76,pi,'visitor','HV'],[-.96,9.37,pi,'gate']],
  55991157:[[-.78,2.84,-pi/2,'gate'],[-.13,1.61,pi/2,'gate','open']],
  133946119:[[19.28,80.48,-pi/2,'visitor','X']]
}

export function parkingObjects(areas,props,streets,plan){
  for(const lot of areas){
    const id=lot.lot,trace=traces[id],objects=equipment[id]
    if(!trace?.lights&&!objects)continue
    const f=rotated(lot,trace?.yaw),at=(u,v)=>f.point(u,v).map(round)
    for(const [u,v] of trace?.lights||[]){
      const [x,z]=at(u,v)
      // Replace the stock low pedestrian lamp near a measured high mast.
      for(let i=props.length-1;i>=0;i--){
        const [a,b,kind]=props[i]
        if(kind==='lamp'&&Math.hypot(x-a,z-b)<3.8)props.splice(i,1)
      }
      plan.posts.push([x,z,round(f.yaw),'mast'])
    }
    for(const [u,v,angle,kind,label] of objects||[]){
      const [x,z]=at(u,v),a=round(f.yaw+angle)
      if(streets.some(r=>['foot','steps','rail','bike'].includes(r.type)&&!r.sky&&nearLine(x,z,r.p,r.w/2+.28)))continue
      plan.posts.push(label?[x,z,a,kind,label]:[x,z,a,kind])
    }
    const stripe=(x,z,u,v,w=.109,kind='white')=>plan.paint.push({p:[at(x,z),at(u,v)],w,kind})
    if(id===133945891){
      stripe(46.23,25.52,46.23,43.46,.136,'yellow')
      stripe(42.42,30.56,45.94,30.56,.328)
      stripe(42.42,43.26,45.94,43.26,.358)
    }
    if(id===133945892)stripe(45.61,45.1,48.8,45.1,.269)
    if(id===133945881)for(let i=0;i<9;i++)stripe(78.3,44.68+i*.93,80.42,44.68+i*.93,.392)
    if(id===232461252){
      // On C's southern edge the map cuts through the final bank. Retain
      // the four extrema used for registration when correcting that line.
      for(const [u,v,a,b] of [[105.6,159.8,105.6,164.33],[127.7,161.4,127.7,164.72],
        [134,77.5,134,78.49],[170.1,77.3,170.1,78.32]]){
        const [x,z]=at(u,v)
        const j=lot.p.findIndex(([i,k])=>Math.hypot(i-x,k-z)<.53)
        if(j>=0)lot.p[j]=at(a,b)
      }
      stripe(35.75,89.24,178.18,88.92,.135,'yellow')
      for(const x of [57.17,157.26]){
        plan.symbols.push([...at(x,86.65),round(f.yaw+pi),'aisle'])
        plan.symbols.push([...at(x,91.38),round(f.yaw),'aisle'])
      }
      for(const v of [82.44,94.59]){
        stripe(132.45,v,135.4,v)
        stripe(132.45,v,132.45,v+3.21)
        stripe(135.4,v,135.4,v+3.21)
        for(let i=0;i<=4;i++)stripe(132.51,v+i*.568,135.34,v+.74+i*.568,.084)
      }
    }
  }
}
