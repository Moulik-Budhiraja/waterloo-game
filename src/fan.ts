import {clamp,local,type Pt} from './geo.ts'
import {CARPET,STEEL,LIGHT,type V} from './mesh.ts'
import type {Room} from './room.ts'

type Bank={from:number,to:number,n:number}
export type Fan={
  x:number,z:number,angle:number,radii:number[],height:number[],front:number,back:number,
  aisles:number[],aisleWidth:number,edges:(radius:number)=>[number,number],
  places:(row:number,radius:number)=>Bank[],name:string
}
export function radialPoint(f:Pick<Fan,'x'|'z'|'angle'>,distance:number,angle:number):Pt{
  const a=f.angle+angle
  return [f.x+distance*Math.sin(a),f.z+distance*Math.cos(a)]
}
export function fanLevel(f:Fan,distance:number){
  if(distance<=f.radii[0])return f.height[0]
  for(let i=1;i<f.radii.length;i++){
    if(f.radii[i]<distance)continue
    const t=(distance-f.radii[i-1])/(f.radii[i]-f.radii[i-1])
    return f.height[i-1]+t*(f.height[i]-f.height[i-1])
  }
  return f.height.at(-1)!
}

// A bank is cut out of the stair ribbon in metres, not degrees. This
// keeps every aisle the same walkable width all the way down to the stage.
export function steppedFan(r:Room,f:Fan){
  const {radii,height,angle,aisles,aisleWidth}=f,m=r.m
  const at=(distance:number,a:number,y:number):V=>{
    const [x,z]=radialPoint(f,distance,a)
    return [x,y,z]
  }
  const edges=(d:number)=>{
    const gap=Math.asin(aisleWidth*.5/d),[low,high]=f.edges(d)
    return [low,...aisles.flatMap(a=>[a-gap,a+gap]),high]
  }
  const patch=(p:number,q:number,h:number,dh:number,j:number,step:boolean)=>{
    const low=edges(p),high=edges(q)
    const count=Math.max(1,Math.ceil(q*(high[j+1]-high[j])/.54))
    const point=(i:number,d:number,bounds:number[],y:number)=>at(d,bounds[j]+i*(bounds[j+1]-bounds[j])/count,y)
    for(let i=0;i<count;i++){
      const a=point(i,q,high,h),b=point(i+1,q,high,h),c=point(i+1,p,low,h),d=point(i,p,low,h)
      m.quad(a,b,c,d,step?0x575555:0x403f44,CARPET)
      if(dh>.002)m.quad(c,point(i+1,p,low,h-dh-.003),point(i,p,low,h-dh-.003),d,0x333339,STEEL)
      if(step){
        m.tube(d,c,.017,.017,0xbcb9ae,5,STEEL)
        if(i===0)m.tube(d,point(.315,p,low,h),.019,.019,0xffe7a3,5,LIGHT)
      }
    }
    const lower=(p:V):V=>[p[0],p[1]-.162,p[2]]
    if(!step){
      const a=point(0,q,high,h),b=point(count,q,high,h),c=point(count,p,low,h),d=point(0,p,low,h)
      m.quad(d,a,lower(a),lower(d),0x353539,STEEL)
      m.quad(c,lower(c),lower(b),b,0x353539,STEEL)
    }
  }
  for(const [i,radius] of radii.entries()){
    const low=i===0?f.front:(radii[i-1]+radius)/2
    const high=i===radii.length-1?f.back:(radii[i+1]+radius)/2
    const h=height[i],dh=i===0?.09:h-height[i-1]
    for(let j=0;j<=aisles.length;j++)patch(low,high,h,dh,2*j,false)
    for(let j=0;j<aisles.length;j++){
      patch(low,radius,h-dh*.5,dh*.5,2*j+1,true)
      patch(radius,high,h,dh*.5,2*j+1,true)
    }
    for(const {from,to,n} of f.places(i,radius)){
      const pitch=(to-from)*radius/n
      if(pitch<.425)throw Error('Insufficient width for '+f.name+' row '+i+' '+pitch)
      const aisle=aisles.reduce((best,t)=>Math.abs(t-(from+to)*.5)<Math.abs(best-(from+to)*.5)?t:best)
      const access=radialPoint(f,radius,aisle)
      r.row(()=>{
        for(let seat=0;seat<n;seat++){
          const t=from+(to-from)*(seat+.5)/n
          const [x,z]=radialPoint(f,radius,t),a=angle+t+Math.PI
          const scale=clamp(pitch/.585,.771,.972)
          r.prop('auditorium',x,z,a,h,scale,f.name)
          const s=.241*scale
          const left=r.world(...local(x,z,a,-s,-.075)),right=r.world(...local(x,z,a,s,-.075))
          r.barriers.line(left,right,.121,r.y+h-.215,r.y+h+.851,false,r.l)
          if(r.rnd()<.088&&seat>0&&seat<n-1&&pitch>.498)r.patron('seated',x,z,a,h)
          else r.seat(x,z,a,h)
        }
      },access,{bend:true})
    }
  }
}
