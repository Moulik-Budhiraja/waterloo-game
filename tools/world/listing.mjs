import {apply,steadyUntil} from './queue.mjs'

// The board page lists every task and shows one report at a time. Briefs and
// reports are nine tenths of the board, so the page asks for a report when a
// task is opened. Both answers hold only fields that /board.json publishes.
// The newest event number stays in the list so that every new report changes it.
const columns=['id','title','stage','view','place','deps','repair','fixes','audit','checks','pool','ready','waiting','held','owner','archived','demo','context','needsDemo']
const taskPath=/^\/task\/([a-zA-Z0-9_-]{1,80})\.json$/
export const isListing=path=>path==='/page.json'||taskPath.test(path)

const pick=(row,keys)=>Object.fromEntries(keys.filter(k=>row[k]!==undefined).map(k=>[k,row[k]]))
function encode(value){
 const body=new TextEncoder().encode(JSON.stringify(value))
 // Hash the content, so a restarted board still recognises what a page holds.
 const tag=crypto.subtle.digest('SHA-256',body).then(hash=>'"'+[...new Uint8Array(hash,0,16)].map(b=>b.toString(16).padStart(2,'0')).join('')+'"')
 return {body,tag}
}
// A queue has one writer, and building the list means reading all of it. Keep
// the answer until that writer saves a change or time alone would alter it.
export function listing(){
 let kept
 return {
  forget(){kept=undefined},
  read(path,transaction,now=Date.now()){
   if(!(now<kept?.until)){
    const board=transaction(state=>apply(state,'board',{},false,now))
    const {progress,devices,hostActive,hostLimit}=board
    kept={
     until:steadyUntil(board,now),
     page:encode({progress,devices,hostActive,hostLimit,tasks:board.tasks.map(t=>pick(t,columns)),history:board.history.map(e=>pick(e,['seq','id','stage','note']))}),
     reports:new Map(board.tasks.map(t=>[t.id,pick(t,['notes','comparison','refs'])]))
    }
   }
   if(path==='/page.json')return kept.page
   const report=kept.reports.get(path.match(taskPath)[1])
   return report&&encode(report)
  }
 }
}
