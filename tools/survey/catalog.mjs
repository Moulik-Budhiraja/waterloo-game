import {draft} from './draft.mjs'
import {massing,swings,extent,placement} from './fitments.mjs'
import {overlay} from './overlay.mjs'
import {readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

// A scale bar is normally two filled right triangles in each of five
// sections. The longest section spans four times the thickness and sits
// at the end opposite zero. This also identifies the sheet rotation.
export function plate(page){
  const tr=placement([1,0,0])
  const filled=page.walls.map(p=>extent(tr(p)))
  let best,score=0
  for(const [x,z,u,v] of filled){
    const dx=u-x,dz=v-z,thin=Math.min(dx,dz),long=Math.max(dx,dz)
    if(thin<4||long<22||Math.abs(long/thin-4)>.077)continue
    for(const s of [1,-1]){
      const k=dx>dz?s===1?0:2:s===1?-1:1
      const cx=(x+u)/2,cz=(z+v)/2,a=k*Math.PI/2,co=Math.cos(a),si=Math.sin(a)
      const X=cx-2*thin*co-.5*thin*si,Y=cz+2*thin*si-.5*thin*co
      let n=0
      for(const [left,top,right,bottom] of filled){
        const x=(left+right)/2-X,y=(top+bottom)/2-Y
        const p=(co*x-si*y)/thin,q=(si*x+co*y)/thin
        if(p< -4.3||p>4.2||Math.abs(q)>.8||Math.abs(Math.abs(q)-.5)>.06)continue
        if([[-3.75,.5],[-3.25,-.5],[-2.5,.5],[-1,-.5],[2,.5]].some(([u,v])=>Math.hypot(p-u,q-v)<.072))n++
      }
      if(n>score){best=[thin,X,Y,k];score=n}
    }
  }
  return score>=5?best:undefined
}

export function scales(page){
  const radii=[],hist=[]
  for(const p of page.vectors){
    if(p.length<9||p.length>85)continue
    const x=p[1],z=p[2],dx=Math.abs(p.at(-2)-x),dz=Math.abs(p.at(-1)-z)
    const size=(dx+dz)*.5
    if(size<1.65||size>24||Math.abs(dx-dz)>.34)continue
    if(p.length===9){
      if(Math.abs(Math.hypot(p[3]-x,p[4]-z)/size-.55)>.08)continue
      if(Math.abs(Math.hypot(p[5]-p[7],p[6]-p[8])/size-.55)>.08)continue
    }else{
      let length=0
      for(let i=3;i<p.length;i+=2)length+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])
      if(Math.abs(length/size-1.572)>.16)continue
    }
    radii.push(size)
  }
  for(const d of radii){
    const j=Math.round(d*10)
    hist[j]=(hist[j]||0)+1
  }
  const widths=[]
  for(let j=10;j<hist.length;j++){
    const votes=(hist[j]||0)+(hist[j-1]||0)*.8+(hist[j+1]||0)*.8
    if(votes)widths.push([j/10,votes])
  }
  widths.sort((a,b)=>b[1]-a[1])
  const choices=[]
  for(const [d,n] of widths)if(choices.length<5&&choices.every(([t])=>Math.abs(t-d)>.28))choices.push([d,Math.round(n)])
  return choices
}
export function inventory(folder,out,keys){
  mkdirSync(out,{recursive:true})
  const summary={}
  for(const name of keys){
    const page=draft(join(folder,name+'.pdf')),bar=plate(page),hints=scales(page)
    if(bar) {
      const [t,x,y,k]=bar
      const c=overlay({...page,walls:page.walls.filter(p=>Math.abs(p[0]-x)<t*10&&Math.abs(p[1]-y)<t*10),vectors:page.vectors.filter(p=>Math.abs(p[1]-x)<t*10&&Math.abs(p[2]-y)<t*10)},[t,x,y,k],{scale:26,w:10,h:4.9,grid:0})
      writeFileSync(join(out,name+'.png'),c.toBuffer('image/png'))
    }
    summary[name]={bar,hints,width:page.width,height:page.height,walls:page.walls.length,vectors:page.vectors.length}
    console.log(name,bar?bar[3]+'@'+bar[0].toFixed(2):'?',hints.slice(0,3).map(([d,n])=>d+'x'+n).join(' '))
  }
  writeFileSync(join(out,'catalog.json'),JSON.stringify(summary))
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,folder,out,...keys]=process.argv
  inventory(folder,out,keys.length?keys:readdirSync(folder).filter(name=>name.endsWith('.pdf')).map(name=>name.slice(0,-4)))
}
