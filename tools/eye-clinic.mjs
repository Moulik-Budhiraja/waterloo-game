import {smooth} from '../src/geo.ts'
import {clinicId,clinicBase,clinicLocal,clinicWorld,clinicOutline,clinicDoor,clinicRows,clinicYaw} from '../src/eye-clinic-plan.ts'
const toSite=([u,v])=>clinicWorld(u,v).map(k=>+k.toFixed(3))

export function clinicMap(blocks,streets,areas,plan){
  const b=blocks.find(q=>q.id===clinicId)
  if(!b)return
  delete b.city
  Object.assign(b,{p:clinicOutline.map(toSite),base:clinicBase,h:5.472,levels:1,
    publicLevels:1,name:'Waterloo Eye Institute',ref:'WEI',kind:'clinic',visit:true,entries:[toSite([clinicDoor.u,0])]})
  // Keep the through lane clear of the parking rows on all four sides.
  // Preserve the shared endpoints on Phillip and the south service loop.
  for(const s of streets){
    if(s.type!=='service')continue
    const [u,v]=clinicLocal(...s.p[0])
    if(Math.hypot(u-117.43,v+18.32)<1.24){
      s.p.splice(1,s.p.length-2,...[[107.362,-17.316],[94,-17.311],[53,-17.524],[0,-17.499],
        [-3.391,-16.194],[-5.803,-13.631],[-6.38,-10.01],[-6.321,36.74],[-6.93,41.63]].map(toSite))
    }
    if(Math.hypot(u-100.418,v+17.361)<1.26)s.p=[[98.031,-17.342],[98.1,41.581]].map(toSite)
  }
  const parking=[
    [[-24.257,-25.719],[53.74,-26.838],[53.772,-21.036],[109.835,-21.31],[109.835,-13.965],
      [88.32,-13.96],[88.086,6.184],[83.623,6.35],[83.423,-4.529],[60.701,-4.478],[60.73,.912],
      [38.216,.912],[38.04,.22],[-.403,.22],[-2.847,2.12],[-2.806,30.445],[-1.667,32.038],[37.706,32.1],
      [37.875,38.9],[96.572,38.888],[96.643,42.895],[-20.222,47.024],[-22.327,45.236]],
    [[93.316,-15.416],[107.608,-15.493],[107.53,38.046],[109.412,38.363],[109.448,44.212],[95.46,44.25],[94.951,13.34],[93.489,12.35]]
  ]
  for(const p of parking)areas.push({type:'paved',surface:'asphalt',p:p.map(toSite)})
  for(const p of parking)plan.patches.push({surface:'parking',p:p.map(toSite)})
  const stripe=(...q)=>plan.paint.push({p:q.map(toSite),kind:'yellow',w:.094})
  for(const row of clinicRows){
    const {x,z,pitch,n,dx,dz,w,v}=row
    const at=(i,f)=>[x+i*dx*pitch+w*f,z+i*dz*pitch+v*f]
    for(let i=0;i<=n;i++)stripe(at(i,0),at(i,1))
    if(row.paired)stripe(at(0,.5),at(n,.5))
    for(const i of row.accessible||[]){
      const [col,slot]=[Math.floor(i/n),i%n]
      plan.symbols.push([...toSite(at(slot+.5,col?.918:.082)),clinicYaw+(col?Math.PI:0),'access'])
    }
  }
  stripe([18.047,-3.536],[18.047,-1.748],[29.075,-1.748],[29.075,-3.536])
  for(let u=18.167;u<28.096;u+=1.073)stripe([u,-3.508],[u+.982,-1.792])
  for(const p of [
    [[-.14,-.014],[-1.65,.71],[-2.88,2.11],[-2.88,30.38],[-1.66,32.08],[37.613,32.08]],
    [[88.317,-13.967],[88.121,6.213],[83.751,6.354]],
    [[93.484,-13.912],[93.485,12.311],[94.982,13.33],[95.455,38.811],[38.056,38.892]]
  ])plan.curbs.push(p.map(toSite))
}

export function clinicGrade(field,ix,trees,props){
  props.push([...toSite([35.591,-1.388]),'rack',clinicYaw])
  for(const [u,v] of [[99.946,-26.184],[85.777,-29.339]])props.push([...toSite([u,v]),'table',clinicYaw])
  for(let i=-63;i<=9;i++)for(let j=-568;j<=-506;j++){
    const [u,v]=clinicLocal(i*2,j*2)
    const w=smooth(-9.3,1,u)*smooth(48,35,u)*smooth(-19,-4,v)*smooth(11,4,v)
    // The two painted arrows occupy the low part of the parking
    // apron. Film points across this row are 10–18 cm below the sill,
    // where simply extending the entry's crossfall forms a ridge.
    const row=smooth(28,35,u)*smooth(49,42,u)*smooth(-17,-11,v)*smooth(-1,-7,v)
    if(w<=0&&row<=0)continue
    const k=ix(i,j)
    field[k]+=w*(clinicBase-.028+.007*(u-clinicDoor.u)+Math.min(0,v)*.012-field[k])
    field[k]+=row*(clinicBase-.109+.006*(v+9.126)-.003*(u-38)-field[k])
  }
  for(let i=trees.length-1;i>=0;i--){
    const [u,v]=clinicLocal(...trees[i])
    if((u> -21.89&&u<48.6&&v> -26.29&&v<0)||(u> -21.13&&u< -3.05&&v>=0&&v<41.148)||
       (u>96&&u<107.21&&v> -17.616&&v<37.98)||(u> -.02&&u<37.69&&v>32&&v<41))trees.splice(i,1)
  }
}
