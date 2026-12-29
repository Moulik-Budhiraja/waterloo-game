// Grants follow GitHub account IDs across key rotations. Every signed request
// still goes through the current collaborator roster in authorize().
export const management=new Set(['add','depends','inspect','review','audit','recover','retire','models','record'])
export function maintains(state,id){
 return state.maintainers?.includes(id)===true
}

export function access(state,op,id){
 if(!Number.isSafeInteger(id)||id<=0)throw Object.assign(Error('Expected a numeric GitHub account ID'),{status:400})
 const keys=state.roster?.until>Date.now()?state.roster.keys.filter(k=>k.id===id).length:0
 if(op==='grant'){
  if(!keys)throw Object.assign(Error('No current collaborator key for that account'),{status:409})
  if(!maintains(state,id))(state.maintainers??=[]).push(id)
 }
 if(op==='revoke')state.maintainers=(state.maintainers??[]).filter(other=>other!==id)
 return {id,role:keys?(maintains(state,id)?'maintainer':'contributor'):'inactive',keys}
}
