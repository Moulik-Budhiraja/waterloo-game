import type {Inventory,View} from '../inventory-and-ownership/index.ts'

// City registers its initial property before the world grips start. From then
// on these issuers use journal transactions, including parent load changes.
// Keep the immutable projections current before any grip observer runs.
// Other providers can re-register batches without a commit, so read them live.
export function assignments(s:Inventory,cleanup:(fn:()=>void)=>void):Inventory{
  const current=new Map<string,View>()
  const sources=['city-property','satchels']
  for(const source of sources)for(const u of s.byProvider(source))current.set(u.id,u)
  const stop=s.subscribe({},event=>{
    for(const id of event.ids){
      if(!current.has(id)&&!sources.includes(JSON.parse(id)[0]))continue
      const u=s.get(id)
      if(u)current.set(id,u)
      else current.delete(id)
    }
  })
  cleanup(()=>{stop();current.clear()})
  return {...s,get:id=>current.get(id)??s.get(id)}
}
