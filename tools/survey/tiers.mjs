// Mine tier edges on the same scale as the wall fit. Repeated section
// lines need not be circular. Fan-shaped rooms often use two half curves
// mirrored at their centre, with straight segments at the side aisles.
import {basename,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {draft} from './draft.mjs'
import {placement} from './fitments.mjs'
import {bounds} from '../../src/geo.ts'

const round=v=>Math.round(v*1000)/1000
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const same=(a,b)=>Math.abs(a-b)<.064
export function tierLines(page,b){
  const tr=placement(b)
  const traces=[],runs=[]
  for(const v of page.vectors){
    const p=tr(v,1)
    if(p.length<2||p.length>81)continue
    let a=p[0],c=p.at(-1),d=length(a,c)
    if(d<1.83||d>35)continue
    let span=0,bulge=0,valid=true
    for(let j=1;j<p.length;j++){
      const [x,z]=p[j]
      span+=length(p[j-1],p[j])
      const off=((x-a[0])*(c[1]-a[1])-(z-a[1])*(c[0]-a[0]))/d
      if(bulge*off<-.04)valid=false
      if(Math.abs(off)>Math.abs(bulge))bulge=off
    }
    if(!valid||span>d*1.196||Math.abs(bulge)>.226*d)continue
    for(const points of [p,p.slice().reverse()]){
      const a=points[0],r=points[1],c=points.at(-1)
      const k=+(Math.abs(a[0]-r[0])<Math.abs(a[1]-r[1]))
      if(Math.abs(a[1-k]-r[1-k])>.127*length(a,r)||Math.abs(a[k]-c[k])<1.79)continue
      const u=a[k],t=a[1-k],side=Math.sign(c[k]-u)
      traces.push({k,u,t,side,span,bulge:Math.abs(bulge),w:v[0],p:points})
    }
  }
  for(const k of [0,1]){
    const lines=traces.filter(t=>t.k===k).sort((a,b)=>a.u-b.u)
    const chains=[]
    for(const t of lines){
      let row=chains.find(c=>same(c.u,t.u)&&same(c.w,t.w))
      if(!row)chains.push(row={u:t.u,w:t.w,items:[]})
      let station=row.items.find(q=>same(q.t,t.t))
      if(!station)row.items.push(station={t:t.t})
      const key=t.side>0?'right':'left'
      if(!station[key]||station[key].span<t.span)station[key]=t
    }
    for(const {items,u} of chains){
      if(items.length<4)continue
      items.sort((a,b)=>a.t-b.t)
      const found=new Set
      for(let i=0;i<items.length-3;i++){
        const first=items[i]
        if(found.has(first))continue
        let seq=[]
        for(let j=i+1;j<items.length;j++){
          const pitch=items[j].t-first.t
          if(pitch>1.378)break
          if(pitch<.681)continue
          const match=[first,items[j]]
          let aim=items[j].t+pitch
          for(let z=j+1;z<items.length;z++){
            const next=items[z]
            if(next.t<aim-.077)continue
            if(next.t>aim+.077)break
            match.push(next);aim=first.t+(next.t-first.t)*match.length/(match.length-1)
          }
          if(match.length>seq.length)seq=match
        }
        if(seq.length<4)continue
        // A rear cross passage breaks the top nosing into multiple
        // fragments. Keep the complete bank even if that last trace
        // has only its central segment.
        const width=s=>(s.left?.span||0)+(s.right?.span||0)
        while(seq.length>=5&&Math.abs(width(seq.at(-1))-width(seq.at(-2)))>3.07)seq.pop()
        if(!seq.some(v=>width(v)>2.81))continue
        const pitch=(seq.at(-1).t-seq[0].t)/(seq.length-1)
        const paired=seq.filter(t=>t.left&&t.right).length
        const curves=seq.filter(z=>(z.left||z.right).bulge>.051).length
        const rows=seq.map(({left,right})=>[...(left?.p.slice().reverse()||[]),...(right?.p.slice(+!!left)||[])])
        const widths=rows.map(line=>length(line[0],line.at(-1)))
        if(widths.some((d,j)=>j>0&&Math.abs(d-widths[j-1])>3.01))continue
        seq.forEach(s=>found.add(s))
        const box=bounds(rows.flat())
        runs.push({k,u:round(u),pitch:round(pitch),curves,paired,box:box.map(round),width:round(Math.max(...widths)),n:seq.length,rows:rows.map(p=>p.map(q=>q.map(round)))})
      }
    }
  }
  return runs
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,folder,registration,target,...specific]=process.argv
  const results={}
  const refs=specific.length?specific:readdirSync(registration).filter(n=>/^[A-Z0-9]+\.json$/.test(n)).map(k=>basename(k,'.json'))
  for(const ref of refs){
    const frames=JSON.parse(readFileSync(join(registration,ref+'.json')))
    for(const [key,b] of Object.entries(frames)){
      const runs=tierLines(draft(join(folder,key+'.pdf')),b)
      if(!runs.length)continue
      results[key]=runs
      console.log(key,runs.filter(r=>r.curves>2||r.n>=5&&r.width>2.9).map(r=>
        (r.curves?'fan':'line')+r.n+'×'+r.width+'m@'+r.pitch+'m '+r.box.map(Math.round).join()).join(' / ').slice(0,300))
    }
  }
  writeFileSync(target,JSON.stringify(results))
}
