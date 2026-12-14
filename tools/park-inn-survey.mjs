import {fitPose} from './survey/pose.mjs'
import {counterFront,counterPitch,counterY,eaveY,inn,innFrame,innHeight,innMaples,innTables,innWalls,innY,
  patio,patioUV,paverY,roofD,roofW} from '../src/park-inn-plan.ts'

// Jeff McNeill, Seferian Design Group, 2023. Full image scaled to
// 996 by 664. The 24 mm lens and 36 mm frame give f ≈ 664 px before
// perspective correction. Solve focal length with pose to allow crop.
export const innPhoto='https://d2q6z78khxmx42.cloudfront.net/2024/03/Oq4bKqoq-Image16-1920x1280.jpg'
export function innReference(){
  const point=([x,z],y,u,v)=>[x,y,z,u,v]
  const kiosk=(x,y,z,u,v)=>point(innFrame(x,z),innY+y,u,v)
  const table=(i,u,v)=>{
    const p=inn(...innTables[i])
    return point(p,paverY(...patioUV(...p))+.792,u,v)
  }
  const tree=(i,u,v)=>{
    const [x,z]=innMaples[i]
    return point(patio(x,z),innHeight(z>x?x:.565,z>x?.565:z,0)+.073,u,v)
  }
  const points=[
    point(innWalls[0],innY,500,375),
    kiosk(-roofW*.5,eaveY,roofD*.5,435,296),kiosk(roofW*.5,eaveY,-roofD*.5,935,298),
    kiosk(-counterPitch*.5,counterY,counterFront+.11,579,354),
    kiosk(counterPitch*.5,counterY,counterFront+.11,670,361),
    kiosk(-counterPitch-1.25,counterY,counterFront+.173,514,350),
    kiosk(counterPitch+1.25,counterY,counterFront+.173,769,368),
    table(0,245,366),table(1,378,373),table(4,485,446),
    tree(4,225,479),tree(5,799,506)
  ]
  const heldOut=[
    point(innWalls[1],innY+eaveY-.16,801,307),
    kiosk(0,3.746,2.337,645,254),table(2,319,390),table(3,503,399),tree(3,165,424)
  ]
  return {width:996,height:664,points,heldOut}
}
export const innPose=()=>fitPose(innReference())
if(import.meta.main)console.log(JSON.stringify(innPose()))
