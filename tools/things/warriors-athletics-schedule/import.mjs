// Supply cached SIDEARM schedules named #sport and the corresponding numeric box scores.
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {varsity} from '../../../src/things/events-calendar/varsity.ts'
import {scores as prior} from '../../../src/things/warriors-athletics-schedule/scores.ts'
if(!/^\d{4}-\d{2}-\d{2}$/.test(process.argv[3]))throw Error('Pass the retrieval date')
const root=process.argv[2],read=id=>readFileSync(join(root,id),'utf8')
const scores={},seen=new Set()
for(const [host,sport,id,stamp] of varsity){
  if(host!=='athletics.uwaterloo.ca')continue
  if(seen.has(id))throw Error(id)
  seen.add(id)
  const page=read('#'+sport)
  if(!page.includes('data-game-id='))throw Error(sport)
  const path=page.match(new RegExp('href="(/sports/[^"]+/boxscore/'+id+')"'))?.[1]
  if(!path){
   if(prior[id])throw Error('Missing previously verified box '+id)
   continue
  }
  const info=Object.fromEntries([...read(id).matchAll(/<dt>([^<:]+):?<\/dt>\s*<dd>([^<]*)<\/dd>/g)].map(m=>[m[1],m[2].trim()]))
  const time=info.Start||info['Kickoff Time']||info.Time
  const h=time?.match(/(\d+):(\d+)\s*([AP])M/i)
  const length=(info.Duration||info.Start&&info.Time)?.match(/^(\d+):(\d+)$/)
  if(!info.Date)throw Error('Empty '+id)
  const date=new Date(info.Date+' UTC')
  // The Mount Royal box is dated a day after the public reservation.
  if(!Number.isFinite(+date))throw Error(id)
  const played=date.toISOString().slice(0,10)
  if(played!==stamp.slice(0,10)&&!(id==='9600'&&played==='2026-10-03'))throw Error('Review changed date '+id)
  scores[id]={path,date:date.toISOString().slice(0,10),time,start:h?+h[1]%12*60+Number(h[2])+(h[3].toUpperCase()==='P'?720:0):undefined,
    duration:length?+length[1]*60+Number(length[2]):undefined,attendance:Number(info.Attendance?.replaceAll(',',''))||undefined}
}
if(!Object.keys(scores).length)throw Error('Empty edition')
const file='src/things/warriors-athletics-schedule/scores.ts'
writeFileSync(file+'.new','// Waterloo Athletics, retrieved '+process.argv[3]+'\nexport const scores:Record<string,{path:string,date:string,time?:string,start?:number,duration?:number,attendance?:number}>='+JSON.stringify(scores,null,2)+'\n')
renameSync(file+'.new',file)
console.log(seen.size,Object.keys(scores).length)
