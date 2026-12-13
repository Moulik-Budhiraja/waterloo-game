import {along,distSq,clamp,lerp,local,segments,smooth} from '../src/geo.ts'
import {lineOfRail,platforms} from '../src/rail-line.ts'
// Fit both rail profiles to the same gently sloping datum near the platforms.
// Smooth the bare-earth readings along the track away from the platforms.
export function gradeTracks(lines,field,index,limit) {
  const source=field.slice(),weight=new Float32Array(field.length)
  for(const south of [true,false]){
    const path=lineOfRail(lines,south)
    const chain=[]
    for(const [p,,length,a] of segments(path)){
      const n=Math.ceil(length/2)
      for(let i=0;i<n;i++){
        const [x,z]=local(...p,a,i*length/n,0)
        chain.push({x,z,y:source[index(Math.round(x/2),Math.round(z/2))]})
      }
    }
    const profile=chain.map(({x,z},i)=>{
      let sum=0,total=0
      for(let j=-25;j<=25;j++){
        const t=chain[clamp(i+j,0,chain.length-1)]
        const w=1-j*j/676
        sum+=t.y*w;total+=w
      }
      let value=sum/total
      for(const s of platforms){
        const [u,v]=s.uv(x,z)
        value+=smooth(94,53,Math.max(Math.abs(u),Math.abs(v)*2))*(s.y(u)-value)
      }
      if(x>70&&x<194&&z>-323&&z< -202)
        value+=smooth(63,31,Math.hypot(x-119,z+283))*(5.488-value)
      return value
    })
    for(let i=1;i<chain.length;i++){
      const a=[chain[i-1].x,chain[i-1].z],b=[chain[i].x,chain[i].z]
      for(let j=Math.round(a[0]/2)-5;j<=Math.round(a[0]/2)+5;j++)for(let k=Math.round(a[1]/2)-5;k<=Math.round(a[1]/2)+5;k++){
        if(Math.max(Math.abs(j),Math.abs(k))>limit)continue
        const x=j*2,z=k*2,q=index(j,k),d=Math.sqrt(distSq(x,z,a,b))
        const u=along(x,z,a,b),w=smooth(8.7,2.42,d)
        const rank=w*(1-.0028*d)
        if(!w||rank<=weight[q])continue
        weight[q]=rank
        field[q]=lerp(source[q],lerp(profile[i-1],profile[i],u),w)
      }
    }
  }
  for(const s of platforms){
    for(let x=Math.round(s.cx/2)-36;x<=s.cx/2+36;x++)for(let z=Math.round(s.cz/2)-36;z<=s.cz/2+36;z++){
      const [u,v]=s.uv(x*2,z*2),q=index(x,z)
      const w=smooth(6.4,0,Math.max(Math.abs(u)-49.15,Math.abs(v)-7.02))
      if(w)field[q]+=w*(s.y(u)-field[q])
      // Transition between the island ramp and the E5 crossing over 20 m.
      if(s===platforms[0]&&u>42&&u<73&&Math.abs(v)<12.5){
        const surface=lerp(s.y(43),5.488,smooth(43,63,u))
        const mix=smooth(12.5,6.1,Math.abs(v))*smooth(73,63,u)*smooth(42,44,u)
        field[q]+=mix*(surface-field[q])
      }
    }
  }
}
