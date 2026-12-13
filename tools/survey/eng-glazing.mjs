import {placement,extent} from './fitments.mjs'

// Trace thin closed panes from the CAD layer. Unlike a normal wall band,
// the width of this symbol is usually only one or two plot increments.
// Return centrelines in metres, with the visual mullions left intact.
export function glazing(page,b,opts={}){
  const {clip,weights,minLength=.42,maxLength=4.8,minWidth=.009,maxWidth=.031,doors=[],skip}=opts
  const tr=placement(b),out=[]
  for(const raw of page.vectors){
    if(raw.length!==11||weights&&!weights.includes(raw[0]))continue
    const pts=tr(raw,1),[x,z,u,v]=extent(pts),w=u-x,d=v-z
    const width=Math.min(w,d),length=Math.max(w,d)
    if(width<minWidth||width>maxWidth||length<minLength||length>maxLength)continue
    if(pts.some(([p,q])=>Math.min(p-x,u-p)>.003||Math.min(q-z,v-q)>.003))continue
    if(Math.hypot(pts[4][0]-pts[0][0],pts[4][1]-pts[0][1])>.003)continue
    const X=(x+u)/2,Z=(z+v)/2,k=+(d>w)
    if(clip&&!clip(X,Z)||skip?.(X,Z,w,d,raw[0]))continue
    if(doors.some(([a,c,i,l])=>i===k&&Math.abs(k?X-a:Z-c)<.213&&Math.abs(k?Z-c:X-a)<(length+l)*.5-.082))continue
    const p=(k?[X,z,X,v]:[x,Z,u,Z]).map(t=>Math.round(t*100)/100)
    if(out.some(q=>q.every((v,i)=>Math.abs(v-p[i])<.028)))continue
    out.push(p)
  }
  return out
}
