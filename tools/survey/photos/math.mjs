import {fitPose,ray} from '../pose.mjs'
import {mathFacade} from '../../../src/math-skin.ts'

export const photographs=[
  'https://uwaterloo.ca/math/sites/default/files/uploads/images/math_and_computer_building_1_0.jpg',
  'https://photos.wikimapia.org/p/00/02/21/55/02_big.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/0/0e/WaterlooMathBuilding.jpg'
]
// Independent west and southwest exposures. Control pixels are the
// edges of the lift towers, steps in their caps and corners of the roof.
// Only the first exposure is used to measure the window and tie planes.
const corners=[
  [-35.041,28.745,14.599],[-35.041,28.745,20.814],[-36.662,25.027,21.65],
  [-36.662,25.027,25.191],[-31.96,25.027,25.299],[-30.754,27.355,25.299],
  [-19.94,27.355,25.299],[-24.398,23.685,42.327],[24.238,23.685,42.327],
  [-29.505,27.35,-38.41],[-29.505,27.35,-33.477],[-35.03,1.887,14.599],
  [-36.66,2.039,25.191]
]
const images=[
  [964,563,[359,95,425,77,415,117,459,106,503,127,509,98,584,134,764,122,924,239,44,219,68,213,355,448,460,452],[768,260,734,158,734,236,923,271]],
  [640,480,[203,277,225,270,216,291,230,287,260,292,262,278,315,287,367,283,550,316,100,330,110,327,199,440,226,438],[368,351,355,301,356,337,552,368]],
  [640,480,[185,121,210,114,201,137,217,132,248,138,251,124,310,137,373,136,563,191,65,178,78,174,177,302,214,305],[374,212,359,154,359,197,563,243]]
]

export function facadeFits(){
  const {soffit,ribbonEnd,upperRows,tie}=mathFacade
  const profile=[[-24.398,soffit,42.327],[-24.398,upperRows[1][1],ribbonEnd],
    [-24.398,upperRows[0][0],ribbonEnd],[24.238,soffit,42.327]]
  const samples=(pts,pixels)=>pts.map((p,i)=>p.concat(pixels.slice(i*2,i*2+2)))
  return images.map(([width,height,controls,check],i)=>{
    const points=samples(corners,controls)
    // The projecting lecture hall hides the far soffit in the closest
    // view. The bottom of the last upper blind is still in view.
    const test=profile.slice()
    if(!i)test[3]=[22.414,upperRows[1][0],42.327]
    const pose=fitPose({width,height,points,heldOut:samples(test,check)})
    const wall=(u,v,x)=>{
      const d=ray(pose,[u,v])
      return pose.eye.map((c,k)=>c+d[k]*(x-pose.eye[0])/d[0])
    }
    const measured=i?[]:[[379,144],[400,140],[372,288],[404,282],[388,306]].map(p=>wall(...p,tie[0]-.171))
    return {pose,measured}
  })
}
