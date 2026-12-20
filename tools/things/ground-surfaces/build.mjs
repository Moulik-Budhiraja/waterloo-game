import {align} from './borders.mjs'
import {readFileSync,existsSync,mkdirSync,mkdtempSync,renameSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {record} from './record.mjs'

// Keep historical raster-only jobs working in their own output directories.
// An existing plan set must always be rebuilt when its source is changed.
export function refreshPlans(out,campus,force=process.argv.includes('--ground-surfaces'),assets=out){
 const dest=join(out,'things','ground-surfaces')
 if(!force&&!existsSync(join(dest,'manifest.json')))return
 if(!campus.tiles.length)throw Error('Cannot publish a partial map')
 const input=JSON.stringify(record(campus))
 mkdirSync(dest,{recursive:true})
 const stage=mkdtempSync(join(dest,'.plans-'))
 try{
  execFileSync('python3',[fileURLToPath(new URL('./partition.py',import.meta.url)),stage],{input,stdio:['pipe','inherit','inherit']})
  align(stage,campus,assets)
  for(const name of [...campus.tiles.map(k=>k+'.bin'),'manifest.json'])renameSync(join(stage,name),join(dest,name))
 }finally{rmSync(stage,{recursive:true,force:true})}
}
if(import.meta.main){
 const out=process.argv[2]
 if(!out)throw Error('Pass the output asset root')
 refreshPlans(out,JSON.parse(readFileSync('public/assets/campus.json')),true,'public/assets')
}
