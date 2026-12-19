export function scale(api,measure=false){
  function check(ok,msg){if(!ok)throw Error(msg)}
  const groups=[['Waterloo',121436],['Kitchener',256885],['term',62179]]
  const s=api.isolated(1023),ids=[]
  for(const [city,count] of groups){
    check(s.range(city,count),'initial registration')
    for(let i=0;i<count;i++){
      const id=JSON.stringify([city,i])
      check(s.get(id)?.id===id&&s.resolve(city,i)===id,'key '+id)
      ids.push(id)
    }
    check(!s.range(city,count),'duplicate source')
  }
  check(s.size()===440500,'population')
  if(measure)return benchmark(s,ids)
  const [first,id,other]=ids,last=ids.at(-1)
  s.unit('Kitchener/1',-45,1,'Kitchener')
  const send=(serial,id,revision,...ops)=>s.commit('housing-registry',serial,{[id]:revision},ops.map(x=>({...x,id}))).status
  const move={kind:'move',household:'Kitchener/1'}
  const release=s.bind(id,'tenant',{})
  check(send(1,id,0,{kind:'observation',event:'arrival',actor:'player',subject:id,place:'Waterloo',outcome:'met',source:id,channel:'direct',objects:[]},move)==='committed','move')
  check(send(2,other,0,move)==='invalid','capacity')
  check(send(2,id,1,{kind:'death'})==='committed'&&!s.current(id).present,'death')
  release()
  const saved=s.save()
  s.advanceTo(3903)
  check(s.size()===440500&&s.save().sequence===2&&s.needs(last).social===2880,'population skip')
  const restored=api.isolated(1023,undefined,saved)
  let rejected=false
  try{restored.bind(id,'again',{})}catch{rejected=true}
  check(rejected&&!restored.current(id).present&&restored.recall(id)[0].place==='Waterloo'&&restored.members('Kitchener/1')[0]===id,'restore')
  const before=restored.size()
  restored.advanceTo(3903)
  check(restored.size()===before&&restored.save().sequence===2,'eager updates')
  for(const living of [first,last]){
    const n=restored.needs(living)
    check(n&&[n.hunger,n.thirst,n.bladder,n.fatigue,n.hygiene,n.social].join()==='360,180,240,960,1440,2880','limits')
  }
  return ids.length
}
export function benchmark(s,ids){
  const times=[]
  for(let j=0;j<6;j++){
    let matches=0
    const start=performance.now()
    for(let i=0;i<100000;i++){
      const id=ids[i%ids.length]
      if(s.get(id)?.id===id)matches++
    }
    const elapsed=performance.now()-start
    if(matches!==100000)throw Error('lookup mismatch')
    if(j)times.push(elapsed)
  }
  const median=times.sort((a,b)=>a-b)[2]
  if(median>50)throw Error('slow lookup '+times)
  return {median,times}
}
