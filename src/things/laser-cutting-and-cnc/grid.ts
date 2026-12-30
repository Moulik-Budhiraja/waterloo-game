import {copy} from '../localized-text-system/screen.ts'
import {bores,jig,panel,normalize,offset,problem,snap,type Loop,type UV} from './stencil.ts'

export function grid(changed:()=>void,begin:(e:PointerEvent)=>boolean,locked=()=>false){
  const pane=document.createElement('div'),canvas=document.createElement('canvas')
  pane.className='cut-pane'
  canvas.tabIndex=0
  canvas.dataset.grid=''
  // Keep measurements at CSS text resolution, including when the canvas zooms.
  const ticks=document.createElement('div'),segments=document.createElement('div')
  pane.style.position='relative'
  pane.append(canvas,ticks,segments)
  const numbers=new Intl.NumberFormat(document.documentElement.lang||'en-CA')
  function mark(layer:HTMLElement,value:string,x:number,y:number,colour='#355759'){
    const mark=document.createElement('span')
    mark.style.cssText='position:absolute;pointer-events:none;white-space:pre;transform:translateX(-50%);font:600 11px/1 Inter'
    mark.style.left=x+'px';mark.style.top=(y-9)+'px';mark.style.color=colour
    if(layer===ticks&&x<inset())mark.style.fontSize='10px'
    mark.append(value);layer.append(mark)
  }
  const g=canvas.getContext('2d')!
  let points:UV[]=[],closed=false,cursor:UV=[80,50],zoom=1,editable=true
  let ring=0,born=0,flash:UV|undefined,limited=false
  let width=160,depth=100,large=false,cnc=false,fixed=false
  const scale=()=>Math.min(440/width,260/depth)*zoom
  const inset=()=> (480-width*scale()/zoom)/2
  const issue=()=>fixed?undefined:problem(points,closed,large,cnc)
  function project([u,v]:UV):UV{return [inset()+u*scale(),20+v*scale()]}
  function hit(e:PointerEvent):UV|undefined{
    const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left-inset())/scale(),y=(e.clientY-b.top-20)/scale()
    if(x>=0&&x<=width&&y>=0&&y<=depth)return [snap(x),snap(y)]
  }
  function line(a:UV,b:UV,colour:string,width:number){
    g.strokeStyle=colour;g.lineWidth=width
    g.beginPath();g.moveTo(...project(a));g.lineTo(...project(b));g.stroke()
  }
  function dot(p:UV,r:number,c:string){
    g.fillStyle=c;g.beginPath();g.arc(...project(p),r,0,Math.PI*2);g.fill()
  }
  const teal='#126D80',red='#D34A36'
  function paint(){
    const w=width*scale(),h=depth*scale()
    g.setTransform(2,0,0,2,0,0)
    g.fillStyle='#F4F1E9';g.fillRect(0,0,w+2*inset(),h+40)
    g.fillStyle='#d8ded5';g.beginPath();g.rect(inset(),20,w,h)
    if(closed&&points.length>2&&!issue()){
      g.moveTo(...project(points[0]))
      for(const p of points.slice(1))g.lineTo(...project(p))
      g.closePath()
    }
    if(fixed)for(const p of bores){
      const [x,y]=project(p)
      g.moveTo(x+8*scale(),y);g.arc(x,y,8*scale(),0,Math.PI*2)
    }
    g.fill('evenodd')
    segments.replaceChildren()
    for(let i=0;i<=width;i+=10){
      line([i,0],[i,depth],'#126D8030',1)
      if(i<=depth)line([0,i],[width,i],'#126D8030',1)
    }
    g.strokeStyle=teal;g.lineWidth=2;g.strokeRect(inset(),20,w,h)
    if(!editable)return
    const bad=issue()
    const loop=closed&&!bad?normalize(points,large):points
    if(!closed&&points.length)line(points.at(-1)!,cursor,teal,1)
    loop.forEach((p,i)=>{
      const b=loop[(i+1)%loop.length],error=bad?.edges.includes(i),colour=error?red:teal
      if(closed||i<loop.length-1){
        line(p,b,colour,2)
        const t=error?.32:.5
        const [x,y]=project([p[0]+(b[0]-p[0])*t,p[1]+(b[1]-p[1])*t])
        const angle=Math.atan2(b[1]-p[1],b[0]-p[0])
        g.save();g.translate(x,y);g.fillStyle=colour
        mark(segments,(error?'× ':'')+numbers.format(i+1),x+12*Math.sin(angle),y+4-12*Math.cos(angle),colour)
        g.rotate(angle)
        g.beginPath();g.moveTo(6,0);g.lineTo(-4,-4);g.lineTo(-4,4);g.fill();g.restore()
      }
      dot(p,i===0?5:3,colour)
    })
    if(!bad&&loop.length){
      const path=offset(loop,cnc?5:.1).points
      g.setLineDash([4,3])
      path.forEach((p,i)=>line(p,path[(i+1)%path.length],'#F4F1E9',.8))
      g.setLineDash([])
    }
    if(!closed)dot(cursor,3,teal)
    if(flash){
      const ms=performance.now()-born
      if(ms>=400){flash=undefined;return}
      g.globalAlpha=Math.min(1,(400-ms)/280)
      g.beginPath();g.arc(...project(flash),3+9*Math.min(1,ms/120),0,Math.PI*2)
      g.strokeStyle=teal;g.lineWidth=2;g.stroke();g.globalAlpha=1
      cancelAnimationFrame(ring);ring=requestAnimationFrame(paint)
    }
  }
  function resize(){
    canvas.width=Math.round((2*inset()+width*scale())*2);canvas.height=Math.round((40+depth*scale())*2)
    canvas.style.width=canvas.width/2+'px';canvas.style.height=canvas.height/2+'px'
    ticks.replaceChildren()
    mark(ticks,copy('laser-cutting-and-cnc.menu.unit'),10,14)
    for(let i=0;i<=width;i+=large?50:20){
      mark(ticks,numbers.format(i),project([i,0])[0],14)
      if(i<=depth)mark(ticks,numbers.format(i),inset()/2,project([0,i])[1]+4)
    }
    paint()
  }
  function edit(p:UV){
    if(!editable||closed||locked())return
    cursor=p
    if(points.length>=3&&points[0][0]===p[0]&&points[0][1]===p[1])closed=true
    else if(points.length===8){limited=true;changed();return}
    else points.push(p)
    limited=false;flash=p;born=performance.now()
    paint();changed()
  }
  canvas.onpointermove=e=>{const p=hit(e);if(p&&e.isPrimary){cursor=p;paint()}}
  canvas.onpointerdown=e=>{
    if(!begin(e))return
    e.preventDefault();canvas.focus({preventScroll:true})
    const p=hit(e)
    if(p)edit(p)
  }
  resize()
  return {pane,canvas,
    get opening(){return points as Loop},get issue(){return limited?'limit':issue()?.reason},
    get closed(){return closed},get flashing(){return !!flash&&performance.now()-born<400},
    load(p:Loop,enabled=true,kind='',routed=false){
      large=kind===panel;fixed=kind===jig;cnc=routed
      width=large?500:fixed?200:160;depth=large?300:fixed?150:100
      cursor=[width/2,depth/2];zoom=1;pane.scrollTo(0,0)
      points=[...p];closed=!!p.length;editable=enabled&&!fixed;flash=undefined;limited=false;resize()
    },
    undo(){if(!editable||locked())return;if(closed)closed=false;else points.pop();flash=undefined;limited=false;paint();changed()},
    scale(direction:number){
      const [u,v]=project(cursor),left=u-pane.scrollLeft,top=v-pane.scrollTop
      zoom=Math.max(1,Math.min(4,zoom*2**direction))
      resize()
      const [x,y]=project(cursor)
      pane.scrollLeft=x-left;pane.scrollTop=y-top
      return zoom
    },
    key(code:string){
      if(code==='Enter')edit(cursor)
      else{
        const [u,v]=cursor
        cursor=[Math.max(0,Math.min(width,u+(code==='ArrowLeft'?-10:code==='ArrowRight'?10:0))),
          Math.max(0,Math.min(depth,v+(code==='ArrowUp'?-10:code==='ArrowDown'?10:0)))]
        paint()
      }
    },
    dispose(){cancelAnimationFrame(ring)}
  }
}
