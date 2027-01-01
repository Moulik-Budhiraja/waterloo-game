export const limit=10
export const leaseMs=15*60_000
// A task may list several models. Its own model comes first and is the
// default. A worker that names its models gets the first one the task allows.
export const pick=(t,models)=>!models||models.includes(t.model)?t.model:models.find(m=>t.models?.includes(m))
export const effort=(role,model)=>{
 if(!['astra','opus','fable','neon'].includes(model))throw Error('Unknown model')
 if(['plan','research','review'].includes(role)){
  if(model==='neon'||model==='fable')throw Error('Planner must be Astra or Opus')
  return 'high'
 }
 if(!['measure','test','build','place','extract'].includes(role))throw Error('Unknown role')
 return model==='neon'?'low':'medium'
}
