import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

// The curator guide fixes these sections and their order. Art direction is
// required only for items with something to see.
export const sections=['Summary','References','Player experience','Behaviour and numbers','States and edge cases','Interfaces','Coverage','Art direction','Milestones','Acceptance checks','Out of scope']
const vague=/\b(?:TBD|TODO|to be decided|as appropriate|as needed)\b/i

export function milestones(text){
 const body=section(text,'Milestones')
 const block=body?.match(/```json\s*\n([\s\S]*?)```/)?.[1]
 if(!block)return
 try{return JSON.parse(block)}catch{return}
}
function section(text,name){
 const lines=text.split('\n')
 const start=lines.findIndex(l=>l.trim()==='## '+name)
 if(start<0)return
 const end=lines.findIndex((l,i)=>i>start&&/^## /.test(l))
 return lines.slice(start+1,end<0?undefined:end).join('\n')
}
// Returns a list of problems. An empty list means the spec can be submitted.
export function lint(text,{visible=true}={}){
 const errors=[]
 if(!/^# \S/.test(text))errors.push('Start with a "# Title" line')
 const words=text.split(/\s+/).filter(Boolean).length
 if(words<1200)errors.push('The spec has '+words+' words. Write at least 1,500')
 if(words>12000)errors.push('The spec has '+words+' words. Keep it under 10,000')
 const found=[...text.matchAll(/^## (.+)$/gm)].map(m=>m[1].trim())
 const expected=sections.filter(s=>visible||s!=='Art direction')
 const missing=expected.filter(s=>!found.includes(s))
 if(missing.length)errors.push('Missing sections: '+missing.join(', '))
 const order=found.filter(s=>expected.includes(s))
 if(!missing.length&&order.join('|')!==expected.join('|'))errors.push('Put the sections in this order: '+expected.join(', '))
 for(const name of expected){
  const body=section(text,name)
  if(body!==undefined&&body.trim().length<40)errors.push('Section "'+name+'" is empty')
 }
 const refs=section(text,'References')
 if(refs!==undefined&&!/https:\/\/\S+/.test(refs))errors.push('References need at least one HTTPS link')
 const steps=milestones(text)
 if(!Array.isArray(steps)||!steps.length||steps.length>12)errors.push('Milestones need a json block with one to twelve entries')
 else steps.forEach((m,i)=>{
  if(typeof m?.title!=='string'||!m.title.trim()||m.title.length>90)errors.push('Milestone '+(i+1)+' needs a title of at most 90 characters')
  if(typeof m?.goal!=='string'||m.goal.trim().length<20)errors.push('Milestone '+(i+1)+' needs a goal')
 })
 const checks=section(text,'Acceptance checks')
 if(checks!==undefined){
  const numbered=checks.split('\n').filter(l=>/^\s*\d+\.\s/.test(l))
  if(numbered.length<3)errors.push('Write at least three numbered acceptance checks')
  if(Array.isArray(steps))for(let k=1;k<=steps.length;k++){
   if(!new RegExp('[Mm]ilestone\\s*'+k+'\\b').test(checks))errors.push('No acceptance check names milestone '+k)
  }
 }
 const loose=text.split('\n').filter(l=>vague.test(l)&&!/^```/.test(l))
 if(loose.length)errors.push('Replace open values with numbers or chosen values: '+loose.slice(0,3).map(l=>'"'+l.trim().slice(0,80)+'"').join('; '))
 return errors
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const file=process.argv[2]
 if(!file)throw Error('Usage: node tools/world/spec.mjs design/specs/ID.md [--hidden]')
 const errors=lint(readFileSync(file,'utf8'),{visible:!process.argv.includes('--hidden')})
 if(errors.length){
  console.error(errors.map(e=>'- '+e).join('\n'))
  process.exitCode=1
 }else console.log('Spec ready: '+milestones(readFileSync(file,'utf8')).length+' milestones')
}
