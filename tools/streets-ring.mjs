// Measured at the two longitudinal boundaries of the hatched bands.
// Offsets are metres from the survey guide, increasing towards the campus.
// Ring Road also has bus-only paint at lay-bys without an active GRT stop.
const bands=[
  // First and last station, hatch spacing, skew, width, lettering centres.
  [21.2,43.8,2.26,2.21,2.53,30.35,33.94],
  [124.3,188.5,1.61,1.82,2.62,154.77,160.56],
  [476.6,503.8,1.267,1.24,2.52],
  [548.3,587.1,1.386,1.833,2.51,560.04,566.48],
  [740.6,777.6,1.461,1.524,2.65,756.5,762.7],
  [954.6,1010.4,2.75,1.23,1.418],
  [1294.9,1310.1,2.86,2.23,2.619],
  [1518.6,1579.2,2.19,-2.62,2.71,1544.4,1550.3],
  [2035.8,2101,1.413,.07,2.821,2066.3,2071.3],
  [2553.4,2570,1.076,1.217,2.67]
]
const angle=a=>+a.toFixed(4)
function lettering(c,plan,s,v,kind){
  plan.symbols.push([...c.pos(s,v),angle(c.forward(s,1)),kind])
}
export function ringBays(c,plan,paint){
  const {pos,edge,forward}=c
  for(const [start,end,spacing,skew,width,bus,only] of bands){
    const inner=s=>start===954.6?edge(s,1)-1.85:start===1294.9?edge(s,1)-1.13:edge(s,1)+.115
    const trace=(d=0)=>{
      const n=Math.ceil((end-start)/2)
      return Array.from({length:n+1},(_,j)=>{
        const s=start+(end-start)*j/n
        return pos(s,inner(s)+d)
      })
    }
    paint(plan,trace(),.104,'yellow')
    for(let u=start;u<=end;u+=spacing){
      const t=u+skew
      if(t<start||t>end)continue
      if(bus&&[bus,only].some(s=>Math.min(t,u)-1.43<s&&s<Math.max(t,u)+1.43))continue
      paint(plan,[pos(u,inner(u)),pos(t,inner(t)+width)],.108,'yellow')
    }
    if(bus){
      lettering(c,plan,bus,inner(bus)+width*.5,'bus')
      lettering(c,plan,only,inner(only)+width*.5,'only')
    }
  }
  // The south end of the Davis Centre loading area has two accessible
  // parallel spaces separated by a hatched transfer aisle.
  for(const s of [1977.9,1985,1992,1999,2006,2013,2022,2023.8,2031.3]){
    paint(plan,[pos(s,4.22),pos(s,6.964)],.113,'yellow')
    paint(plan,[pos(s-.62,4.22),pos(s+.62,4.22)],.101,'yellow')
  }
  for(let s=2022.36;s<2023.9;s+=.61)
    paint(plan,[pos(2022,4.42+(s-2022)*.991),pos(s,4.42)],.105,'yellow')
  for(const s of [2018.7,2027.4])lettering(c,plan,s,5.516,'access')

  // GRT route 30 stops in clockwise order. Two former GO canopies survive
  // at Davis Centre, only the southern one serves route 30.
  for(const [s,v,id] of [[2082.7,7.855,1123],[40.79,6.29,2515],[565,6.534,2516],[888.41,7.811,2530],
    [1309,7.317,2518],[1538.3,7.711,2519],[2042.1,7.932,'FedBus']])
    plan.posts.push([...pos(s,v),angle(forward(s,1)),'bus',String(id)])
  for(const [s,v,label] of [[36.59,10.025,'south'],[1304.1,11.12,'club'],
    [1995.83,10.623,'davis'],[2078.6,11.89,'davis']]){
    const w=label==='davis'?4.054:2.48
    const u=label==='club'?6.911:label==='south'?5.976:7.153
    plan.posts.push([...pos(s,v),angle(forward(s,1)),'shelter',label])
    plan.patches.push({surface:'concrete',p:[pos(s-w,u),pos(s+w,u),pos(s+w,v+1.14),pos(s-w,v+1.14)]})
  }
}
