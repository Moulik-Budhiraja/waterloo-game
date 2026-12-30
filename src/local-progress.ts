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
  function current(expected=saved){
    try{
      conflict=expected!==saved||localStorage.getItem(key)!==saved
      return !conflict
    }catch{return false}
  }
  return {loaded,current,get raw(){return saved},get conflict(){return conflict},save(state:T){
    try{
      if(!current())return false
      if(damaged&&saved!==null)localStorage.setItem(key+'.invalid',saved)
      const raw=JSON.stringify(state)
      localStorage.setItem(key,raw)
      saved=raw;damaged=false
      return true
    }catch{return false}
  }}
}

// The phone can cover a HUD notice during a rejected wait.
export const needsHouseholdReload=new WeakSet<object>()
