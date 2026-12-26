// Loopback only. Every diagnostic read is outside the timed pass.
export async function install(){
  const {renderer,skyQA:q,environmentQA:e,clockQA:k}=walk
  const g=glareQA,h=exposureQA,gl=renderer.getContext()
  await document.fonts.ready
  walk.freeze();walk.controls.clear()
  const info=renderer.info,reset=info.reset.bind(info)
  let calls=0,triangles=0
  info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
  const pixel=new Uint8Array(4)
  function draw(paint=walk.render){
    reset();calls=triangles=0
    const start=performance.now()
    paint()
    gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    const ms=performance.now()-start
    return {ms,calls:calls+info.render.calls,triangles:triangles+info.render.triangles,error:gl.getError(),pixel:[...pixel]}
  }
  async function setCase({pose,when,height,snowDepthM=0,visibilityM=30000}){
    q.dispose();e.release()
    k.pin(Date.parse(when),'Clear')
    e.capture({sky:'Clear',cloud:0,storm:false,precipitation:'none',rateMmH:0,snowDepthM,wetness:0,wind:[0,0],visibilityM})
    e.refresh()
    if(!await walk.go(...pose))throw Error('go failed')
    await walk.streaming.drain()
    walk.update(0,true)
    g.prepare({pose:'near'},17)
    await g.ready()
    const v=e.current(),{x,y,z,blocked}=walk.info()
    if(blocked||Math.abs(y-height)>.02||v.instant!==Date.parse(when)||v.cloud||v.visibilityM!==visibilityM)
      throw Error('Unsettled arrival '+JSON.stringify({x,y,z,blocked,instant:v.instant,cloud:v.cloud}))
    h.prepare({cameras:['player'],ticks:[0],freeze:true},17)
    await h.ready('ready')
    g.trace(true)
    return {x,y,z,blocked,eye:q.camera.position.toArray(),instant:v.instant,revision:v.revision,sky:q.stats().sun}
  }
  async function eye(value){
    g.setEye(value)
    await g.ready()
    draw()
  }
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')
  const canvas=renderer.domElement
  let original,addition
  function readAfterDraw(mode='single',paint=walk.render,resetPair=false){
    if(resetPair)original=addition=undefined
    const render=renderer.render
    let extra
    renderer.render=function(...args){
      const result=render.apply(this,args)
      if(renderer.getRenderTarget()?.texture.name==='Exposure/glare'){
        const full=mode==='detail'
        extra=new Float32Array(full?960*540*4:4)
        gl.readPixels(full?0:480,full?0:270,full?960:1,full?540:1,gl.RGBA,gl.FLOAT,extra)
      }
      return result
    }
    let counts
    try{counts=draw(paint)}finally{renderer.render=render}
    const index=mode==='detail'?4*(270*960+480):0
    const gpu=Array.from(extra?.subarray(index,index+3)??[0,0,0])
    const data={...g.readAfterDraw(),...counts,gpu,state:h.state('player').values}
    if(mode==='detail'){
      const display=h.display()
      extra??=new Float32Array(display.length)
      function compare(a,b,scale){
        let max=0,over=0
        for(let i=0;i<a.length;i+=4){
          const d=scale*Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
          max=Math.max(max,d);if(d>2)over++
        }
        return {max,over}
      }
      if(!original){original=display;addition=extra}
      data.imageDiff=compare(display,original,1)
      data.termDiff=compare(extra,addition,255)
    }
    return data
  }
  async function shot(mode){
    const data=readAfterDraw(mode)
    data.png=canvas.toDataURL().split(',')[1]
    if(mode==='pair'){
      const bloom=h.bloom()
      data.bloom=await hash(bloom)
    }
    return data
  }
  async function detail(tier){
    if(tier==='full')original=addition=undefined
    const selected=g.setDetail(tier)
    q.mode(tier)
    try{
      draw()
      return {selected,...await shot('detail')}
    }finally{q.geometry.restore();q.mode('automatic')}
  }
  function timing(on){
    g.enabled(on);g.trace(false)
    const rows=Array.from({length:13},()=>draw()).slice(3).sort((a,b)=>a.ms-b.ms)
    g.trace(true)
    return {rows,median:rows[4].ms,p90:rows[8].ms,ledger:h.ledger()}
  }
  function observers(){
    const lens=walk.lens,prior=lens.presentation,rows=[]
    try{
      for(let i=0;i<8;i++){
        const id=i?'solar-'+i:'player'
        if(i)lens.presentation={id,seconds:0,primary:false}
        g.setCoverage(i%2?'closed':'open')
        const counts=draw(),data=g.readAfterDraw(id)
        rows.push({...data,...counts,ledger:h.ledger()})
      }
      return rows
    }finally{
      g.forceSource()
      lens.presentation=prior
      for(let i=1;i<8;i++)h.forget('solar-'+i)
    }
  }
  async function weather(visibilityM){
    e.capture({sky:'Clear',cloud:0,storm:false,precipitation:'none',rateMmH:0,snowDepthM:0,wetness:0,wind:[0,0],visibilityM})
    e.refresh()
    walk.update(0,true)
    await g.ready()
    if(q.stats().visibilityM!==visibilityM)throw Error('Visibility pin lost')
    const a={x:164.31,y:0,z:-369.23}
    return 1-g.segment(a,{...a,x:a.x+32}).T[1]
  }
  window.solar={weather,draw,readAfterDraw,shot,detail,timing,setCase,eye,observers,close(){
    info.reset=reset
    h.dispose();g.dispose()
  }}
}
