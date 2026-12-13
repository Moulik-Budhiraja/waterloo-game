import {Batch,GLASS,STEEL,STONE,type V} from './mesh.ts'
import {lerp,type Ring} from './geo.ts'
import {biology1} from './science-plan.ts'

const frames=0xc6cdc7,beam=0x7b8686
const low=[-147.704,-144.76,-141.414,-138.09,-134.784,-131.438,-128.118,-124.815,-121.496]
const tall=low.slice(1,-1)
const divide=[171.104,171.132,172.717,171.12,172.724,171.107,172.729,171.117,171.135]
const front=[180.43,181.904,180.3,181.9,180.282,181.9,180.3,181.91,180.349]
const back=[168.851,167.334,165.982,165.932,165.925,165.91,165.88,167.325,168.881]
const ridge=(i:number)=>i%2?9.025:7.619
const high=(i:number)=>i%2?12.568:10.39
const base=biology1.base+biology1.stops[1]-.167
export const labCeiling:Ring=[...biology1.outline(2).slice(0,9),[-141.013,165.993],[-128.031,165.916],[-128.031,155.119],...biology1.outline(3).slice(-2)]
export function glassHeight(x:number,z:number){
  let j=0
  while(j<7&&x>low[j+1])j++
  const t=(x-low[j])/(low[j+1]-low[j])
  return (j>=1&&j<=6&&z<lerp(divide[j],divide[j+1],t)?lerp(high(j-1),high(j),t):lerp(ridge(j),ridge(j+1),t))-base-.249
}

// Three high peaks over the crossing, four low houses beyond. Each ridge
// finishes at a point on the chevron wall, rather than at a square gable.
export function plantHouse(m:Batch,g:Batch,near:boolean){
  function pane(a:V,b:V,c:V,d:V,subdivide=true){
    if(!near){
      m.quad(a,b,c,d,0x88a3a4,GLASS)
      return
    }
    g.quad(m.world(...a),m.world(...b),m.world(...c),m.world(...d),0xc8e1db,64)
    const line=(p:V,q:V,t:number):V=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)]
    const dim=(p:V,q:V)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
    for(const [p,q,u,v,step] of [[a,b,d,c,.891],[b,c,a,d,1.501]] as const){
      const n=subdivide?Math.ceil(dim(p,q)/step):1
      for(let i=0;i<=n;i++){
        const f=i/n,outer=i===0||i===n,r=outer?.046:.022
        m.tube(line(p,q,f),line(u,v,f),r,r,outer?beam:frames,5,STEEL,false)
      }
    }
  }
  function wall(a:V,b:V,h:number,k:number){
    pane([a[0],h,a[2]],[b[0],k,b[2]],b,a)
    if(h===base&&k===base){
      const w=Math.hypot(b[0]-a[0],b[2]-a[2])
      m.box((a[0]+b[0])/2,h+.266,(a[2]+b[2])/2,w,.537,.181,0xb6afa1,STONE,Math.atan2(a[2]-b[2],b[0]-a[0]))
    }
  }
  for(let j=0;j<8;j++){
    const a:V=[low[j],ridge(j),front[j]],b:V=[low[j+1],ridge(j+1),front[j+1]]
    const c:V=[b[0],b[1],j===0||j===7?back[j+1]:divide[j+1]],d:V=[a[0],a[1],j===0||j===7?back[j]:divide[j]]
    pane(a,b,c,d)
    wall(a,b,base,base)
    if(j===0||j===7){
      wall(c,d,base,base)
      if(!j)wall(d,a,base,base)
      else wall(b,c,base,base)
    }
  }
  for(let j=0;j<6;j++){
    const a:V=[tall[j],high(j),divide[j+1]],b:V=[tall[j+1],high(j+1),divide[j+2]]
    const c:V=[b[0],b[1],back[j+2]],d:V=[a[0],a[1],back[j+1]]
    pane(a,b,c,d)
    wall(a,b,ridge(j+1),ridge(j+2))
    wall(c,d,base,base)
    if(j===0)wall(d,a,ridge(1),ridge(1))
    if(j===5)wall(b,c,ridge(7),ridge(7))
  }
}
