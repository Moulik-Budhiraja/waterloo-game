import {distSq,inRing,segments,smooth} from '../src/geo.ts'
import {lawnMap,lawnGrade} from './west-lawn.mjs'
import {top,low,courtPad,courtHole} from '../src/west-luther-court.ts'
import {vPoint,vLocal,portico,foyer,sunBeds} from '../src/west-luther-plan.ts'
const point=p=>vPoint(...p).map(x=>+x.toFixed(3))
export function lutherApproach(streets,areas){
  lawnMap(streets,areas)
  // The Sunshine address resolves to a private side wall on the original
  // combined apartment footprint. Both actual front doors face a drive.
  const where=(p,x,z)=>{
    const [a,b]=vLocal(...p)
    return Math.hypot(a-x,b-z)<.32
  }
  for(let i=streets.length-1;i>=0;i--){
    const s=streets[i]
    if(s.type==='approach'&&where(s.p[0],43.95,55.57))streets.splice(i,1)
  }
  const add=(w,...p)=>streets.push({type:'foot',w,surface:'concrete',p:p.map(point)})
  const court=p=>areas.push({type:'paved',surface:'paving_stones',p:p.map(point)})
  add(2.419,portico,[-32.033,-11.546],[-40.347,-11.747],[-73.71,-11.913])
  add(2.212,[4.043,-11.056],[8.051,-11.033],[13.966,-9.288],[16.84,-9.44])
  add(2.678,foyer,[25.74,56])
  add(1.738,[9.568,-1.502],[9.833,-4.42],[10.11,-5.171])
  court([[-28.303,-16.358],[-32.316,-16.316],[-32.33,-6.912],[-28.298,-6.886]])
  court([[4.02,-15.325],[7.113,-15.542],[8.198,-11.991],[8.037,-7.921],[6.224,-6.346],[4.021,-6.35]])
  court([[18.823,51.796],[18.845,55.759],[30.168,55.788],[30.171,51.784]])
}

const rim=Array.from(segments(courtHole,true))
const outer=Array.from(segments(courtPad,true))
const distance=(segments,x,z)=>Math.sqrt(Math.min(...segments.map(([a,b])=>distSq(x,z,a,b))))
export function lutherGrade(field,ix,trees){
  lawnGrade(field,ix,trees)
  for(let i=235;i<=256;i++)for(let j=340;j<=361;j++){
    const [x,z]=vLocal(i*2,j*2),k=ix(i,j)
    const d=inRing(x,z,courtPad)?0:distance(outer,x,z)
    const h=inRing(x,z,courtHole)?0:distance(rim,x,z)
    if(d<3.75){
      const y=top-.039+smooth(2.694,1.403,h)*(low-top-.259)
      field[k]+=(y-field[k])*smooth(3.75,.163,d)
    }
  }
  // The two trees are beside, rather than inside, the pergolas.
  for(const tree of trees){
    if(tree[0]<479||tree[0]>535||tree[1]<672||tree[1]>735)continue
    const [x,z]=vLocal(...tree)
    if(Math.hypot(x+57.06,z+17.14)<.91){
      const [a,b]=point([-57.612,-19.814]);tree[0]=a;tree[1]=b
    }
  }
}

const apron=[
  [-.187,59.812],[1.727,59.758],[1.864,57.576],[3.942,57.712],[2.721,52.345],
  [15.91,51.476],[22.043,53.021],[27.631,54.076],[34.419,55.782],
  [38.119,57.917],[39.591,59.329],[41.043,61.438],[41.149,74.341],
  [9.824,74.41],[9.61,70.563],[8.173,67.587],[5.126,65.233],[1.886,64.408],[-1.014,64.201]
].map(point)
const walks=[
  [[2.671,47.737],[16.412,47.735],[16.417,51.806],[21.638,51.811],[23.602,53.844],
    [27.944,53.923],[40.961,53.848],[40.936,55.962],[34.342,56.085],[34.289,57.744],
    [2.282,57.743],[1.282,56.671],[1.291,53.294],[2.39,53.08]],
  [[23.846,55.092],[27.788,55.092],[27.801,85.741],[23.69,82.148]],
  [[-.563,71.495],[41.114,71.374],[41.158,74.238],[-.619,74.198]],
  [[39.985,51.44],[43.266,51.364],[43.361,73.76],[40.991,74.274]],
  [[-74.673,-12.925],[-32.398,-12.901],[-32.441,-10.489],[-74.738,-10.703]]
].map(p=>p.map(point))
export function lutherPaving(g,inside,{fill,colors}){
  if(inside({p:apron})){
    fill(g,apron,null,colors.parking)
    for(const bed of sunBeds)fill(g,bed.map(point),null,colors.garden)
  }
  for(const p of walks)if(inside({p}))fill(g,p,null,colors.concrete)
}
