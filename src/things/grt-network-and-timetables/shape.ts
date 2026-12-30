type XY=readonly [number,number]
type Match={segment:number,fraction:number,metres:number,bearing:number,offset:number}
type Path={cost:number,points:Match[]}
function before(a:Path,b:Path){
  if(a.cost!==b.cost)return a.cost<b.cost
  for(const field of ['segment','fraction'] as const)for(let i=0;i<a.points.length;i++){
    const delta=a.points[i][field]-b.points[i][field]
    if(delta)return delta<0
  }
  return false
}

// For each segment, consider every consecutive group of calls ending here.
// Pool adjacent violations to solve the ordered least-squares fit on that segment.
export function project(line:XY[],calls:XY[]){
  let best:Path[]=[{cost:0,points:[]}],base=0
  for(let segment=0;segment+1<line.length;segment++){
    const [x,z]=line[segment],dx=line[segment+1][0]-x,dz=line[segment+1][1]-z
    const length=Math.hypot(dx,dz)
    if(!length)continue
    const next=best.slice(),bearing=(Math.atan2(dx,-dz)*180/Math.PI+360)%360
    for(let i=0;i<calls.length&&best[i];i++){
      const groups:{sum:number,count:number}[]=[]
      let lower=best[i].cost
      for(let j=i;j<calls.length;j++){
        const u=calls[j][0]-x,v=calls[j][1]-z
        let sum=(u*dx+v*dz)/(length*length),count=1
        const t=Math.min(1,Math.max(0,sum))
        lower+=(u-t*dx)**2+(v-t*dz)**2
        while(groups.length&&groups.at(-1)!.sum/groups.at(-1)!.count>sum/count){
          const g=groups.pop()!
          sum+=g.sum;count+=g.count
        }
        groups.push({sum,count})
        if(next[j+1]&&next[j+1].cost<lower)continue
        const points=best[i].points.slice()
        let cost=best[i].cost
        for(const g of groups){
          const fraction=Math.min(1,Math.max(0,g.sum/g.count))
          for(let k=0;k<g.count;k++){
            const [a,b]=calls[points.length]
            const error=(a-x-fraction*dx)**2+(b-z-fraction*dz)**2
            cost+=error
            points.push({segment,fraction,metres:base+fraction*length,bearing,offset:Math.sqrt(error)})
          }
        }
        const path={cost,points}
        if(!next[j+1]||before(path,next[j+1]))next[j+1]=path
      }
    }
    best=next
    base+=length
  }
  if(!best[calls.length])throw Error('No directed shape')
  const result=best[calls.length].points
  return result.map((p,i)=>({...p,ambiguous:result[i-1]?.metres===p.metres||result[i+1]?.metres===p.metres}))
}
