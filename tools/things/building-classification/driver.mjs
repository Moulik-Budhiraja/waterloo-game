export function driver(){
  const pending=new Map(),events=[]
  let current
  function settle(id,ok,value){
    const entry=pending.get(id)
    if(!entry)throw Error('Missing held request '+id)
    pending.delete(id)
    events.push([current,ok?'deliver':'reject',id])
    if(ok)entry.resolve(value)
    else entry.reject(value)
  }
  return {
    setCase(name){if(pending.size)throw Error('Pending case');current=name;events.push([name,'start'])},
    hold(id){
      if(pending.has(id))throw Error('Already held')
      const job=Promise.withResolvers()
      pending.set(id,job)
      events.push([current,'hold',id])
      return job.promise
    },
    deliver:(id,data)=>settle(id,true,data),
    reject:(id,error)=>settle(id,false,error),
    drain:()=>Promise.all([...pending.values()].map(job=>job.promise)),
    trace:()=>structuredClone(events),
    reset(){for(const id of pending.keys())settle(id,false,Error('Reset'));events.length=0;current=undefined}
  }
}
