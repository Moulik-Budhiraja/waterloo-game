export const limit=10
export const effort=(role,model)=>{
 if(!['astra','opus','fable','neon'].includes(model))throw Error('Unknown model')
 if(['plan','research','review'].includes(role)){
  if(model==='neon'||model==='fable')throw Error('Planner must be Astra or Opus')
  return 'high'
 }
 if(!['measure','test','build','place','extract'].includes(role))throw Error('Unknown role')
 return model==='neon'?'low':'medium'
}
