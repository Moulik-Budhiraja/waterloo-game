// Runs in the isolated game. Use only the installed through and walk
// movements. Private arrow readers have no displayed arrows or drivers.
export function prepare({kind,west,peak,when}){
 const j=west?walk.junctionQA.west:walk.junctionQA,c=j.service
 const side='stop:17:1',bar=walk.traffic.lanes[17],stop=bar.line.stops[1][0]
 const arrow=['advance','protected','lead','front'].includes(kind)
 const group=arrow?1:0,lead=kind==='lead'?5000:0
 const left={group:0,id:'detached',kind:kind==='lead'||kind==='protected'?'protected':'advance'}
 const start=arrow?when-36000:when
 j.pin(start)
 j.setPlan(group,{mode:west?'fixed':kind==='full'?'full':'semi',peak,lead,lefts:arrow?[left]:[]})
 const line='cross:801',road='stop:9:7',query={route:true,clear:true,kind:left.kind,opposing:8,clearance:2}
 const nose=kind==='miss'?12.001:12,station=stop-nose
 const probe={station,point:bar.at(station),heading:bar.headings[bar.find(station)],length:kind==='bike'?1.8:4.736}
 if(!west&&Math.hypot(walk.p.x-probe.point[0],walk.p.z-probe.point[1])<3)throw Error('Detector overlaps player')
 const channel=kind.startsWith('channel')?c.plan.channels[Number(kind.at(-1))]:null
 if(arrow){
  c.call(line,j.place(line,'walk'))
  c.detect(j.place('stop:10:2','oncoming'),'stop:10:2',{nose:0,length:4.736})
  c.detect(j.place(road,'front'),left.id,{nose:.59,length:4.736})
  if(kind==='advance')c.detect(j.place(road,'rear'),left.id,{nose:7,length:4.736})
 }
 if(kind==='failed')j.fail('detector:'+side,true,1)
 const held=kind==='occupied',loss=held||kind==='damage'
 window.sample=ms=>{
  j.advanceTo(ms+when-start)
  if(!west&&!['rest','failed'].includes(kind)){
   if(ms===1000)j.injectDetector(side,'probe',{nose,length:probe.length},kind==='bike')
   if(ms===(kind==='withdraw'?2000:kind==='full'?14000:peak?56000:44000))j.injectDetector(side,'probe',null,kind==='bike')
  }
  if(channel&&(ms===1000||ms===2000))c.channel(channel[1],ms===1000)
  if(arrow&&!ms)for(const id of ['front','rear'])c.detect(j.place(road,id),left.id,null)
  if(loss){
   if(ms===1000)j.fail('cabinet',true,1)
   if(ms===2000)j.fail('power',true,1)
   if(ms===3000){
    j.fail('power',false,2)
    if(held)j.occupancy(road,'obstruction',true)
    j.reload(JSON.parse(JSON.stringify(c.save())))
   }
   if(ms===4000){
    j.fail('cabinet',false,2)
    if(j.fail('cabinet',false,1))throw Error('Accepted stale repair')
   }
   if(held&&ms===7000)j.occupancy(road,'obstruction',false)
  }
  const state=j.inspect(),result={stats:j.stats(),probe,channel,arrow,
   through:c.permit(west?'stop:10:2':side,0,0),walk:west?c.aspect(line,'walk').walk:null,
   turn:channel?c.turn('channel:'+channel[0],{...query,kind:'channel',yield:true}):arrow?c.turn(left.id,query):null,
   automatic:channel?c.turn('channel:'+channel[0],{...query,kind:'channel'}):false}
  return {...frame(),ms,state,result}
 }
}

export function verify2(assert,kind,{ms:t,state,result:r},west,peak){
 const {A,B,fault,arrow}=state.view
 const values={green:0,amber:1,red:2,dark:3,flash:t%1000<500?2:3}
 assert.deepEqual(state.lens.map(q=>q[1]),state.lens.map((_,i)=>values[i<6?A:B]))
 if(!west){
  const onset=kind==='full'?14000:peak?56000:44000
  const skips=['miss','withdraw','rest'].includes(kind)
  assert(Math.abs(r.probe.station-(kind==='miss'?1293.806855:1293.807855))<.000001)
  if(skips){assert.deepEqual([A,B],['green','red']);return}
  if(t===1000&&kind!=='failed')assert.equal(r.stats.queued,1)
  const u=kind==='failed'?t%80000:t
  const end=kind==='failed'?74000:kind==='full'?Infinity:onset+8000
  assert.equal(A,u<onset-6000||u>=end+6000?'green':u<onset-2000?'amber':'red')
  assert.equal(B,u<onset||u>=end+4000?'red':u<end?'green':'amber')
  assert.equal(r.through,B==='green')
 }else if(r.channel){
  assert(!r.automatic);assert.equal(r.turn,t<1000||t>=2000)
 }else if(r.arrow){
  const change=kind==='front'?0:kind==='advance'?9000:11000
  const through=change+(kind==='lead'?5000:0)
  assert.equal(arrow,t>=change?null:t<5000?'green':t<change-(kind==='advance'?1000:2000)?'amber':'red')
  assert.equal(r.through,t>=through);assert.equal(r.turn,arrow==='green')
  assert.equal(r.walk,t<change?'hand':t<change+10000?'walk':'flash')
 }else if(kind==='damage'||kind==='occupied'){
  const resume=kind==='damage'?6000:9000
  assert.equal(fault,t<1000||t>=resume?null:t<2000?'flash':t<3000?'dark':t<4000?'flash':'recovering')
  assert.equal(r.through,!fault)
 }else{
  const end=kind==='peak'?50000:38000,round=kind==='peak'?100000:80000
  assert.equal(A,t<end||t>=round?'green':t<end+4000?'amber':'red')
  assert.equal(B,t<end+6000||t>=round-2000?'red':t<round-6000?'green':'amber')
 }
}
