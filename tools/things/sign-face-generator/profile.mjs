// Owner-supplied panels use the same manufactured skin and outline shaper.
// Coordinates are in the owner's reading frame, relative to the bottom centre.
import {palette} from './patterns.mjs'
const check=(ok,why)=>{if(!ok)throw Error(why)}
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
const pairs=r=>r.map((a,i)=>[a,r[(i+1)%r.length]])
function polygon(r){
  check(Array.isArray(r)&&r.length>=3&&r.every(point),'invalid-outline')
  const edges=pairs(r)
  for(const [i,[a,b]] of edges.entries()){
    check(Math.hypot(a[0]-b[0],a[1]-b[1])>.01,'degenerate edge')
    for(let j=i+2;j<edges.length;j++){
      if(!i&&j===edges.length-1)continue
      const [c,d]=edges[j]
      check(cross(a,b,c)*cross(a,b,d)>0||cross(c,d,a)*cross(c,d,b)>0||
        [0,1].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k])),'crossed-outline')
    }
  }
  check(Math.abs(edges.reduce((n,[a,b])=>n+cross([0,0],a,b),0))>.01,'zero-area')
}
function inside(edges,[x,y]){
  let hits=0
  for(const [[a,b],[c,d]] of edges){
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hits++
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)))
    if(Math.hypot(a+t*(c-a)-x,b+t*(d-b)-y)<.6)return false
  }
  return hits%2===1
}
function clearance(outer,ink){
  polygon(ink)
  const edges=pairs(outer)
  check(ink.every(p=>inside(edges,p))&&pairs(ink).every(([a,b])=>
    edges.every(([c,d])=>cross(a,b,c)*cross(a,b,d)>0||cross(c,d,a)*cross(c,d,b)>0)),
    'ink enters cut edge')
}
export function validateProfile(e){
  polygon(e.outline)
  const xs=e.outline.map(p=>p[0]),ys=e.outline.map(p=>p[1])
  check(e.thickness===3&&Math.min(...xs)===-e.width/2&&Math.max(...xs)===e.width/2&&
    Math.min(...ys)===0&&Math.max(...ys)===e.height,'invalid dimensions')
  const s=e.source
  check(/^https:\/\//.test(s?.url)&&Number.isSafeInteger(s.page)&&s.page>0&&/^[a-f0-9]{64}$/.test(s.sha256)&&
    [s.accessed,s.date,s.observed].every(v=>v==='undated'||Number.isFinite(Date.parse(v))),'missing-source')
  check(!!e.front,'missing-side')
}
export function profile(e,msg,reverse,api){
  const {plate,paint,write,report,symbols}=api
  const outline=e.outline.map(([x,y])=>[reverse?-x:x,y])
  const body=plate(outline,msg.field)
  check(Object.hasOwn(palette,msg.field),'unknown field')
  for(const layer of msg.layers??[]){
    check(Object.hasOwn(palette,layer.ink)||layer.ink==='window','unknown ink')
    check(layer.id?.trim()&&layer.rings?.length,'missing symbol')
    symbols.push(layer.id)
    for(const r of layer.rings)clearance(outline,r)
    paint(body,layer.ink,...layer.rings)
  }
  for(const r of msg.runs??[]){
    check(Object.hasOwn(palette,r.ink)&&['centre','left'].includes(r.align)&&
      ['barlow-condensed','inter','inter-600'].includes(r.font)&&
      [r.x,r.baseline,r.cap,r.width].every(Number.isFinite)&&r.cap>0&&r.width>0,'invalid row')
    write(r.literal,r.cap,r.x,r.baseline,r.width,r.ink,r.font,r.align)
  }
  check(symbols.length||msg.runs?.length,'missing-content')
  report.profile=e.variant
}
export function checkInk(outline,runs,height){
  for(const {bounds:[l,b,r,t]} of runs){
    const y=height/2
    clearance(outline,[[l,b+y],[l,t+y],[r,t+y],[r,b+y]])
  }
}
