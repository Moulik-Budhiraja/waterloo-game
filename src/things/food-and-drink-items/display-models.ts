// The shelf only instances a full serving. Opening another shop does not
// need another download, decoded mesh, label or set of material bindings.
// Held servings have independent poses and never use this pool.
export function displayModels<T extends {release():void}>(load:(key:string,signal:AbortSignal)=>Promise<T>){
 type Entry={refs:number,controller:AbortController,ready:Promise<T>,model?:T}
 const shared=new Map<string,Entry>()
 function acquire(key:string){
  let entry=shared.get(key)
  if(!entry){
   const controller=new AbortController()
   const item:Entry={refs:0,controller,ready:load(key,controller.signal).then(model=>{
    if(item.refs)item.model=model
    else model.release()
    return model
   },error=>{
    if(shared.get(key)===item)shared.delete(key)
    throw error
   })}
   shared.set(key,item)
   entry=item
  }
  entry.refs++
  return entry
 }
 return async(keys:Set<string>,signal:AbortSignal)=>{
  signal.throwIfAborted()
  const held=new Map<string,Entry>()
  function release(){
   signal.removeEventListener('abort',release)
   for(const [key,entry] of held){
    if(--entry.refs)continue
    if(shared.get(key)===entry)shared.delete(key)
    if(entry.model)entry.model.release()
    else entry.controller.abort()
   }
   held.clear()
  }
  try{
   signal.addEventListener('abort',release,{once:true})
   const jobs=[]
   for(const key of keys){
    const entry=acquire(key)
    held.set(key,entry)
    jobs.push(entry.ready)
   }
   await Promise.all(jobs)
   signal.throwIfAborted()
   signal.removeEventListener('abort',release)
   const models=new Map<string,T>()
   for(const [key,entry] of held)models.set(key,entry.model!)
   return {models,release}
  }catch(error){release();throw error}
 }
}
