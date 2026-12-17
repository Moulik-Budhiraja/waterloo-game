// Coach-local positions in metres. Reverse this manoeuvre to back down the ramp.
const quarter=Math.PI/2
const poses=[
  [0,5.278,3.23,0],
  [3.6,5.278,.36,0],
  [5.4,5.278,.36,quarter],
  [6.1,4.79,.36,quarter],
  [7.4,3.98,0,quarter],
  [10.2,.27,0,quarter],
  [11.2,.27,0,Math.PI],
  [12.5,.27,.77,Math.PI],
  [13.5,.27,.81,quarter],
  [14,.51,.81,quarter]
]
export function wheelchair(progress:number,platform:number){
  const t=Math.min(1,Math.max(0,progress))*14
  const i=poses.findIndex((p,i)=>i>0&&p[0]>=t)
  const a=poses[i-1],b=poses[i]
  const mix=(k:number)=>a[k]+(b[k]-a[k])*(t-a[0])/(b[0]-a[0])
  const z=mix(2)
  const y=.259+(platform-.259)*Math.max(0,Math.min(1,(z-1.24)/1.22))
  return {x:mix(1),z,y,heading:mix(3)}
}
export function pedestrianAhead(along:number,side:number,forward:number,lateral:number,speed:number){
  // Sweep both trajectories, including the space covered by the front bumper.
  for(let j=0;j<=12;j++){
    const t=j*.1,x=along+(forward-speed)*t
    if(x>0&&x<6.85&&Math.abs(side+lateral*t)<1.98)return true
  }
  return false
}

// Match Traffic's rear stop line in the car's frame, even around bends.
export function passingCoach(a:number,b:number,dx:number,dz:number,rx:number,rz:number){
  const along=a*dx+b*dz
  return -(a*rx+b*rz)<=7&&along> -8&&along<10&&Math.abs(a*dz-b*dx)<5.7&&rx*dx+rz*dz>.7
}

export function clearCoach(m:{x:number,z:number,time:number,moving:number},
  b:{x:number,z:number,dx:number,dz:number,dt:number},resample:()=>void,
  blend:(a:number,b:number,x:number)=>number){
  const x=m.x-b.x,z=m.z-b.z
  // Pause a walker approaching the side of the coach. Retain their
  // route phase so they continue from the same point once clear.
  const along=x*b.dx+z*b.dz,side=z*b.dx-x*b.dz
  if(along>4.5&&along<7.1&&Math.abs(side)<2.45){
    // A crossing walker has priority at the nose. Walk just in
    // front of the bumper instead of waiting for a yielding bus.
    const step=(7.1-along)*blend(2.45,1.9,Math.abs(side))
    m.x+=step*b.dx;m.z+=step*b.dz
  }else if(along>=-6.7&&along<=4.5&&Math.abs(side)<2.12){
    m.time-=b.dt
    resample()
    // A newly selected walker or a turning coach can already be
    // inside the side buffer. Keep the waiting position clear too.
    const lateral=(m.z-b.z)*b.dx-(m.x-b.x)*b.dz
    const offset=(Math.sign(lateral)||1)*Math.max(0,2.12-Math.abs(lateral))
    m.x-=offset*b.dz;m.z+=offset*b.dx
    m.moving=0
  }
}
