// Runs against the exact same service in Node and the frozen browser.
export function checkWindows(service=walk.phenologyQA.service,clock=walk.clockQA.live()){
  const snapshot=service.current(),{year,spring,autumn}=snapshot
  const iso=k=>new Date(k*86400000).toISOString().slice(0,10)
  const midnight=k=>clock.resolve(iso(k),0)[0]
  function at(position){
    const k=Math.floor(position),start=midnight(k)
    return service.at(start+(midnight(k+1)-start)*(position-k))
  }
  function near(actual,expected,label){
    if(!(Math.abs(actual-expected)<1e-6))throw Error(label+' '+actual+' expected '+expected)
  }
  const knot=([m,d],delta)=>Date.UTC(year,m-1,d)/86400000+.5+delta
  let windows=0,probes=0,disabled=0
  const keys=service.keys()
  for(const key of keys){
    const p=service.profile(key),dates=service.plant(key,snapshot).dates
    for(const k of ['B','F','C','P','E'])
      near(dates[k],knot(p[k],k==='B'||k==='F'?spring:autumn),key+' '+k)
    for(const channel of ['flowers','release']){
      const flower=channel==='flowers'
      for(const [i,triple] of p[channel].entries()){
        const delta=triple[1][0]<9?spring:autumn
        const [a,b,c]=triple.map(d=>knot(d,delta))
        const w=dates[channel][i],off=!flower&&p.nonfruiting
        near(w.start,a,key);near(w.peak,b,key);near(w.end,c,key)
        windows++
        if(off)disabled++
        for(const [j,point] of [a,(a+b)/2,b,(b+c)/2,c].entries()){
          const reading=service.plant(key,at(point),{fertility:p.nonfruiting?'nonfruiting':'fertile'})
          near(flower?reading.flower:reading.release,off?0:[0,.5,1,.5,0][j],key+' '+channel)
          near((flower?reading.petals:reading.seeds)[i],off?0:[0,0,0,.5,1][j],key+' counter')
          probes++
        }
      }
    }
  }
  const order={'serviceberry':[4,29],magnolia:[5,5],'ornamental-pear':[5,9],redbud:[5,15],
    crabapple:[5,18],'common-lilac':[5,26],dogwood:[6,6],'tree-lilac':[6,25],linden:[7,4]}
  for(const [key,date] of Object.entries(order))near(service.plant(key).dates.flowers[0].peak,knot(date,spring),key)
  if(snapshot!==service.current())throw Error('Published a historical probe')
  return {keys:keys.length,windows,probes,disabled,year,spring,autumn}
}
