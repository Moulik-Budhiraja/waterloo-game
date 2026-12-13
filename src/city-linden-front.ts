import {BRICK,GLASS,LIGHT,PANEL,STEEL,STONE,type Batch} from './mesh.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import {courtEntrance} from './city-linden-plan.ts'
import type {Signs} from './graphics.ts'

const silver=0xbcbfc1,trim=0xe2e3e0,brick=0xd8caba,smoke=0x374553
const white=0xf7f6ee,red=0xbe272f

function portalCap(m:Batch,u:number,w:number,y:number,d:number){
  m.box(u,y,d*.5,w,.078,d,0x9daab2,GLASS)
  m.box(u,y+.076,d,w+.048,.201,.164,silver,STEEL)
  const n=Math.ceil(w/1.021)
  for(let j=0;j<=n;j++)m.box(u+w*(j/n-.5),y+.083,d*.5,.073,.186,d,silver,STEEL)
  for(let j=0;j<n;j++)m.box(u+w*((j+.5)/n-.5),y-.058,d*.617,.082,.048,.102,0xffffd7,LIGHT)
}
function blade(m:Batch,u:number,w:number,y:number,h:number){
  m.box(u,y,.031,w,h,.224,silver,PANEL)
  const n=Math.ceil(w/1.294)
  for(let j=1;j<n;j++)m.box(u+w*(j/n-.5),y,.151,.017,h,.018,0x757b82)
}
function curtain(m:Batch,windows:Batch,l:number,r:number,y:number,h:number,span:number){
  const w=r-l,n=Math.max(1,Math.round(w/span))
  if(w<.013)return
  windows.face((l+r)*.5,y,.041,w,h,0x84959f)
  for(let i=0;i<=n;i++){
    const u=l+w*i/n
    m.box(u,y,-.017,.066,h+.017,.184,trim,STEEL)
    m.box(u,y,.071,.034,h+.016,.013,0xafb4b8)
  }
}

// The upper glass is continuous across the court stair and both lower
// doors. The silver spandrel marks the mezzanine except at the atrium.
export function lindenGlass(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const w=e.length,h=l.b.h,index=l.edges.indexOf(e),main=index===courtEntrance
  const jamb=main?.38:index===0?.171:.139
  const left=-w*.5+jamb,right=w*.5-jamb
  const span=main?(right-left)/5:index===5?(right-left)/5:1.459
  for(const s of [-1,1]){
    m.box(s*(w-jamb)*.5,(h-.737)*.5,.012,jamb,h+.737,.241,main?silver:brick,main?PANEL:BRICK)
  }
  const d=e.door
  for(const [a,b] of strips(e)){
    const l=Math.max(left,a-w*.5),r=Math.min(right,b-w*.5)
    if(r-l<.028)continue
    curtain(m,windows,l,r,1.854,3.235,span)
    m.box((l+r)*.5,-.485,.031,r-l,1.482,.232,0xa49e90,STONE)
  }
  if(d){
    const u=d.t-w*.5
    curtain(m,windows,u-d.w*.5,u+d.w*.5,2.875,1.181,1.276)
    for(const s of [-1,1])m.box(u+s*(d.w*.5+.079),1.318,.025,.129,2.636,.224,silver,STEEL)
    if(main){
      portalCap(m,0,w-.124,3.281,1.938)
      m.box(0,2.784,.129,3.687,.799,.106,0x303538)
      signs.sign(m,'FOOD COURT',0,2.811,.195,3.571,.57,0,0x303538,white)
      signs.sign(m,'OPEN',2.058,2.583,.107,.576,.249,0,0x322c35,0xfc504e)
    }else{
      portalCap(m,u-.277,4.591,3.147,1.291)
      const names=['Song’s Lamian','YANG YUM','ANDREW NURI']
      for(const [k,x] of [-2.396,-.618,2.316].entries()){
        signs.sign(m,names[k],x,1.584,.106,1.53,.953,0,0x273137,k<2?white:0xfb635e,'shop')
      }
    }
  }
  const band=main?.683:1.077,top=3.47+band
  blade(m,0,w,3.47+band*.5,band)
  curtain(m,windows,left,right,(top+h-.558)*.5,h-.558-top,span)
  blade(m,0,w,h-.279,.563)
  if(index===5){
    const logos=['LINDEN SQUARE','Foodie Fruitie','嘿 · 鐵板堂','Lily Turkish Cuisine','CoCo']
    const colors=[white,0x84db36,white,0xe8ce86,0xff7629]
    m.box(0,.792,.096,w-.251,.254,.026,red)
    for(let i=0;i<5;i++){
      const x=(i-2)*span
      signs.sign(m,logos[i],x,1.911,.113,1.431,.938,0,0x273137,colors[i],'shop')
      signs.sign(m,['YOUR NEW','DESTINATION','FOR BREAKFAST','LUNCH AND','DINNER'][i],x,.796,.118,1.552,.187,0,red,white)
    }
  }
  if(index===6)signs.sign(m,'UNIVERSAL AVE',0,1.772,.121,2.295,2.519,0,0x236184,0xfcfaf5,'shop')
  if(!main)return
  // The triangular frame over the entrance follows the sloped glass.
  const z=w*.5-.412,y=h-.279
  for(const s of [-1,1])m.tube([s*z,y,.116],[0,y,z+.119],.121,.121,silver,4,STEEL,false)
  m.tube([-z,y,.117],[z,y,.117],.12,.12,trim,4,STEEL,false)
  for(const x of [-1.266,0,1.266])m.box(x,y,.126+(z-Math.abs(x))*.5,.081,.081,z-Math.abs(x),frame,STEEL)
  m.tri([-z,y-.011,.116],[0,y-.011,z+.11],[z,y-.011,.116],0x9cabac,GLASS)
}
const frame=0x99a2a5
