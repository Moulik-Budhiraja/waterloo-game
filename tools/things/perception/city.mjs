export function cityCheck(){
 const {city,plan,response,perception:q,residents:api,p}=walk
 const results={}
 function check(ok,msg){if(!ok)throw Error(msg+' '+JSON.stringify(results))}
 const body=(w,id)=>({id,x:w.x,y:plan.floor(w.x,w.z),z:w.z,a:w.heading,action:'walk',rank:0,actor:{person:{group:{visible:true}}}})
 const target=body(response.cases[0].owner,1116),a=body(response.witnesses[0],499)
 const angle=Math.atan2(p.x-a.x,p.z-a.z)
 for(const variant of ['face','hidden','turned','sound','rejected','aid','wall','adapters']){
  q.reset()
  q.scene({light:1,layers:variant==='wall'?[{kind:'wall',axis:'x',at:46,id:'partition'}]:[]})
  let bytes
  const store={getItem:()=>bytes,setItem:(_,v)=>bytes=v}
  function mount(saved){
   const m=api.isolated(780,undefined,saved)
   for(const [n,k] of [[1116,'owner10'],[499,'A'],[999,'playerFixture']])m.alias(n,m.role('response',k))
   const state=new city.state.constructor(store)
   q.cityLink(m,state);q.memory(m)
   return {m,state}
  }
  let {m,state}=mount()
  const w={...a,a:a.a+(variant==='turned'?Math.PI:0)}
  const encounters=new walk.crowd.encounters.constructor()
  const c=Object.assign(Object.create(city),{state,notify(){},p:{x:p.x,y:p.y,z:p.z,elapsed:0,heading:angle+(variant==='face'?0:Math.PI)},
   crowd:Object.assign(Object.create(walk.crowd),{selected:[w],encounters,walks:{grid:{at:()=>[]}}})})
  c.perception=q.receipt(c,m)
  const id=m.resolve('city',499)
  if(variant==='aid'||variant==='wall'){
   q.collisionAid(c,target,{mode:'down',fatal:false})
   results[variant]=!!state.data.people[499]?.met
   check(results[variant]===(variant==='aid'),'aid decision')
   continue
  }
  if(variant==='adapters'){
   results.actions=[]
   for(const k of ['bag','purchase','projectile','driver','entry','crash']){
    const before=m.serial('perception')
    c.perception.prepare(k,target)
    check(m.serial('perception')===before,'unconfirmed '+k)
    const commit=c.perception.prepare(k,target)
    commit();commit()
    results.actions.push([k,m.serial('perception')-before])
    check(m.serial('perception')===before+1,k)
   }
   continue
  }
  if(variant==='sound')q.scene({light:0})
  if(variant==='rejected')encounters.active.set(target.id,{mode:'down'})
  else{
   const strike=encounters.strike.bind(encounters)
   encounters.strike=(...args)=>Object.assign(strike(...args),{mode:'down',fatal:false})
  }
  c.hit(target)
  if(variant==='rejected'){
   check(!state.data.incidents?.length&&!m.serial('perception')&&!state.data.people[1116],'rejected strike')
   results.rejected=true;continue
  }
  const totals=()=>[state.data.reports,state.data.owed,state.remember(1116).hits,state.remember(1116).trust,m.edge(id,'player').trust,
   m.recall(id,{kind:'incident'}).length,state.data.incidents.length]
  results[variant]=totals()
  check(String(totals())===(variant==='face'?'1,25,1,-2,-1,1,1':'0,0,1,-2,0,0,1'),variant)
  if(variant==='face'){
   state.residents.flush()
   for(let i=0;i<2;i++){
    ;({m,state}=mount(m.save()))
    check(String(totals())===String(results.face),'restore '+i)
   }
  }else check(!m.edge(id,'player').met,'unknown suspect')
 }
 return results
}
