import {COURT,LINDEN,lindenPoint,court,courtEntrance} from '../src/city-linden-plan.ts'
import {segments,lerp,winding} from '../src/geo.ts'

const at=points=>points.map(p=>lindenPoint(...p))
const rect=(a,b,c,d)=>at([[a,d],[c,d],[c,b],[a,b]])
const cap=9.073

// City building 29883 has a projecting entrance to its western stair.
// The laser returns put the glass roof at y=17.29, its parapet at
// y=18.55 and the first tower wall 9.97 m south of the survey origin.
// Preserve the diagonal entry below the triangular street canopy.
export function lindenTower(blocks,areas){
  const b=blocks.find(q=>q.id===LINDEN)
  if(!b?.city)return
  b.p=at([[-11.446,56.12],[9.164,56.12],[9.164,23.71],[9.164,-2.77],
    [4.664,-7.27],[-4.51,-7.27],[-4.51,-10.13],[-11.446,-10.13],[-11.446,23.71]])
  b.base=8.22
  b.h=48.52
  b.levels=16
  const c=b.city
  c.front=lindenPoint(-1.288,56.12)
  c.podium=[2,cap]
  c.parts=[
    {p:rect(-11.437,9.971,9.136,56.091),from:cap,h:48.52,levels:14},
    {p:rect(-11.433,-10.119,-4.528,.23),from:cap,h:15.152,levels:1,style:'office'},
    {p:rect(-4.516,-7.238,-.62,5.14),from:cap,h:12.979,levels:1,style:'plant'}
  ]
  const pave=points=>areas.push({type:'paved',p:at(points),surface:'paving_stones'})
  pave([[-13.185,-5.829],[-3.883,-4.029],[8.981,1.338],[15.661,1.338],
    [15.503,-10.436],[13.459,-13.108],[-12.944,-17.322]])
  pave([[8.911,10.077],[16.684,10.077],[16.684,-.971],[8.911,-.971]])
  for(const [a,b] of [[2.365,4.939],[5.626,8.238]]){
    areas.push({type:'garden',p:rect(10.545,a,13.889,b)})
  }
}
export function lindenCourt(blocks,shops,tenant){
  const tower=blocks.find(b=>b.id===LINDEN)
  if(!tower?.city)return
  const {p,city:c,base}=tower
  const ring=indices=>indices.map(i=>p[i])
  const shell=ring([6,7,8,2,3,4,5])
  const floor=8.438
  const food=tenant(blocks,COURT,shell,floor,+(base+cap-floor).toFixed(3))
  const i=courtEntrance
  food.entries[1]=shell[i].map((x,k)=>lerp(x,shell[i+1][k],court.doors[1][0]))
  food.levels=food.publicLevels=2
  food.roof='flat'
  shops.push({id:food.id,p:food.p,name:food.name})
  c.retail=[food.id]
  const core=ring([0,1,2,8]),rows=[]
  if(Math.abs(winding(core)+winding(food.p)-winding(p))>.001)throw Error('Bad Linden party wall')
  for(let i=2;i<8;i++){
    const [[a,b,w,yaw]]=[...segments([p[i],p[i+1]])]
    rows.push({from:i,to:i+1,w,yaw,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,inset:0,gaps:[]})
  }
  c.stores={h:cap,rings:[core],rows}
}
