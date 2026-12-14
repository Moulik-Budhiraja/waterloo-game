import {plotBorder} from '../src/west-plot-plan.ts'
import {inRing,smooth} from '../src/geo.ts'
import {vPoint,vLocal} from '../src/west-luther-plan.ts'
import {lanes} from '../src/west-lawn-plan.ts'

// Trace the centre of the pale strip in the 2026 spring flight. The
// southern gate and the crossover are shared, exact vertices, so either
// direction remains a continuous route in the path graph.
const gate=[-43.491,127.936],crossing=[-18.516,128.093],neck=[-9.974,120.648]
const control=[
  gate,[-42.347,132.651],[-39.394,137.73],[-35.54,140.583],[-30.584,141.198],
  [-27.181,139.794],[-23.844,136.636],crossing,[-15.869,124.178],[-13.046,121.591],
  neck,[-6.77,120.878],[-5.004,121.514],[-2.239,123.698],[-.897,126.065],
  [-.574,128.803],[-1.666,131.537],[-3.887,133.608],[-7.026,134.655],[-9.913,134.013],
  [-13.299,132.343],crossing,[-25.136,124.667],[-30.282,122.897],[-35.073,122.646],
  [-38.814,124.113],[-40.664,125.292],gate
]
const approach=[[-1.934,72.214],[-3.997,82.491],[-5.184,89.261],[-5.894,93.725],
  [-7.731,96.891],[-6.647,100.122],[-7.096,104.92],[-9.154,108.431],
  [-10.14,113.272],neck]
const point=p=>vPoint(...p).map(k=>+k.toFixed(3))
function smoothPath(p){
  const line=[]
  for(let i=0;i<p.length-1;i++){
    const a=p[Math.max(i-1,0)],b=p[i],c=p[i+1],d=p[Math.min(i+2,p.length-1)]
    const n=Math.max(2,Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])/1.062))
    for(let j=0;j<n;j++){
      const t=j/n
      line.push(point(b.map((v,k)=>v+t*(c[k]-v)*(t*(3-2*t))+
        .5*t*(1-t)*((c[k]-a[k])*(1-t)-(d[k]-v)*t))))
    }
  }
  return [...line,point(p.at(-1))]
}
export function lawnMap(streets,areas){
  for(const s of streets){
    if(s.type!=='foot')continue
    const [u,v]=vLocal(...s.p[0])
    if(Math.hypot(u+43.43,v-127.66)<.223){
      s.p=smoothPath(control)
      s.w=1.507
    }else if(Math.hypot(u+1.91,v-72.73)<.223){
      s.p=smoothPath(approach)
      s.w=1.486
    }else if(Math.hypot(u+109.34,v-176.78)<.232){
      s.p=s.p.map(p=>{
        const [a,b]=vLocal(...p)
        return Math.hypot(a+43.43,b-127.66)<.267?point(gate):p
      })
    }
  }
  const i=areas.findIndex(q=>q.type==='pitch'&&inRing(...vPoint(-40,104),q.p))
  if(i>=0)areas.splice(i,1)
  for(const q of lanes)areas.push({type:'pitch',sport:q.kind==='bocce'?'bocce':'shuffleboard',
    surface:q.kind==='bocce'?'artificial_turf':'concrete',p:q.p,
    name:'Luther Village · '+(q.kind==='bocce'?'Bocce ':'Shuffleboard ')+q.id})
  areas.push({type:'paved',surface:'compacted',p:plotBorder})
  areas.push({type:'district',name:'Luther Village on the Park',p:[
    [-203,-53],[-158,-65],[-111,-85],[-88,-91],[-14,-97],[28,-94],[69,-82],
    [69,71],[70,147],[48,166],[48,194],[-99,194],[-109,203],[-109,214],
    [-207,214],[-236,24],[-210,21]
  ].map(point)})
}
export function lawnGrade(field,ix,trees){
  // Keep the two pads of each pair level without raising the channel
  // of grass between them. The north court is slightly lower on site.
  for(let i=280;i<299;i++)for(let j=376;j<406;j++){
    let e=9,y=0
    for(const lane of lanes){
      const [u,v]=lane.uv(2*i,2*j)
      const edge=Math.max(Math.abs(u)-lane.w*.5,Math.abs(v)-lane.d*.5)
      if(edge<e){y=lane.y;e=edge}
    }
    if(e>4.21)continue
    const k=ix(i,j)
    field[k]+=(y-.062-field[k])*smooth(4.21,1.734,e)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(x<562||x>595||z<756||z>806)continue
    if(lanes.some(q=>{
      const [u,v]=q.uv(x,z)
      return Math.abs(u)<q.w*.5+.661&&Math.abs(v)<q.d*.5+.588
    }))trees.splice(i,1)
  }
  // Missing crowns on the lawns. Positions are visible in the summer
  // mosaic and the mature trees have returns in the 2018 air survey.
  for(const [u,v,h] of [
    [-49.79,92.08,6.08],[-40.41,82.79,9.07],[-31.77,91.52,4.51],[-20.82,76.61,9.09],
    [-31.46,108.75,7.46],[-23.83,114.55,7.19],[-5.141,112.599,8.67],[1.647,96.12,5.36],
    [7.124,102.49,5.18],[-29.62,76.5,4.63],[-12.438,77.24,6.04],[-26.34,99.66,3.34],
    [-58.71,131.94,7.08],[-93.72,163.04,5.644],[-100.411,144.15,4.717]
  ]){
    const [x,z]=point([u,v])
    if(!trees.some(t=>Math.abs(x-t[0])<2.21&&Math.abs(z-t[1])<2.21))trees.push([x,z,h,0])
  }
}
