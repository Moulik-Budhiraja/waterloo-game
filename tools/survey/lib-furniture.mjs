// Run after saving the public H5P library maps and associated hotspot
// locations. A colour component is one side of a shelf, not one bookcase.
// Combine the sides and merge bays only across sub-shelf gaps.
import {colourPlan,planKey} from './library-map.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const round=v=>Math.round(v*100)/100
// Long wall pixels shared by the scale reference on each floor. The main
// floor references the curtain wall. The other floors use the perimeter.
const geometry={
  1:[50,183,1704,1837,49.38,49.38],
  2:[174,169,1552,1579,41.15,41.15],
  3:[27,34,1726,1723,49.38,49.38],
  6:[83,61,1708,1680,32.92,32.92],
  7:[59,56,1697,1687,32.92,32.92],
  8:[62,55,1697,1682,32.92,32.92],
  9:[47,48,1708,1701,32.92,32.92],
  10:[51,43,1708,1693,32.92,32.92]
}
export function centres(n){
  const [l,t,r,b,w,h]=geometry[n]
  return (x,z)=>[w*((x-l)/(r-l)-.5),h*((z-t)/(b-t)-.5)]
}
function merge(pad,items){
  const out=[]
  for(const row of items){
    let [a,b,c,d]=row
    for(let i=out.length-1;i>=0;i--){
      const [x,z,u,v]=out[i]
      if(a>u+pad||b>v+pad||c<x-pad||d<z-pad)continue
      a=Math.min(x,a);b=Math.min(z,b);c=Math.max(u,c);d=Math.max(v,d)
      out.splice(i,1)
    }
    out.push([a,b,c,d])
  }
  return out
}
export function furnishings(n,raw){
  const locate=centres(n),cells=raw.map(([a,b,c,d,k])=>[...locate(a,b),...locate(c,d),k/((c-a)*(d-b))])
  const cases=[],desks=[],large=[],pieces=[]
  for(const [x,z,u,v,fill] of cells){
    const w=u-x,h=v-z
    if(fill<.74)continue
    const i=Math.max(w,h),j=Math.min(w,h)
    const shape=[x,z,u,v]
    if(j>=.131&&j<.289&&i>.679&&i<1.02)cases.push(shape)
    if(j>=.351&&j<=.55&&i>=.685&&i<=1.218)desks.push(shape)
    if(j>.575&&j<1.247&&i>.694&&i<2.12)large.push(shape)
  }
  const targets=arr=>arr.map(([x,z,u,v])=>[(x+u)/2,(z+v)/2,u-x,v-z].map(round)).sort((a,b)=>a[1]-b[1]||a[0]-b[0])
  for(const s of merge(.166,cases)){
    if(Math.max(s[2]-s[0],s[3]-s[1])>1.33)pieces.push(s)
  }
  return {shelves:targets(pieces),desks:targets(desks),tables:targets(merge(.137,large))}
}
export async function records(path,output){
  const geometry={},summary={}
  for(const n of [1,2,3,6,7,8,9,10]){
    const key=planKey(n),p=await colourPlan(join(path,key+'.png'))
    const guide=JSON.parse(readFileSync(join(path,key+'.json')))
    const data=furnishings(n,p.boxes)
    const anchors=guide.hotspots.map(h=>[h.header.replaceAll('&amp;','&'),...centres(n)(h.position.x*p.w/100,h.position.y*p.h/100).map(round)])
    geometry[n]=data
    summary[n]={...data,anchors}
    console.log(n,...Object.entries(data).map(([k,v])=>k+' '+v.length))
  }
  writeFileSync(join(path,'mapped.json'),JSON.stringify(summary))
  if(output)writeFileSync(output,`// Generated from University of Waterloo Libraries interactive floor maps.
// Entries are [centre X, centre Z, width, depth] in metres.
type Marks=[number,number,number,number][]
export const furnishings:Record<number,{shelves:Marks,desks:Marks,tables:Marks}>={
${Object.entries(geometry).map(([n,o])=>'  '+n+':{\\n'+Object.entries(o).map(([key,v])=>'    '+key+':'+JSON.stringify(v)).join(',\\n')+'\\n  }').join(',\\n')}
}
`.replaceAll('\\n','\n'))
}
if(process.argv[1]===fileURLToPath(import.meta.url))await records(process.argv[2],process.argv[3])
