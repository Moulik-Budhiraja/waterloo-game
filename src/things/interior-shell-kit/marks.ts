import {Vector3 as V} from 'three'
import type {Bill,Vec} from './plan.ts'
import type {Condition,Changes} from './changes.ts'
import {extrude,type Part} from './fit.ts'
import type {Stock} from './doors.ts'

export function mark(b:Bill,c?:Condition){
 const band=!c||c.cp===100?0:c.cp>=75?1:c.cp>=25?2:3
 const [x,y,z]=c?.point??[0,0,0]
 let angle=Math.PI/2,distance=Infinity
 if(band)for(const o of b.openings)for(const [a,t] of o.cut){
  const d=Math.hypot(a-x,t-y)
  if(d<distance){distance=d;angle=Math.atan2(t-y,a-x)}
 }
 return {band,angle,x,y,z,count:[0,1,3,5][band],length:[0,80,180,320][band],width:[0,.5,1,3][band],radius:[0,25,75,150][band]}
}

// Each white return sits on a retained edge only. No new solid enters the aperture.
export function torn(b:Bill,state:Changes,cuts:Stock){
 const result:Part[]=[]
 for(const id of state.removed){
  const cell=/^(-?1)\/(\d+)\/(\d+)\/face$/.exec(id)
  if(!cell)continue
  const [,side,col,row]=cell.map(Number)
  if((side===1?b.p.substrate:b.p.back??b.p.substrate)!=='drywall')continue
  const x=406.4*col-b.p.length*500,y=406.4*row,z=side===1?0:-b.depth
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const neighbour=side+'/'+(col+dx)+'/'+(row+dy)+'/face'
   if(state.removed.includes(neighbour))continue
   const keep=b.solids.filter(s=>s.id===neighbour)
   const contains=(u:number,v:number)=>keep.some(s=>s.polygon.every(([a,t],i,q)=>{
    const [d,e]=q[(i+1)%q.length]
    return (d-a)*(v-t)-(e-t)*(u-a)>=-1e-5
   }))
   const map=([u,v,t]:Vec)=>{
    const r=u-900,d=2000-v
    return new V(x+(dx>0?406.4:0)+Math.abs(dy)*r+dx*d,y+(dy>0?406.4:0)+Math.abs(dx)*r+dy*d,z+side*(t+.22))
   }
   for(const [k,a,c] of cuts.get('flush')!){
    if(k!=='tear')continue
    const h=extrude(a.map(map),c.map(map))
    // The adjoining sheet already owns a full-depth return. Only the torn
    // paper surface is exposed, even in a checkerboard of missing cells.
    const skin=h.filter(f=>f.every(v=>Math.abs(v.z-z)<.25))
    if(h.flat().every(v=>contains(v.x,v.y)))result.push({id:neighbour,finish:'gypsum',mass:0,hull:skin})
   }
  }
 }
 return result
}
export const damageShader=`
 if(shellFlags.y>0.5)ml.colour*=.76;
 if(shellFlags.z>0.5)ml.colour*=.47;
 if(shellMark.z>0.){
  vec2 delta=shellMark.xy;
  float band=shellMark.z;
  float rad=band==1.?25.:band==2.?75.:150.;
  float impact=1.-smoothstep(.64,1.,length(delta)/rad);
  if(shellFlags.w==1.){
   float span=band==1.?80.:band==2.?180.:320.;
   float width=band==1.?.5:band==2.?1.:3.;
   float mask=0.;
   for(int i=0;i<5;i++){
    if(float(i)>=band*2.-1.)break;
    float angle=shellMark.w+(i==0?0.:i==1?.610865:i==2?-.610865:i==3?1.22173:-1.22173);
    vec2 dir=vec2(cos(angle),sin(angle));
    float along=dot(delta,dir);
    float jog=(mlNoise(vec2(along*.075,angle))-.5)*min(12.,abs(along)*.4);
    float off=abs(dot(delta,vec2(-dir.y,dir.x))+jog);
    if(along>=0.&&along<=span)mask=max(mask,(1.-smoothstep(.5*width-aa,.5*width+aa,off))*min(1.,width/aa));
   }
   ml.colour*=1.-.94*mask;
   ml.rough+=.12*mask;
  }else{
   float fibre=mlNoise(delta*vec2(.3,.06));
   float ridge=length(delta)/rad+.05*fibre;
   float crease=1.-smoothstep(0.,.07,abs(ridge-.85));
   ml.slope+=delta/rad*(.56*impact-.4*crease);
   ml.colour*=1.-.29*impact-.34*crease-.18*fibre*impact;
   ml.rough+=.13*impact;
  }
  if(band==3.&&shellFlags.w==2.){
   float lip=length(delta)+mlNoise(delta*.045)*25.+mlNoise(delta*.36)*6.;
   if(lip<85.)discard;
   if(lip<90.)ml.colour=vec3(.35,.19,.09);
  }
  if(shellFlags.w==3.){
   // Paper cells exposed under the damaged 3 mm hardboard skin.
   vec2 pitch=vec2(24.,41.5692);
   vec2 cell1=mod(p,pitch)-pitch*.5,cell2=mod(p+pitch*.5,pitch)-pitch*.5;
   vec2 cell=abs(dot(cell1,cell1)<dot(cell2,cell2)?cell1:cell2);
   float edge=max(cell.x,dot(cell,vec2(.5,.866025)));
   ml.colour=mix(vec3(.038,.019,.009),vec3(.52,.31,.13),smoothstep(10.4-aa,11.5+aa,edge));
  }
  if(shellFlags.x>0.)ml.colour*=1.-impact*.93;
 }
`
