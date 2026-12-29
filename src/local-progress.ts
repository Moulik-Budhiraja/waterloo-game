// The two legacy household stories save independently on pagehide. Keep the
// exact value we loaded so a stale tab cannot undo another tab's progress.
export function localProgress<T>(key:string,read:(value:unknown)=>T|undefined){
  let saved:string|null=null,loaded:T|undefined
  try{
    saved=localStorage.getItem(key)
    if(saved!==null)loaded=read(JSON.parse(saved))
  }catch{ /* An unread slot can only be written once confirmed empty. */ }
  let damaged=loaded===undefined&&saved!==null
  let conflict=false
  return {loaded,get conflict(){return conflict},save(state:T){
    try{
      conflict=localStorage.getItem(key)!==saved
      if(conflict)return false
      if(damaged&&saved!==null)localStorage.setItem(key+'.invalid',saved)
      const raw=JSON.stringify(state)
      localStorage.setItem(key,raw)
      saved=raw;damaged=false
      return true
    }catch{return false}
  }}
}
