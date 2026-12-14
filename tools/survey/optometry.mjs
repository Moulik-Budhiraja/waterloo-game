import {structure} from './structure.mjs'

// Align the pillars and return stairs independently. OPT-03 is plotted
// further to the right than OPT-04 even though their scales are very close.
export const optSheets=[
  [1,'OPT-01',6.917679,606.092179,409.721377,1],
  [2,'OPT-02',7.003329,621.019279,407.486126,1],
  [3,'OPT-03',7.788817,559.467221,409.76375,1],
  [4,'OPT-04',7.786458,560.306323,409.77433,1]
]

// Retain the teaching concourses, theatre, study and refreshment areas.
// The clinical wing was reconstructed after these sheets were issued.
// Its external faces are measured separately from the 2026 spring flight.
const publicPlans=[
  [],
  [[-44.76,25.03,17.93,38.1],[-44.76,37.821,-20.33,51.954],[-25.61,49.7,3.02,51.954],
    [-7.11,37.117,3.02,50.14],[-.415,17.664,5.512,26.639],[10.107,17.62,17.91,25.811],
    [-.422,5.331,36.977,19.194],[25.975,10.046,36.864,20.946]],
  [[2.51,31.72,25.85,52.04],[-48.78,25.3,18.107,32.373],[-44.57,30.98,4.48,38.634],[-44.541,37.42,2.593,52],
    [-.318,16.01,35.111,19.168],[-.501,18.117,17.96,25.854],[-.212,-14.85,4.671,16.34],
    [2.662,-15.425,31.73,-12.449],[28.42,-14.88,35.51,17.311]],
  [[-7.2,-15.66,34.318,18.938],[9.851,18.342,17.777,25.8],[26.27,8.39,35.036,17.81]],
  [[-7.201,-8.661,33.959,6.892],[1.111,-15.37,31.749,-6.218],[2.15,6,30.563,19.274],[9.21,17.711,18.511,25.821]]
]
export function optSurvey(page,b,n){
  const clip=(x,z)=>publicPlans[n].some(([a,c,u,v])=>x>a&&x<u&&z>c&&z<v)
  const out=structure(page,b,{clip,sectors:true,gaps:true})
  if(!out.treads.some(([x,z])=>x>13&&x<17&&z>20&&z<22))
    throw Error('Unregistered Optometry stair on level '+n)
  return out
}
