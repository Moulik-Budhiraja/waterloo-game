import {clinicMap,clinicGrade} from './eye-clinic.mjs'
import {smooth} from "../src/geo.ts"
import {optPlate,optPoint,optLocal,optFront,optCafe,optX,optGrade,optSection} from '../src/optometry-plan.ts'

const round=a=>Math.round(a*100)/100
const toSite=([x,z])=>optPoint(x,z).map(round)
const at=(p,x,z)=>Math.hypot(p[0]-x,p[1]-z)<.095
const arc=(u,v,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=Math.PI*(a+(b-a)*i/n)
  return [u+Math.cos(t)*r,v+Math.sin(t)*r]
})

// The patient forecourt changed entirely during the WEI work. The 2026
// spring flight shows the new turning loop and the long south concrete
// approach already in place. The old service road crosses the new wing.
export function optometryMap(blocks,streets,areas,plan){
  clinicMap(blocks,streets,areas,plan)
  const b=blocks.find(q=>q.ref==='OPT')
  if(!b)return
  Object.assign(b,{base:optGrade,h:optSection.at(-1),levels:4,
    p:optPlate(1).map(toSite),survey:optPlate(2).map(toSite),
    entries:[optCafe,optFront,optX].map(toSite)})
  for(let j=areas.length-1;j>=0;j--){
    if([421396863,421396864].includes(areas[j].lot))areas.splice(j,1)
  }
  for(let j=streets.length-1;j>=0;j--){
    const s=streets[j],p=s.p.map(q=>optLocal(...q))
    if(s.type==='service'&&p.some(q=>at(q,44.58,-12.49))||
       s.type==='foot'&&p.some(q=>at(q,35.77,30.06)))streets.splice(j,1)
  }
  const path=(w,p,type='foot',surface='concrete')=>streets.push({type,w,surface,p:p.map(toSite)})
  const apron=(p,surface='concrete')=>areas.push({type:'paved',surveyed:true,surface,p:p.map(toSite)})
  path(2.027,[optX,[-46.68,31.633],[-47.223,32.188],[-50.357,32.201]])
  path(2.458,[optCafe,[29.347,29.087],[32.693,30.863],[35.361,33.579]])
  path(2.435,[optFront,[32.476,30.718]])
  // The east access road meets the two ends of the drive at different
  // angles. Keep the sidewalk along the outer edge of the lane.
  path(6.312,[[90.331,32.124],...arc(51.297,44.509,12.385,-.5,-1.5,23),[95.903,56.894]],'service','asphalt')
  path(3.134,[[35.361,33.579],[36.694,34.842],...arc(51.297,44.509,16.892,-.817,-1.5,15),
    [79.521,61.401],[86.436,61.401],[89.147,62.516],[91.593,64.758],[92.405,67.557],[92.257,69.495],[91.224,72.237],[99.11,72.88]])
  apron([[17.951,25.617],[26.993,25.652],[26.993,20.631],[42.644,20.631],[42.644,17.424],
    [56.584,17.424],[56.584,14.928],[73.241,14.928],[73.241,-10.337],[79.535,-10.337],
    [86.107,20.951],[88.053,29.139],[50.214,29.106],[44.561,30.371],[40.936,32.984],
    [37.65,36.519],[32.676,32.128],[25.55,32.793],[17.951,32.194]])
  // Correct the two paved recesses and the through path to the curb
  // cuts. These were still unstriped on the spring orthophoto. The red
  // construction gates and equipment are temporary.
  const garden=[...arc(51.297,44.509,9.083,-1.5,-.5,21),[51.297,41.346],[77.322,41.346],[77.322,47.493],[51.297,47.493]]
  const nose=arc(79.374,44.509,8.997,-.5,.5,17)
  const bed=arc(79.374,44.509,8.744,-.323,.323,11)
  const island=[[77.322,35.512],...nose,[77.322,53.506]]
  for(const p of [garden,bed])areas.push({type:'garden',p:p.map(toSite)})
  apron([[51.297,35.369],[77.328,35.369],[77.328,41.346],[51.297,41.346]],'asphalt')
  apron([[51.297,47.493],[77.328,47.493],[77.328,53.617],[51.297,53.617]],'asphalt')
  apron(island)
  // The longitudinal approach and the path over the island connect the
  // boulevard to the new main door. Continue through the ramps without
  // making a white ribbon across the asphalt.
  path(2.368,[[32.476,27.278],[79.521,27.278]])
  for(const [a,b,cross] of [[27.278,35.623,true],[35.623,53.293,false],[53.293,61.401,true]])
    streets.push({type:'foot',surface:'concrete',cross,w:2.384,p:[a,b].map(v=>toSite([79.521,v]))})
  if(!plan)return
  // Carry the bevel continuously round the noses. The taper on an open
  // curb ends at the yellow raised-dot plate, leaving a level threshold.
  for(const p of [
    [[87.311,28.961],[81.044,28.961]],[[78.029,28.961],...arc(51.297,44.509,15.548,-.5,-.756,9)],
    [...arc(51.297,44.509,15.548,-.866,-1.5,21),[78.029,60.057]],[[81.044,60.057],[89.14,60.057]],
    [[78.029,53.505],[77.322,53.505],[77.322,47.493],[51.297,47.493],
       ...arc(51.297,44.509,9.083,-1.5,-.5,26),[51.297,41.346],[77.322,41.346],[77.322,35.512],[78.029,35.512]],
    arc(79.374,44.509,8.997,-.438,.438,23),[...bed,bed[0]]
  ])plan.curbs.push(p.map(toSite))
  // A flared asphalt throat connects both arms to the north lane.
  const throat=[[76.357,29.009],[88.372,29.009],[94.273,55.424],[95.184,59.902],[76.362,59.902]]
  for(const [p,surface] of [[throat,'parking'],[garden,'garden'],[island,'concrete'],[bed,'garden']])
    plan.patches.push({p:p.map(toSite),surface})
  plan.posts.push([...toSite([85.778,45.33]),.674,'hydrant','Red'])

}

// The interpolation beneath the old concrete canopy reaches the upper
// roof. Tie the new arcade to the two measured door sills and retain
// the fall from the turning head to Columbia.
export function optometryGrade(field,ix,trees,props){
  clinicGrade(field,ix,trees,props)
  for(let i=-157;i<=-118;i++)for(let j=-337;j<=-294;j++){
    const [u,v]=optLocal(i*2,j*2)
    const w=smooth(10,15,u)*smooth(46,34,u)*smooth(10,17,v)*smooth(42,34,v)
    if(w<=0)continue
    const k=ix(i,j)
    field[k]+=w*(optGrade-.036-.01*Math.max(0,u-34)-field[k])
  }
  // The two long grassy berms and their 10–13% side slopes in the
  // older DTM are gone. Fit an apron and two gentle draining wings tied
  // to the old service road and the boulevard sidewalk.
  for(let i=-133;i<=-85;i++)for(let j=-340;j<=-289;j++){
    const [u,v]=optLocal(i*2,j*2)
    const w=smooth(35,49,u)*smooth(97,82,u)*smooth(15,25,v)*smooth(67,51,v)
    if(w<=0)continue
    const k=ix(i,j),target=8.084+.0023*(u-52)-Math.max(0,v-26)*.009
    field[k]+=w*(target-field[k])
    const cross=smooth(64,73,u)*smooth(92,84,u)*smooth(43,47,v)*smooth(69,65,v)
    const shoulder=7.928+.001*(u-79.521)-.045*Math.max(0,v-50)
    field[k]+=cross*(shoulder-field[k])
  }
  // The camera and the spring flight both show the new planter clear,
  // with old canopy inventory points still over the loading aisle.
  for(let i=trees.length-1;i>=0;i--){
    const [u,v]=optLocal(...trees[i])
    if(u>41.27&&u<89.01&&v>32.83&&v<55.139||u>75.152&&u<80.9&&v> -8.7&&v<22.801)
      trees.splice(i,1)
  }
  for(let j=props.length-1;j>=0;j--){
    const p=props[j]
    if(p[2]!=='lamp')continue
    const q=optLocal(...p)
    if(at(q,54.03,56.01)||at(q,84.37,26.48))props.splice(j,1)
    if(at(q,33.74,40.56))p.splice(0,2,...toSite([31.387,40.766]))
  }
}
