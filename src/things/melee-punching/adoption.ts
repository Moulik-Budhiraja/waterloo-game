import type {Vector3} from 'three'

export type ContactCue='body'|'head'|'metal'|'solid'|'wood'|'plastic'|'glass'|'guard'
type Side='L'|'R'
type Hooks={
  protected?:(side:Side)=>boolean
  cue?:(cue:ContactCue,point:Readonly<Vector3>,gain:number,side:Side)=>boolean
  release?:(actor:string,receipt:string)=>void
}

// Late equipment, foley and seat owners can leave independently. Only one
// consumer may adopt a voice. No hook owns or can replay a damage transaction.
export function adoption(){
  const owners=new Map<string,Hooks>()
  function register(id:string,hooks:Hooks){
    if(!id||owners.has(id))throw Error('Duplicate melee owner')
    const slot={...hooks}
    owners.set(id,slot)
    return ()=>{if(owners.get(id)===slot)owners.delete(id)}
  }
  function visit(fn:(hooks:Hooks)=>boolean|void){
    for(const id of [...owners.keys()].sort()){
      const hooks=owners.get(id)
      if(hooks)try{if(fn(hooks))return true}catch{/* Keep local fallback on owner loss. */}
    }
    return false
  }
  return {register,dispose:()=>owners.clear(),
    bare:(right:boolean)=>!visit(o=>o.protected?.(right?'R':'L')),
    play:(cue:ContactCue,p:Vector3,gain:number,right:boolean)=>visit(o=>o.cue?.(cue,p.clone(),gain,right?'R':'L')),
    release:(id:string,receipt:string)=>visit(o=>{o.release?.(id,receipt)})}
}
