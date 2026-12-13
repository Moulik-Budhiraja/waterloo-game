import {placement,extent} from './fitments.mjs'

// Trace thin closed panes from the CAD layer. Unlike a normal wall band,
// the width of this symbol is usually only one or two plot increments.
// Return centrelines in metres, with the visual mullions left intact.
export function glazing(page,b,opts={}){
  const {clip,weights,minLength=.42,maxLength=4.8,minWidth=.009,maxWidth=.031,doors=[],skip,traceFrames=false}=opts
  const tr=placement(b),out=[]
  function add([x,z,u,v],weight){
    const w=u-x,d=v-z,length=Math.max(w,d)
    const X=(x+u)/2,Z=(z+v)/2,k=+(d>w)
    if(clip&&!clip(X,Z)||skip?.(X,Z,w,d,weight))return
    if(doors.some(([a,c,i,l])=>i===k&&Math.abs(k?X-a:Z-c)<.213&&Math.abs(k?Z-c:X-a)<(length+l)*.5-.082))return
    const p=(k?[X,z,X,v]:[x,Z,u,Z]).map(t=>Math.round(t*100)/100)
    if(out.some(q=>q.every((v,i)=>Math.abs(v-p[i])<.028)))return
    out.push(p)
  }
  const lines=[]
  for(const raw of page.vectors){
    if(!traceFrames&&raw.length!==11||weights&&!weights.includes(raw[0]))continue
    const path=tr(raw,1)
    if(traceFrames&&raw.length===5){
      const [x,z,u,v]=extent(path),w=u-x,d=v-z,length=Math.max(w,d)
      if(length>minLength&&length<maxLength&&Math.min(w,d)<.003)
        lines.push(w>d?[0,z,x,u,raw[0]]:[1,x,z,v,raw[0]])
    }
    // A plotted line may return to its starting jamb and continue into
    // the adjacent leaf. Extract each loop independently in those sheets.
    for(let i=0;i<=path.length-5;i++){
      if(Math.hypot(path[i+4][0]-path[i][0],path[i+4][1]-path[i][1])>.003)continue
      const pts=path.slice(i,i+5),box=extent(pts),[x,z,u,v]=box,w=u-x,d=v-z
      const width=Math.min(w,d),length=Math.max(w,d)
      if(width<minWidth||width>maxWidth||length<minLength||length>maxLength)continue
      const tolerance=traceFrames?Math.max(.003,width*.54):.003
      if(pts.some(([p,q])=>Math.min(p-x,u-p)>tolerance||Math.min(q-z,v-q)>tolerance))continue
      add(box,raw[0])
    }
  }
  // E5 office fronts use three independent lines. The centre glass
  // terminates at the inside of each jamb and the outer two meet its edge.
  for(const [k,p,a,c,weight] of lines){
    if(![-1,1].every(s=>lines.some(([m,q,f,g])=>k===m&&Math.abs(q-p-.058*s)<.008
      &&Math.abs(a-f)<.062&&Math.abs(c-g)<.062)))continue
    add(k?[p,a,p,c]:[a,p,c,p],weight)
  }
  return out
}
