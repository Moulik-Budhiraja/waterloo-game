import {GLASS,PANEL,STEEL,STONE,type Batch} from './mesh.ts'
import {streetGlass} from './shops-arcade.ts'
import {BOWL,DEPOT,GLADIATOR,IN_OUT,ROYALE} from './city-albert-plan.ts'
import type {Tenant} from './shops-plan.ts'
import type {Signs} from './graphics.ts'
import type {Layout,Edge} from './layout.ts'

const silver=0xd4d2cb,coal=0x262427,red=0xb02f28,white=0xfff9ed

export function albertShopFront(m:Batch,windows:Batch,l:Layout,e:Edge,t:Tenant,signs:Signs){
  const {id}=t,w=e.length,h=l.b.h,d=e.door!,door=d.t-w*.5
  const trim=id===GLADIATOR||id===BOWL?0x313036:silver
  const colour=id===DEPOT?0xba4029:id===ROYALE?red:id===IN_OUT?0x995535:coal
  streetGlass(m,windows,e,t,trim)
  // The full-height mullions continue above the glass doors. The
  // residential slab covers the top of the fascia on the taller shops.
  const y=h-.61,span=y-2.589
  m.face(0,y-span*.5,.021,w,span,0x426072,GLASS)
  const bays=Math.round(w/(id===IN_OUT?1.567:1.223))
  for(let j=0;j<=bays;j++)m.box(w*(j/bays-.5),y-span*.5,.038,.072,span,.143,trim,STEEL)
  m.box(0,y+.289,.084,w+.017,.634,.259,colour,PANEL)
  const edge=id===ROYALE?.423:id===GLADIATOR?.274:.166
  for(const side of [-1,1]){
    const u=side*(w-edge)*.5
    m.box(u,(y-.836)*.5,.029,edge,y+.836,.304,id===ROYALE?0xb7afa3:trim,STONE)
  }
  const board=(text:string,x:number,cy:number,width:number,height:number,bg:number,ink:number)=>{
    m.box(x,cy,.402,width+.081,height+.072,.155,coal,STEEL)
    signs.sign(m,text,x,cy,.487,width,height,0,bg,ink,'shop')
  }
  const pane=(u:number,index:number,size:number)=>{
    signs.sign(m,t.sign+' window '+index,u,1.407,.139,size,size*1.145,0,white,coal,'art')
  }
  if(id===DEPOT){
    board(t.sign,-.861,3.441,3.974,1.267,t.back,t.ink)
    for(let i=0;i<2;i++)pane(1.61+i*1.158,i,.757)
    signs.sign(m,'OPEN',-3.373,1.971,.151,.753,.317,0,coal,0xf7433c)
  }else if(id===ROYALE){
    board(t.sign,-.447,h-.524,9.09,.864,t.back,t.ink)
    const n=3
    for(let i=0;i<n;i++)pane(3.466+1.457*i,i,1.113)
    signs.sign(m,'2',door,2.416,.136,.191,.158,0,coal,white)
    for(const s of [-1,1])m.box(s*(w*.5-.748),3.21,.054,.607,.342,.148,0x979895,STEEL)
  }else if(id===GLADIATOR){
    for(let j=0;j<7;j++)m.box(0,2.715+.177*j,.136,w,.167,.245,0x3a3332,PANEL)
    board(t.sign,-.094,3.322,7.686,.977,t.back,t.ink)
    signs.sign(m,'BURGERS   •   STEAK',2.886,2.141,.138,3.183,.274,0,coal,white)
    pane(-4.887,0,.951)
    for(let j=0;j<5;j++)m.box(-w*.42+j*w*.21,3.939,.497,.172,.106,.563,coal)
  }else if(id===BOWL){
    board(t.sign,-2.381,3.478,4.305,.981,t.back,t.ink)
    board('SLIDERS SHACK',2.417,3.478,4.333,.981,0xaf261c,0xfff7db)
    for(let i=0;i<3;i++)pane(-4.174+i*1.337,i,.974)
  }else if(id===IN_OUT){
    board(t.sign,.316,3.625,7.245,1.136,t.back,t.ink)
    for(const x of [-4.679,.403,5.955]){
      const width=x<0?5.841:x<1?4.248:3.209
      m.box(x,.649,.091,width,.119,.086,0xad2826)
      m.box(x,.778,.091,width,.127,.086,t.back)
      m.box(x,.881,.091,width,.072,.086,0x238b64)
    }
    signs.sign(m,'OPEN',5.486,1.731,.158,.961,.378,0,coal,0xe63226)
  }
}
