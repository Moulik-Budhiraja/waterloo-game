// Compare common structure in two adjoining drawing grids. An apparently
// well-aligned centroid can still put entrance leaves metres apart when
// the plot scales differ, so report drift at the ends as well as the centre.
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {sheets} from './placements.mjs'
import {draft} from './draft.mjs'
import {lines,refine} from './register.mjs'

export const overlaps=[
  ['B1-02','B2-02',-161,85,-145,111],
  ['B1-01','STC-01',-154,105,-140,157],
  ['B2-01','STC-01',-220,101,-153,111.9]
]
export function neighbourFit(anchor,moving,box){
  function section(rows,d=0){
    return rows.map((axis,k)=>axis.filter(([p,a,c])=>p>=box[k]-d&&p<=box[k+2]+d&&c>box[1-k]&&a<box[3-k]))
  }
  const first=section(anchor),second=section(moving,1.3)
  let best=[0,0,1,0]
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    let current=[i*.33,j*.33,1,0]
    for(const r of [.6,.411,.295,.232,.16,.11,.076,.052,.041,.029,.018]){
      current=refine(first,second,current,r)
      if(!current[3]||Math.abs(current[2]-1)>.085){current[3]=0;break}
    }
    if(current[3]>best[3])best=current
  }
  const [x,z,scale,weight]=best
  if(!weight)return
  const drift=(a,b)=>[a*(scale-1)+x,b*(scale-1)+z]
  const middle=drift((box[0]+box[2])/2,(box[1]+box[3])/2)
  let worst=0
  for(const u of [box[0],box[2]])for(const v of [box[1],box[3]])worst=Math.max(worst,Math.hypot(...drift(u,v)))
  return {x,z,scale,weight,middle,worst}
}

if(fileURLToPath(import.meta.url)===process.argv[1]){
  const [folder,...requested]=process.argv.slice(2)
  const params=new Map(Object.values(sheets).flat().map(([,key,...b])=>[key,b]))
  const load=id=>lines(draft(join(folder,id+'.pdf')),params.get(id))
  for(const [a,b,...box] of requested.length?[[...requested.slice(0,2),...requested.slice(2).map(Number)]]:overlaps){
    if(!params.has(a)||!params.has(b))continue
    const fit=neighbourFit(load(a),load(b),box)
    if(!fit){console.log(a,b,'no overlap in both directions');process.exitCode=1;continue}
    const {scale,weight,middle,worst}=fit
    console.log(a,b,'weight',weight.toFixed(1),'scale',scale.toFixed(6),'shift',...middle.map(d=>d.toFixed(3)),'max',worst.toFixed(3),'m')
    if(worst>.366)process.exitCode=1
  }
}
