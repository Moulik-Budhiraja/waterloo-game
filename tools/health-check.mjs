// node tools/health-check.mjs <UW drawings directory> [diagnostic PNG directory]
// Compare original plotted wall ink directly to runtime collision geometry.
// A single registration per structural grid is the only shared input to the
// two rasterizers. Red is missing ink. Amber finds a barrier at another
// height (e.g. a guard at a stair opening). Blue is additional geometry.
import {createCanvas} from '@napi-rs/canvas'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {draft} from './survey/draft.mjs'
import {healthPlacements} from './survey/health.mjs'
import {placement} from './survey/fitments.mjs'
import {phys,where,interior} from '../tests/world.mjs'
import {storeys} from '../src/levels.ts'

function path(g,pts){
  g.beginPath()
  for(const p of pts)g.lineTo(...p)
}

// Isolate contiguous errors rather than averaging them away on a large plan.
export function residuals(error,w,h,metres){
  const groups=[],queue=[]
  for(let k=0;k<error.length;k++){
    const v=error[k]
    if(!v)continue
    queue.length=0;queue.push(k)
    error[k]=0
    let x=0,z=0
    for(let at=0;at<queue.length;at++){
      const i=queue[at]
      x+=i%w;z+=Math.floor(i/w)
      for(const j of [i-w,i+w,i-1,i+1]){
        if(j<0||j>=w*h||error[j]!==v||Math.abs(j%w-i%w)>1)continue
        error[j]=0;queue.push(j)
      }
    }
    if(queue.length>25)groups.push({kind:v===1?'missing':'extra',area:queue.length,p:metres(x/queue.length,z/queue.length)})
  }
  return groups.sort((a,b)=>b.area-a.area)
}

export function checkHealth(ref,n,source,output){
  const room=interior(where(ref),n)
  const [,sheet,scale,u,v]=healthPlacements[ref][n-1]
  const pdf=join(source,sheet+'.pdf')
  const page=draft(pdf,existsSync(join(source,sheet+'.lines')))
  return comparePlan(room,page,[scale,u,v,0],{output,weights:ref==='HLTH'&&(n===2||n===4)?[.72]:[]})
}

export function comparePlan(room,page,b,{output,weights=[],key,detail}={}){
  const tr=placement(b),[scale]=b
  const ref=room.l.b.ref,n=room.level
  const [x0,z0,x1,z1]=room.bounds,px=12,pad=1
  const w=Math.ceil((x1-x0+2*pad)*px),h=Math.ceil((z1-z0+2*pad)*px)
  const metres=(i,j)=>[x0-pad+i/px,z0-pad+j/px]
  const raster=(paint)=>{
    const c=createCanvas(w,h),g=c.getContext('2d')
    g.scale(px,px);g.translate(pad-x0,pad-z0)
    g.lineJoin='round';g.lineCap='round'
    paint(g)
    const p=g.getImageData(0,0,w,h).data
    return Uint8Array.from({length:w*h},(_,i)=>p[i*4+3]>66?1:0)
  }
  // Separate the interior from the variable exterior skin. Exclude the
  // facade thickness and give an independent score for interior marks.
  const core=raster(g=>{
    path(g,room.outer);g.closePath();g.fill()
  })
  // Subtraction in pixel space also works on the negative side of a
  // translated page. Some canvas backends clip compositing to the +x,+z
  // quadrant of the current transform.
  const margin=raster(g=>{
    path(g,room.outer);g.closePath();g.lineWidth=1.04;g.stroke()
    for(const hole of room.holes){path(g,hole);g.closePath();g.fill();g.stroke()}
  })
  for(let i=0;i<core.length;i++)if(margin[i])core[i]=0
  const drawing=raster(g=>{
    for(const raw of page.walls){
      path(g,tr(raw));g.closePath();g.fill()
    }
    if(weights.length)for(const raw of page.vectors){
      if(!weights.includes(raw[0]))continue
      path(g,tr(raw,1));g.lineWidth=raw[0]/scale;g.stroke()
    }
  })
  const slice=(lo,hi)=>raster(g=>{
    for(const bounds of [room.barriers,phys.walls]){
      const items=new Set(bounds.grid.around(...room.origin,Math.max(...room.l.size)))
      for(const bar of items){
        if(bar.owner!==room.l||bar.base>room.y+hi||bar.top<room.y+lo)continue
        path(g,[room.toRoom(bar.a),room.toRoom(bar.b)])
        g.lineWidth=Math.max(.064,bar.r*2);g.stroke()
      }
    }
  })
  const world=slice(1.84,1.84),full=slice(-1.28,room.h)
  const out=createCanvas(w,h),ctx=out.getContext('2d'),im=ctx.createImageData(w,h)
  const errors=new Uint8Array(w*h)
  let blue=0,red=0,drawn=0,built=0,amber=0
  const dist=[]
  // 25 cm tolerance covers half of an exterior-grade masonry pier.
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=9)dist.push(i+w*j)
  for(let i=0;i<drawing.length;i++){
    let color=0xf7f8f9
    if(!core[i])color=0xebeff2
    else if(drawing[i]||world[i]){
      drawn+=drawing[i];built+=world[i]
      if(drawing[i]&&!dist.some(d=>world[i+d])){
        if(dist.some(d=>full[i+d])){amber++;color=0xf2ae26}
        else{red++;errors[i]=1;color=0xe64040}
      }else if(world[i]&&!dist.some(d=>drawing[i+d])){
        blue++;errors[i]=2;color=0x1769c5
      }else color=0x213f34
    }
    im.data[i*4]=color>>16;im.data[i*4+1]=color>>8&255;im.data[i*4+2]=color&255;im.data[i*4+3]=255
  }
  if(output){
    ctx.putImageData(im,0,0);mkdirSync(output,{recursive:true})
    writeFileSync(join(output,(key??ref+'-'+n)+'.png'),out.toBuffer('image/png'))
  }
  const ratio=(miss,total)=>total?1-miss/total:null
  return {ref,n,drawn,built,red,blue,amber,coverage:ratio(red,drawn),headHeight:ratio(red+amber,drawn),precision:ratio(blue,built),
    ...detail?.({w,h,px,metres,raster,dist,drawing,world,full,core}),
    defects:residuals(errors,w,h,metres).map(d=>({...d,area:d.area/(px*px)}))}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [source,output]=process.argv.slice(2)
  if(!source)throw Error('Supply the directory containing BMH-01 through BMH-04.')
  for(const ref of ['HLTH','BMH','LHI'])for(const n of storeys(where(ref))){
    const result=checkHealth(ref,n,source,output)
    const percent=x=>(100*x).toFixed(1)+'%'
    console.log(ref,n,'coverage',percent(result.coverage),'at head height',percent(result.headHeight),'precision',percent(result.precision),
      'largest differences in square metres',result.defects.slice(0,5).map(d=>d.kind+' '+d.area.toFixed(2)+' at '+d.p.map(x=>x.toFixed(2)).join(',')).join(' | '))
  }
}
