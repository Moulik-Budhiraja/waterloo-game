// Evidence only. Run from source with an external directory for the public HTML.
// Put under.html and grad.html from classes.uwaterloo.ca there. For each option
// in the subject select save the corresponding public result as LEVEL-SUBJECT.html.
// This prints the query URLs for missing pages and does not request any itself.
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {load} from '../../wishlist.mjs'
const root=resolve(process.argv[2])
const counts=xs=>Object.fromEntries([...new Set(xs)].sort().map(x=>[x,xs.filter(y=>y===x).length]))
const pages=[],missing=[],bad=[],classes=[],unknown=[]
for(const level of ['under','grad']){
  const html=readFileSync(resolve(root,level+'.html'),'utf8')
  for(const [,subject] of html.matchAll(/<OPTION VALUE="([A-Z]+)"/gi)){
    const path=resolve(root,level+'-'+subject+'.html')
    if(!existsSync(path)){
      missing.push('https://classes.uwaterloo.ca/cgi-bin/cgiwrap/infocour/salook.pl?level='+level+'&sess=1269&subject='+subject+'&cournum=')
      continue
    }
    const raw=readFileSync(path,'latin1')
    if(!raw.includes('Term: 1269 , Subject: '+subject+' ,')||!(/no matches|Information last updated/i.test(raw))){
      bad.push([level,subject]);continue
    }
    pages.push(raw.match(/Information last updated: <B>([\d/]+)/i)?.[1]??'empty')
    let course,row
    for(const [,body] of raw.matchAll(/<TR>([^]*?)<\/TR>/gi)){
      const cells=[...body.matchAll(/<TD[^>]*>([^]*?)<\/TD>/gi)].map(m=>m[1].replace(/<[^>]+>|&nbsp;?/gi,' ').trim().replace(/\s+/g,' '))
      if(cells.length===4&&cells[0]===subject){course=cells[0]+' '+cells[1];row=null}
      if(cells.length<11)continue
      const [id,component,location,,,,cap,total,,,time,room]=cells
      if(/^\d+$/.test(id)){
        row={level,course,id,component,location,cap:+cap,total:+total,times:[],rooms:[]}
        classes.push(row)
      }else if(id||component)continue
      if(time&&row)row.times.push(time)
      if(room&&row)row.rooms.push(room)
      if(time&&!row)unknown.push([subject,time])
    }
  }
}
const focus=classes.filter(r=>/^(LEC|TUT|LAB) /.test(r.component))
const main=focus.filter(r=>/^(UW|BLND) U$/.test(r.location))
const affiliated=focus.filter(r=>/ (G|R|J|UTD)$/.test(r.location))
const phr=focus.filter(r=>/ KITCHENER$/.test(r.location)&&r.course?.startsWith('PHARM '))
function stats(rows){
  const timed=rows.filter(r=>r.times.some(t=>/\d+:\d+-\d+:\d+/.test(t)))
  return {headers:rows.length, timed:timed.length,distinct:new Set(timed.map(r=>r.id)).size,
    kinds:counts(timed.map(r=>r.component.split(' ')[0])),levels:counts(timed.map(r=>r.level)),
    timeCells:timed.flatMap(r=>r.times).length,
    ranges:timed.flatMap(r=>r.times).filter(t=>/\d+:\d+-\d+:\d+/.test(t)).length,
    rooms:timed.flatMap(r=>r.rooms).length,
    zero:timed.filter(r=>!r.total).length,missingCourse:timed.filter(r=>!r.course).length}
}
const report={consumers:load().filter(i=>i.deps.includes('uw-course-timetable')).map(i=>i.id),
 pages:pages.length,dates:counts(pages),bad,unknown,missing:missing.length,locations:counts(focus.map(r=>r.location)),
 all:stats([...main,...affiliated,...phr]),main:stats(main),affiliated:stats(affiliated),pharmacy:stats(phr),examples:classes.filter(r=>['7388','7195','6365'].includes(r.id))}
console.log(JSON.stringify(report,null,2))
if(missing.length||bad.length||unknown.length){console.error(missing.join('\n'));process.exitCode=1}
