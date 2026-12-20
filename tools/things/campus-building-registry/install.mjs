// Changes are prepared on the same volume. Keep all original paths in
// the private stage until the last rename (the verified header) succeeds.
import {existsSync,renameSync,mkdirSync,rmSync} from 'node:fs'
import {dirname,join} from 'node:path'
export function install(work,changes){
 const undo=[]
 try{
  for(const [file,dest] of changes){
   mkdirSync(dirname(dest),{recursive:true})
   const prior=join(work,'previous-'+undo.length)
   const existed=existsSync(dest)
   if(existed)renameSync(dest,prior)
   undo.push(()=>{
    rmSync(dest,{force:true,recursive:true})
    if(existed)renameSync(prior,dest)
   })
   renameSync(file,dest)
  }
 }catch(error){
  for(const restore of undo.reverse())restore()
  throw error
 }
}
