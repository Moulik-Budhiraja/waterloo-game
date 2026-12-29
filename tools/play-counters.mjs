import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

// Keep the compiler, subprocess calls and their results out of the game.
// The only process IDs sent to the helper come from the browser session.
export async function withMacCounters(run){
  if(process.platform!=='darwin')throw Error('--mac-counters requires macOS')
  const dir=mkdtempSync(join(tmpdir(),'waterloo-counters-'))
  try{
    const bin=join(dir,'sample'),source=fileURLToPath(new URL('./play-counters.c',import.meta.url))
    execFileSync('xcrun',['clang','-O2',source,'-o',bin])
    return await run(rows=>parseSample(rows,execFileSync(bin,rows.map(p=>String(p.id)),{encoding:'utf8'})))
  }finally{rmSync(dir,{recursive:true,force:true})}
}

export function parseSample(rows,output){
  const lines=output.trimEnd().split('\n')
  if(!rows.length||lines.length!==rows.length)throw Error('Incomplete process counters')
  const sample=new Map()
  for(const [i,{id,type}] of rows.entries()){
    const line=lines[i]
    if(!/^\d+ \d+ \d+ \d+ \d+$/.test(line))throw Error('Invalid process counters')
    // Keep the boot-relative start time exact even on a long-running Mac.
    const [pid,start,...counts]=line.split(' ')
    const [instructions,cycles,bytes]=counts.map(Number)
    if(+pid!==id||sample.has(id)||![instructions,cycles,bytes].every(Number.isSafeInteger))
      throw Error('Invalid process counters')
    sample.set(id,{type,start,instructions,cycles,bytes})
  }
  return sample
}

export function macCosts(before,after,frames){
  if(!before?.size||!Number.isSafeInteger(frames)||frames<=0)throw Error('Missing process sample')
  let instructions=0,cycles=0,footprintBytes=0
  for(const [id,a] of before){
    const b=after.get(id)
    if(!b||a.type!==b.type||a.start!==b.start||a.instructions>b.instructions||a.cycles>b.cycles)
      throw Error('Browser process changed during measurement')
  }
  for(const [id,b] of after){
    const a=before.get(id)
    instructions+=b.instructions-(a?.instructions??0)
    cycles+=b.cycles-(a?.cycles??0)
    footprintBytes+=b.bytes
  }
  if(!instructions||!cycles)throw Error('CPU counters unavailable')
  return {instructionsPerFrame:instructions/frames,cyclesPerFrame:cycles/frames,footprintBytes}
}
