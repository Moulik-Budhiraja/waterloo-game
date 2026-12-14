// Operator photographs of the south wing and west terrace, normalized
// to 1000 pixels wide. Use the mesh coordinates, including its measured
// floor elevations, rather than a separate set of fitted 3D landmarks.
import {fitPose} from './survey/pose.mjs'
import {heightsPoint,garagePoint,heightsRoof,heightsShape,heightsTerrace,garageEdge} from '../src/west-heights-plan.ts'

function mark([x,z],y,u,v){return [x,y,z,u,v]}
const eave=(i,u,v)=>mark(heightsPoint(...heightsShape[i]),heightsRoof,u,v)
const base=(i,u,v)=>mark(heightsPoint(...heightsShape[i]),heightsTerrace,u,v)
const patio=(i,u,v)=>mark(garagePoint(...garageEdge[i]),heightsTerrace,u,v)
const plant=(x,z,u,v)=>mark(garagePoint(x,z),32.035,u,v)
export const heightsViews=[
  {
    name:'Front',
    source:'https://srseniorsliving.ca/waterloo-heights/',
    width:1000,height:666.5,
    points:[
      eave(14,425,291),eave(0,589,291),eave(9,313,209),eave(5,690,208),
      eave(11,428,242),eave(3,555,242),base(14,432,446),base(0,583,446),
      patio(4,344,471),patio(5,674,469)
    ],
    heldOut:[
      plant(-9.547,2.431,455,188),plant(2.266,2.431,503,194),plant(2.266,-6.841,531,189)
    ]
  },{
    name:'West terrace',
    source:'https://www.srcommunities.ca/properties/waterloo-heights',
    width:1000,height:562.6,
    points:[
      eave(14,815,256),eave(0,823,224),eave(9,161,262),eave(8,175,226),
      eave(11,542,239),base(14,796,450),base(9,191,453),
      plant(-9.547,2.431,450,160),plant(2.266,2.431,539,163)
    ],
    heldOut:[patio(1,182,506),patio(2,204,520),patio(3,550,462)]
  }
]
export function heightsSurvey(){
  return heightsViews.map(view=>({name:view.name,...fitPose(view)}))
}
