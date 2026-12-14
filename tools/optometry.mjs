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
export function optometryMap(blocks,streets,areas){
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
  path(6.156,[[90.331,31.964],...arc(51.134,44.534,12.57,-.5,-1.5,21),[95.903,57.104]],'service','asphalt')
  path(3.134,[[35.361,33.579],[36.694,34.842],...arc(51.134,44.534,17.267,-.817,-1.5,15),
    [86.436,61.801],[89.147,62.516],[91.593,64.758],[92.405,67.557],[92.257,69.495],[91.224,72.237],[99.11,72.88]])
  apron([[17.951,25.617],[26.993,25.652],[26.993,20.631],[42.644,20.631],[42.644,17.424],
    [56.584,17.424],[56.584,14.928],[73.241,14.928],[73.241,-10.337],[79.535,-10.337],
    [86.107,20.951],[88.053,29.139],[50.214,29.106],[44.561,30.371],[40.936,32.984],
    [37.65,36.519],[32.676,32.128],[25.55,32.793],[17.951,32.194]])
  apron([[51.134,34.979],[79.896,34.979],[79.896,41.642],[51.134,41.642]],'asphalt')
  apron([[51.134,47.475],[79.896,47.475],[79.896,54.081],[51.134,54.081]],'asphalt')
  apron([[76.821,34.983],...arc(79.69,44.534,9.518,-.5,.5,16),[76.821,54.052]])
  for(const p of [
    [...arc(51.134,44.534,9.147,-.5,-1.5,18),[51.134,47.365],[76.303,47.365],[76.303,41.684],[51.134,41.684]],
    arc(79.69,44.534,8.183,-.5,.5,16)
  ])areas.push({type:'garden',p:p.map(toSite)})
}

// The interpolation beneath the old concrete canopy reaches the upper
// roof. Tie the new arcade to the two measured door sills and retain
// the fall from the turning head to Columbia.
export function optometryGrade(field,ix,trees,props){
  for(let i=-157;i<=-118;i++)for(let j=-337;j<=-294;j++){
    const [u,v]=optLocal(i*2,j*2)
    const w=smooth(10,15,u)*smooth(46,34,u)*smooth(10,17,v)*smooth(42,34,v)
    if(w<=0)continue
    const k=ix(i,j)
    field[k]+=w*(optGrade-.036-.01*Math.max(0,u-34)-field[k])
  }
  // The camera and the spring flight both show the new planter clear,
  // with old canopy inventory points still over the loading aisle.
  for(let i=trees.length-1;i>=0;i--){
    const [u,v]=optLocal(...trees[i])
    if(u>41.27&&u<89.01&&v>32.83&&v<55.139||u>75.152&&u<80.9&&v> -8.7&&v<22.801)
      trees.splice(i,1)
  }
  for(const p of props)if(p[2]==='lamp'){
    const q=optLocal(...p)
    if(at(q,54.03,56.01))p.splice(0,2,...toSite([54.2,46.104]))
    if(at(q,33.74,40.56))p.splice(0,2,...toSite([31.387,40.766]))
  }
}
