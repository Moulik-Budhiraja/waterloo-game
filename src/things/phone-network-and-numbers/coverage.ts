type Point=readonly [number,number]
export type Place={place:string,level:number,grade:number,x:number,y:number,z:number,basement?:number,lift?:boolean,tunnel?:boolean}
export type Location=Place|'outside'|'unknown'
type Volume={place:string,level:number,floor:number,ceiling:number,polygon:Point[]}
export function contains(points:readonly Point[],x:number,z:number){
  let inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[j],[c,d]=points[i]
    if(Math.abs((x-a)*(d-b)-(z-b)*(c-a))<1e-8&&x>=Math.min(a,c)&&x<=Math.max(a,c)&&z>=Math.min(b,d)&&z<=Math.max(b,d))return true
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
  }
  return inside
}
export function coverage(){
  const sources=new Map<string,{revision:number,volumes:Volume[]}>()
  function registerCoverage(source:string,revision:number,volumes:Volume[]){
    const old=sources.get(source)
    if(!source||!Number.isSafeInteger(revision)||!Array.isArray(volumes)||!volumes.every(v=>v.place&&
      [v.level,v.floor,v.ceiling].every(Number.isFinite)&&v.floor<v.ceiling&&v.polygon.length>=3&&
      v.polygon.every(p=>p.length===2&&p.every(Number.isFinite))))return false
    if(old?.revision===revision)return JSON.stringify(old.volumes)===JSON.stringify(volumes)
    if(revision!==(old?.revision??0)+1)return false
    sources.set(source,{revision,volumes:structuredClone(volumes)})
    return true
  }
  function signal(l:Location){
    if(l==='outside')return 4
    if(l==='unknown'||l.lift||l.tunnel||![l.grade,l.level,l.x,l.y,l.z].every(Number.isFinite))return 0
    const depth=l.basement??l.grade-l.level
    if(depth>=2)return 0
    for(const {volumes} of sources.values())for(const v of volumes)
      if(v.place===l.place&&v.level===l.level&&l.y>=v.floor&&l.y<v.ceiling&&contains(v.polygon,l.x,l.z))return 0
    return depth>0?1:3
  }
  return {signal,registerCoverage}
}
