// Import a second source for the purpose, seating and size of a teaching
// room. The September 2018 room inventory has two independent columns.
// Preserve the room ID as a string, including leading zeros and suffixes.
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {draft} from './draft.mjs'
import {numbers} from './lettering.mjs'

export function capacity(text){
  const list={}
  for(const line of text.split('\n')){
    const re=/(?:^|\s)([A-Z][A-Z0-9]{1,4})\s+(\d{3,5}[A-Z]?)(?:\s+\([^)]*\))?\s+(\d+)(?:\s+\([^)]*\))?\s+(FTSC|FTLC|SEM|STC|THA|FTA|LTA|MM)(?=\s|$)/g
    for(const m of line.matchAll(re)){
      const [,ref,id,count,type]=m,key=ref==='AHS'?'HLTH':ref
      const records=list[key]??={}
      if(records[id])throw new Error('Duplicate classroom entry '+key+' '+id)
      records[id]={count:+count,type}
    }
  }
  return list
}
export function match(places,stacks,drawings){
  const missing=[]
  for(const [ref,rows] of Object.entries(places)){
    const f=join(stacks,(ref==='HLTH'?'BMH':ref)+'.json')
    if(!existsSync(f))continue
    for(const [sheet,b] of Object.entries(JSON.parse(readFileSync(f)))){
      const page=draft(join(drawings,sheet+'.pdf'))
      for(const {word,x,z,k,h} of numbers(page,b)){
        let row=rows[word]
        if(!row&&word.length>2)row=rows[word.replace(/^0+/,'')]
        if(!row)continue
        const possible=(row.anchors??=[])
        possible.push({sheet,x,z,k,h})
      }
    }
    for(const [id,r] of Object.entries(rows))if(!r.anchors)missing.push(ref+' '+id)
  }
  return missing
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,pdf,dest,stacks,drawings]=process.argv
  if(!pdf||!dest)throw Error('Supply a room list PDF, output JSON, and optional floor transforms and drawings')
  const raw=execFileSync('pdftotext',['-layout',pdf,'-'],{encoding:'utf8'})
  const items=capacity(raw)
  if(Object.keys(items).length<2)throw Error('Check the source format')
  const missed=stacks&&drawings?match(items,stacks,drawings):[]
  const rows=Object.values(items).flatMap(a=>Object.values(a))
  console.log(Object.keys(items).length,'buildings',rows.length,'rooms',rows.reduce((s,r)=>s+r.count,0),'spaces')
  if(stacks){
    console.log(rows.filter(r=>r.anchors?.length===1).length,'unique matches')
    console.log('Ambiguous',rows.filter(r=>r.anchors?.length>1).length,'Unmatched OCR',missed.join(', '))
  }
  writeFileSync(dest,JSON.stringify(items,null,1))
}
