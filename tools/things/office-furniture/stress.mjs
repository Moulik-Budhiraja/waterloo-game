import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function stress(page,invoke,out){
 const rows=[]
 for(const kind of ['chair','back','bench','board','executive','file','lift','reception','return','table']){
  for(const m of [1,2,4,...kind==='chair'?[0]:[]]){
   const {full,reduced,...row}=await invoke('compare',kind,m||1,!m)
   for(const [name,data] of Object.entries({full,reduced}))writeFileSync(join(out,kind+m+name+'.png'),Buffer.from(data,'base64'))
   rows.push(row);console.log(row);writeFileSync(join(out,'stress.json'),JSON.stringify(rows))
  }
 }
 assert(rows.every(r=>r.calls<=256&&r.triangles<=136000&&r.errors===0))
}
