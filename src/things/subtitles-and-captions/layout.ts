import {overlaps,type Rect} from '../ui-framework/index.ts'
import type {Run} from '../localized-text-system/index.ts'
import type {Row} from './session.ts'
import {order} from './session.ts'

type Part=Omit<Run,'text'> & {text:string,name?:boolean}
export type Line={row:Row,index:number,parts:Part[]}
const graphemes=new Intl.Segmenter(undefined,{granularity:'grapheme'})
const breakableSpace=/^[^\S\u00a0\u202f]+$/u
// Segment each run in its own language. Word boundaries from ICU are hints,
// never permissions to split a joined cluster or strand closing punctuation.
function split(part:Part,i:number){
  const {text,lang}=part
  const clusters=Array.from(graphemes.segment(text),({segment,index})=>({segment,index,i,word:false}))
  if(!/\p{Script=Han}|\p{Script=Thai}|\p{Script=Khmer}|\p{Script=Lao}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Myanmar}/u.test(text))
    return clusters
  const words=new Intl.Segmenter(lang,{granularity:'word'}).segment(text)
  const starts=new Set(Array.from(words,w=>w.isWordLike?w.index:-1))
  for(const cluster of clusters)cluster.word=starts.has(cluster.index+cluster.segment.length)
  return clusters
}
export function wrap(row:Row,width:number,measure:(value:string)=>number){
  const lines:Line[]=[]
  const paragraph=(parts:Part[])=>{
    const clusters=parts.flatMap(split)
    let start=0
    while(start<clusters.length){
      let end=start,boundary=start,value=''
      while(end<clusters.length&&end-start<40){
        const {segment:next,i}=clusters[end]
        // Keep a fitting direction together on a narrow continuation page.
        // Otherwise "[Dog barking behind" leaves only "you]" on the next page.
        if(row.entry.channel==='sound'&&end>start&&parts[i].isolate&&clusters[end-1].i!==i&&boundary===end){
          const rest=parts.slice(i).map(p=>p.text).join('')
          if(measure(rest)<=width&&measure(value+rest)>width)break
        }
        if(/[\r\n]/u.test(next))break
        if(end>start&&measure(value+next)>width)break
        value+=next
        end++
        if(clusters[end-1].word||breakableSpace.test(next))boundary=end
      }
      if(end<clusters.length&&!breakableSpace.test(clusters[end].segment)&&boundary>start)end=boundary
      const runs:Part[]=[]
      let previous=-1
      for(const {segment,i} of clusters.slice(start,end)){
        if(i!==previous)runs.push({...parts[i],text:''})
        runs.at(-1)!.text+=segment
        previous=i
      }
      if(runs.length){
        runs.at(-1)!.text=runs.at(-1)!.text.trimEnd()
        lines.push({row,index:lines.length,parts:runs})
      }
      start=end
      while(start<clusters.length&&/\s/u.test(clusters[start].segment))start++
    }
  }
  const {direction,sector,channel}=row.entry
  const content:Part[]=row.entry.runs.map((run,i)=>({...run,name:i===0&&channel==='speech'}))
  if(channel==='speech'&&direction&&typeof sector==='string')content.unshift({...direction,text:direction.text+' '})
  paragraph(content)
  if(row.entry.original)paragraph([row.entry.original])
  return lines
}

export function geometry(compact:boolean,scale:number){
  return {font:(compact?14:16)*scale,line:(compact?19:22)*scale,px:compact?8:12,py:compact?4:8}
}
type Metrics=ReturnType<typeof geometry>
export function fit(safe:Rect,blocks:Rect[],action:Rect|undefined,metrics:Metrics,needed:number){
  const {line,px,py,font}=metrics
  const right=safe.x+safe.width,bottom=safe.y+safe.height,centre=safe.x+safe.width/2
  const width=Math.min(480,safe.width)
  const height=(n:number)=>n*line+2*py
  const anchor=Math.min(bottom,action?action.y-8:bottom)
  const preferred={x:centre-width/2,y:anchor-height(needed),width,height:height(needed)}
  if(preferred.y>=safe.y&&!blocks.some(b=>overlaps(preferred,b,8)))return {...preferred,count:needed}
  // Sweep up from each possible lower edge. Each intersecting obstacle
  // removes an interval, leaving all maximal horizontal spans at this height.
  for(let count=needed;count>0;count--){
    const candidates:(Rect & {count:number})[]=[]
    for(const edge of new Set([bottom,...blocks.map(b=>b.y-8)])){
      const h=height(count),y=edge-h
      if(edge>bottom||y<safe.y)continue
      let x=safe.x
      function available(end:number){
        const w=Math.min(480,end-x)
        if(w<Math.min(width,font*4+px*2))return
        candidates.push({x:Math.max(x,Math.min(centre-w/2,end-w)),y,width:w,height:h,count})
      }
      for(const b of [...blocks].sort((a,b)=>a.x-b.x)){
        if(b.y>=edge+8||b.y+b.height<=y-8)continue
        available(Math.min(right,b.x-8))
        x=Math.max(x,b.x+b.width+8)
      }
      available(right)
    }
    const offset=(r:Rect)=>Math.abs(centre-r.x-r.width/2)
    if(candidates.length)return candidates.sort((a,b)=>b.width-a.width||b.y-a.y||offset(a)-offset(b)||a.x-b.x)[0]
  }
}

const interval=1200
const rank=(r:Row)=>r.entry.direct?0:r.entry.urgent?1:r.entry.channel==='sound'?3:2
const direct=(a:Row,b:Row)=>rank(a)-rank(b)||order(a,b)
export function reader(){
  const spent=new Map<number,number[]>(),cycled=new Set<number>()
  let visible:Line[]=[],last=0,signature='',turn=false
  function account(now:number){
    const delta=Math.max(0,now-last)
    last=now
    for(const {row,index} of visible){
      const id=row.entry.token,amounts=spent.get(id)
      if(amounts){
        amounts[index]=(amounts[index]??0)+delta
        if(amounts[index]>=interval&&amounts[index]-delta<interval)turn=true
      }
    }
  }
  function age(line:Line){return spent.get(line.row.entry.token)?.[line.index]??0}
  return {
    account,
    clear(){spent.clear();cycled.clear();visible=[];turn=false},
    remaining(token:number){
      // Repeating live pages never renews the initial reading hold.
      if(cycled.has(token))return 0
      // Unshown continuations must still get their first page as recent.
      const amounts=spent.get(token)
      return amounts?Math.max(0,interval-Math.min(...amounts)):interval
    },
    select(rows:Row[],lines:Line[][],capacity:number,shape:string){
      const ids=new Set(rows.map(r=>r.entry.token))
      for(const id of spent.keys())if(!ids.has(id)){spent.delete(id);cycled.delete(id)}
      // Rewrapping may redistribute every word. Only the time shared by
      // all old lines counts towards every new line. Opening a panel must
      // never renew a completed reading interval.
      if(signature!==shape){
        for(const group of lines){
          const id=group[0].row.entry.token,previous=spent.get(id)
          if(previous?.length)spent.set(id,Array(group.length).fill(Math.min(...previous)))
        }
        signature=shape
      }
      for(const id of ids)if(!spent.has(id))spent.set(id,[])
      // Do not recycle a long reply while another voice or a completed
      // continuation is still waiting for its first reading interval.
      const cycle=lines.flat().length>capacity&&lines.every(g=>g.every(l=>age(l)>=interval))
      const groups=lines.map(group=>{
        const {token,completed}=group[0].row.entry,amounts=spent.get(token)!
        if(cycle&&group.length>1&&completed===undefined){
          cycled.add(token)
          amounts.length=0
        }
        amounts.length=group.length
        for(let i=0;i<amounts.length;i++)amounts[i]??=0
        return group.filter(l=>age(l)<interval)
      })
      const current=(l:Line)=>l.row.entry.completed===undefined
      const priority=(a:Line,b:Line)=>Number(current(b))-Number(current(a))||direct(a.row,b.row)||a.index-b.index
      const first=groups.map((g,i)=>g[0]??lines[i][0])
      const ordered=first.sort((a,b)=>Number(current(b))-Number(current(a))||
        rank(a.row)-rank(b.row)||Number(age(a)>=interval)-Number(age(b)>=interval)||priority(a,b))
      const picked=ordered.filter(l=>current(l)&&age(l)<interval).slice(0,capacity)
      const unseen=groups.flat().sort((a,b)=>order(a.row,b.row)||a.index-b.index)
      if(turn&&unseen.length&&picked.length===capacity&&!picked.includes(unseen[0]))picked[capacity-1]=unseen[0]
      turn=false
      const complete=lines.filter((_,i)=>!groups[i].length).flat().sort(priority)
      for(const l of [...groups.flat().sort(priority),...ordered,...complete]){
        if(picked.length===capacity)break
        if(!picked.includes(l))picked.push(l)
      }
      visible=picked.sort(priority)
      const pending=unseen.some(l=>!visible.includes(l))||lines.flat().some(l=>current(l)&&!visible.includes(l))
      let wait=Infinity
      for(const line of visible){
        if((pending||!current(line))&&age(line)<interval)wait=Math.min(wait,interval-age(line))
      }
      return {visible,wait,pages:Math.ceil(lines.flat().length/capacity)}
    }
  }
}
