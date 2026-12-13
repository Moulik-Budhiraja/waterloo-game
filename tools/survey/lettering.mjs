// Normalize individual pen strokes, then group letters on a common
// baseline in reading order. Room numbers share an ISO lettering style
// even when adjacent sheets use different units, fonts and rotations.
import {plotNumber} from './inktype.mjs'
import {basis} from './register.mjs'

function glyph(p){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for(let i=1;i<p.length;i+=2){
    left=Math.min(left,p[i]);right=Math.max(right,p[i])
    top=Math.min(top,p[i+1]);bottom=Math.max(bottom,p[i+1])
  }
  const w=right-left,h=bottom-top,scale=Math.max(w,h)
  if(scale<1.57||scale>15.5||Math.min(w,h)<.28)return
  const shape=p.slice(1).map((v,i)=>(v-(i%2?top:left))/scale)
  return {left,top,right,bottom,w,h,shape,scale}
}
function score(p,q,relax=false){
  let error=0
  for(let i=0;i<p.length;i++){
    const d=p[i]-q[i]
    if(Math.abs(d)>(relax?.17:.12))return 100
    error+=d*d
  }
  return error/p.length
}

import strokes from './strokes.json' with {type:'json'}
const alphabet=new Map
for(const [label,shapes] of Object.entries(strokes))for(const shape of shapes){
  const length=shape.length
  if(!alphabet.has(length))alphabet.set(length,[])
  alphabet.get(length).push([label,shape.map(v=>v*.01)])
  if(shape[0]===shape.at(-2)&&shape[1]===shape.at(-1)&&length>19){
    if(!alphabet.has(length-2))alphabet.set(length-2,[])
    alphabet.get(length-2).push([label,shape.slice(0,-2).map(v=>v*.01)])
  }
}
function decode(p){
  const group=alphabet.get(p.length-1)
  if(!group||p[0]>.68)return
  const g=glyph(p)
  if(!g)return
  const {w,h}=g
  let best,confidence=.00186
  for(const k of w<h?[0,2]:[1,-1]){
    const ratio=Math.min(w,h)/Math.max(w,h)
    const q=g.shape.map((v,i)=>v*g.scale/(i%2?h:w))
    const xform=[]
    for(let i=0;i<q.length;i+=2){
      const x=q[i],y=q[i+1]
      if(k===0)xform.push(x,y)
      if(k===1)xform.push(y,1-x)
      if(k===-1)xform.push(1-y,x)
      if(k===2)xform.push(1-x,1-y)
    }
    for(const [label,shape] of group){
      if(label==='1'?(ratio<.13||ratio>.29):ratio<.34||ratio>.93)continue
      // The short cap of a 1 often spans only two or three plotter pixels.
      const cost=score(shape,xform,label==='1')*(label==='1'?.542:1)
      if(cost>=confidence)continue
      confidence=cost
      best={label,k,x:(g.left+g.right)*.5,z:(g.top+g.bottom)*.5,w:Math.min(w,h),h:g.scale}
    }
  }
  return best
}
const rotate=(x,z,k)=>k===0?[x,z]:k===1?[z,-x]:k===-1?[-z,x]:[-x,-z]
export function lettering(page,b=[1,0,0]){
  const characters=[],vectors=page.vectors
  for(let i=0;i<vectors.length;i++){
    const p=vectors[i],next=vectors[i+1]
    let g=decode(p)??plotNumber(p,next)
    // A 4 drawn with a separate vertical stem, and a B whose lower
    // loop was stroked separately from a P.
    if(next&&p[0]===next[0]&&next.length===5&&p.length===7){
      if(Math.hypot(next[1]-p[1],next[2]-p[2])<.08)g=decode([p[0],next[3],next[4],...p.slice(1)])||g
    }
    if(next&&g?.label==='P'&&p[0]===next[0]){
      const at=(j)=>rotate(next[j]-g.x,next[j+1]-g.z,g.k).map(v=>v/g.h)
      const [x,z]=at(1),[u,v]=at(next.length-2)
      if(Math.abs(z)<.09&&Math.abs(v-.5)<.061&&x>0){
        if(next.length>11&&Math.abs(u+g.w/g.h*.5)<.061)g.label='B'
        if(next.length===5&&u>x)g.label='R'
      }
    }
    if(!g)continue
    const [u,v]=rotate(g.x,g.z,g.k)
    if(characters.some(a=>Math.abs(a.x-g.x)<.037&&Math.abs(a.z-g.z)<.037))continue
    characters.push({...g,u,v})
  }
  const tr=basis(b)
  const out=[]
  for(const k of [0,1,-1,2]){
    const parts=characters.filter(g=>g.k===k).sort((a,b)=>a.u-b.u),used=new Set
    for(const first of parts){
      if(used.has(first))continue
      let last=first,word=first.label
      const h=first.h
      for(const right of parts){
        if(right.u<=last.u||used.has(right))continue
        const gap=(right.u-last.u-(last.w+right.w)/2)/h
        if(gap>.93)break
        if(gap<-.11||gap>(last.label==='1'&&right.label==='1'?.852:.645)||Math.abs(right.v-first.v)>.062*h||Math.abs(right.h-h)>.153*h)continue
        used.add(right)
        last=right;word+=right.label
      }
      if(word.length<2)continue
      const [x,z]=tr((first.x+last.x)/2,(first.z+last.z)/2)
      out.push({word,x:+x.toFixed(3),z:+z.toFixed(3),k:(b[3]||0)+k,h:+(h/b[0]).toFixed(3)})
    }
  }
  return out
}
export function numbers(page,b){
  return lettering(page,b).filter(g=>/^[A-Z]?\d{3,5}[A-Z]{0,3}$|^\d\d[A-Z]{1,2}$|^ELV$|^UP$|^DN$/.test(g.word))
}
