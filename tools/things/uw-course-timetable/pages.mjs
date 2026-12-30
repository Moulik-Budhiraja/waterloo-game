import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
export const base='https://classes.uwaterloo.ca/'
export const query=(level,term,subject)=>base+'cgi-bin/cgiwrap/infocour/salook.pl?level='+level+'&sess='+term+'&subject='+subject+'&cournum='
export function selector(root,level){
  const html=readFileSync(resolve(root,level+'.html'),'latin1')
  const options=[...html.matchAll(/<OPTION VALUE="([A-Z0-9]+)"/gi)].map(m=>m[1])
  const terms=options.filter(s=>/^\d{4}$/.test(s)),subjects=options.filter(s=>/^[A-Z]+$/.test(s))
  if(!html.includes('NAME="level" VALUE="'+level+'"')||!/<\/html>/i.test(html)||!terms.length||!subjects.length||
    new Set(options).size!==options.length||subjects.length+terms.length!==options.length)throw Error('Broken selector '+level)
  return {terms,subjects}
}

const cellText=s=>s.replace(/<[^>]+>|&nbsp;?/gi,' ').trim().replace(/\s+/g,' ')
function count(s){
  if(!s)return null
  if(!/^\d+$/.test(s)||!Number.isSafeInteger(+s))throw Error('Invalid count '+s)
  return +s
}

// Only public schedule fields. Keep the continuation order and the original local labels.
// No notes, people or HTML enter the game.
export function parsePage(html,level,term,subject){
  const heading='Level: '+(level==='under'?'Undergraduate':'Graduate')+' , Term: '+term+' , Subject: '+subject+' , Course Number: <P>'
  if(!html.includes(heading)||!/<\/html>\s*$/i.test(html)||/type=["']?password/i.test(html))throw Error('Wrong or incomplete response')
  const date=html.match(/Information last updated: <B>(\d{4}\/\d{1,2}\/\d{1,2})<\/B>/i)?.[1].split('/').map(v=>v.padStart(2,'0')).join('-')
  if(!date&&html.includes('Sorry, but your query had no matches.')&&!/<table/i.test(html))return {date:null,rows:[]}
  if(!date||new Date(date).toISOString().slice(0,10)!==date||!html.includes('</main>'))throw Error('No dated results')
  for(const tag of ['table','tr','td']){
    const occurrences=prefix=>html.match(new RegExp('<'+prefix+tag+'\\b','gi'))?.length??0
    if(!occurrences('')||occurrences('')!==occurrences('/'))throw Error('Incomplete '+tag)
  }
  let course,row,courses=0
  const rows=[]
  for(const [,body] of html.matchAll(/<TR>([^]*?)<\/TR>/gi)){
    const c=[...body.matchAll(/<TD[^>]*>([^]*?)<\/TD>/gi)].map(m=>cellText(m[1]))
    if(!c.length||c.length===1&&(!c[0]||c[0].startsWith('Notes:')))continue
    if(c.length===4){
      if(c[0]!==subject||!c[1]||course&&!row)throw Error('Invalid course '+c)
      course=c[1];row=undefined;courses++
      continue
    }
    if(c.length===12&&c[0]){
      if(!/^\d+$/.test(c[0]))throw Error('Invalid class number '+c[0])
      if(!course||!/^([A-Z]+) (\d+[A-Z]?)$/.test(c[1])||!c[2])throw Error('Invalid section '+c)
      // One compact tuple per header. The final arrays hold time/room pairs and explicit combined classes.
      row=[level,subject,course,...c.slice(0,6),...c.slice(6,10).map(count),[],[],false,0,null]
      rows.push(row)
    }
    if(!row)throw Error('Orphan continuation '+c)
    if(c.includes('Cancelled Section'))row[15]=true
    if(c.includes('Closed Section'))row[17]=c.length===11?'section':'reserve'
    if(c.length===12){
      if(!c[0]&&c.slice(1,10).some(Boolean))throw Error('Invalid continuation '+c)
      if(c[10]&&!/^(?:\d{1,2}:\d\d-\d{1,2}:\d\d(?:Th|[MTWFSU])+(?: |$))?(?:\d\d\/\d\d-\d\d\/\d\d)?$/.test(c[10]))
        throw Error('Unrecognized schedule cell '+c[10])
      row[13].push(c.slice(10))
    }else if(c[0].startsWith('Held With: ')){
      const alias=c[0].slice(11)
      if(!/^\w+ \S+ \w+ \d+[A-Z]?$/.test(alias))throw Error('Invalid alias '+c)
      row[14].push(alias)
    }else if(c[0].startsWith('Reserve:'))row[16]++
    else if(c.includes('Closed Section'))continue // closed enrolment does not cancel a class
    else if(!c[0].startsWith('Topic:')&&!c.includes('Cancelled Section'))throw Error('Unknown row '+c)
  }
  if(!rows.length||!row||courses!==html.match(/<TH>Class<\/TH>/gi)?.length)throw Error('Missing sections')
  return {date,rows}
}
