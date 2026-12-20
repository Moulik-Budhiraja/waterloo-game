// Execute synchronously in a fully settled page. Count actual calls rather
// than trusting cumulative navigation or rolling frame time counters.
export function measure(second){
  const qa=walk.phenologyQA,s=qa.service
  const snapshot=s.current(),condition={fertility:'fertile'}
  const counts=()=>{
    const {calls,triangles,textures}=walk.info()
    return [calls,triangles,textures,walk.scene.children.length]
  }
  const effects={storage:0,network:0,draw:0,scene:0}
  const restore=[]
  function watch(target,key,category){
    const old=target[key],own=Object.hasOwn(target,key)
    if(typeof old!=='function')return
    target[key]=function(...args){effects[category]++;return old.apply(this,args)}
    restore.push(()=>{if(own)target[key]=old;else delete target[key]})
  }
  walk.render()
  walk.render()
  const before=counts(),anchors=qa.anchorReads()
  let sum=0,tick=0
  const ms=[]
  try{
    for(const key of ['getItem','setItem','removeItem','clear','key'])watch(Storage.prototype,key,'storage')
    watch(indexedDB,'open','storage')
    watch(window,'fetch','network')
    watch(XMLHttpRequest.prototype,'send','network')
    watch(navigator,'sendBeacon','network')
    watch(walk.renderer,'render','draw')
    watch(walk.scene,'add','scene')
    watch(walk.scene,'remove','scene')
    if(second<2){
      const t0=performance.now()
      for(let i=0;i<1e6&&!tick;i++)tick=performance.now()-t0
      for(let i=0;i<11;i++){
        const start=performance.now()
        for(let j=0;j<2000000;j++)sum+=s.current().dayKey
        const duration=performance.now()-start
        if(i>=2)ms.push(duration)
      }
      ms.sort((a,b)=>a-b)
      if(!tick||sum!==456302000000||ms[4]>40)throw Error(JSON.stringify({sum,tick,ms}))
    }
    const a=s.plant('sugar-maple',snapshot,condition)
    if(a!==s.plant('sugar-maple',snapshot,condition)||s.current()!==snapshot||qa.anchorReads()!==anchors)
      throw Error('Uncached plant or repeated anchor reads')
  }finally{for(const off of restore.reverse())off()}
  const queried=counts()
  walk.render()
  const after=counts()
  if(Object.values(effects).some(Boolean)||before.some((n,i)=>n!==queried[i]||n!==after[i]))
    throw Error(JSON.stringify({before,queried,after,effects}))
  let realAnchors=0
  if(second===2){
    qa.clearOverrides()
    const actual=s.current(),first=s.plant('sugar-maple',actual,condition)
    realAnchors=qa.anchorReads()-anchors
    if(actual.march.source!=='temperature-and-comfort'||realAnchors!==28||
       first!==s.plant('sugar-maple',actual,condition)||qa.anchorReads()!==anchors+realAnchors)
      throw Error('Installed anchor cache missed')
    qa.setDepartures(0,0)
  }
  return {sum,tick,ms,median:ms[4],before,queried,after,effects,anchors,realAnchors}
}
