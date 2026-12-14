import {Room} from './room.ts'
import {BOARD,BRICK,CARPET,LIGHT,PLASTER,STEEL,STONE,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import {amber,book,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {local,random} from './geo.ts'

export function panelSpans(r:Room,x:number,z:number,a:number,w:number,key=r.l.b.ref){
  // A board mounted on either side of an entrance ends at its jamb. Keep
  // both the drawn frame and the body collider out of measured openings.
  const doors=r.plan.data.assembly?.[key+'-'+r.level]?.[1]||[]
  let spans=[[-w/2,w/2]]
  for(let i=0;i<doors.length;i+=5){
    if(Math.abs(Math.cos(a-(Math.abs(doors[i+3])===2?half:0)))<.966)continue
    const [u,v]=local(0,0,-a,doors[i]/100-x,doors[i+1]/100-z)
    if(Math.abs(v)>.671)continue
    const gap=doors[i+2]/200+.169
    spans=spans.flatMap(([l,h])=>u+gap<=l||u-gap>=h?[[l,h]]:
      [[l,Math.min(u-gap,h)],[Math.max(l,u+gap),h]].filter(([a,b])=>b-a>.716))
  }
  return spans
}
export function board(r:Room,x:number,z:number,a:number,w:number,green=false,y=1.73) {
  for(const [l,h] of panelSpans(r,x,z,a,w))panel(r,...local(x,z,a,(l+h)*.5,0),a,h-l,green,y)
}
function panel(r:Room,x:number,z:number,a:number,w:number,green:boolean,y:number){
  const m=r.m
  r.wall(local(x,z,a,-w/2,.045),local(x,z,a,w/2,.045),.088,y+.768)
  m.frame(x,0,z,a,()=>{
    m.box(0,y,0,w,1.481,.081,0x454849,STEEL)
    m.box(0,y,.043,w-.085,1.39,.021,green?0x254a43:0xf3f2e4,PLASTER)
    m.box(0,y-.739,.076,w+.06,.089,.131,silver,STEEL)
    const seed=random(w*1009+Math.floor(x*z))
    for(let i=0;i<3;i++)m.box(w*.29-i*.175,y-.673,.094,.116,.032,.039,i===0?red:i===1?teal:ink)
    if(w>1.9){
      const t=green?0xd3d9c4:0x31527a
      const x1=-w*.242
      for(let j=0;j<2;j++)m.box(x1,y,.063,j===0?w*.378:.009,j===0?.009:1.064,.008,t)
      let px=x1-w*.167,py=y+.24
      for(let j=1;j<=22;j++){
        const xx=x1+w*.333*(j/22-.5),yy=y+.333*Math.cos((j/22)*7)
        m.tube([px,py,.068],[xx,yy,.068],.011,.011,t,4,0,false)
        px=xx;py=yy
      }
      for(let j=0;j<4;j++)for(let k=0;k<6;k++){
        const u=(k*.067+.02)*w
        m.box(u,y+.325-j*.196,.066,w*(.021+.043*seed()),.014,.008,t)
        if(seed()<.32)m.box(u,y+.332-j*.196,.067,.012,.11,.008,t)
      }
    }
  })
}
export function lecture(r:Room,x:number,z:number,a:number,w:number,d:number,label:string,formal=false,screenWidth=8.5){
  const m=r.m,p=(u:number,v:number)=>local(x,z,a,u,v)
  r.zone(label,x,z,w,d,a)
  r.carpet(x,z,w,d,formal?0x5f554f:0x626a74,a)
  const wide=Math.min(screenWidth,w-.371),f=-d/2+.23
  m.frame(x,0,z,a,()=>{
    m.box(0,1.572,f,wide,3.136,.165,formal?0x8b5e40:0x969e9b,formal?WOOD:PLASTER)
    if(formal){
      m.box(0,1.98,f+.115,wide*.623,2.051,.086,ink)
      m.box(0,1.98,f+.173,wide*.599,1.976,.027,0xe6ebdf)
      m.box(0,2.003,f+.209,wide*.534,1.606,.021,0xd7e1dc,LIGHT)
      r.label(label,0,2.33,f+.234,wide*.46,.459,0,0x253842,ivory,'uw')
      r.label('UNIVERSITY OF WATERLOO',0,1.713,f+.234,wide*.353,.346,0,0xf1ca36,ink)
      for(const i of [-1,1])m.box(i*wide*.43,1.82,f+.127,wide*.143,1.645,.08,0x2a4543)
    }
    m.box(-w*.211,.547,f+1.462,1.116,1.118,.697,0x9b673f,WOOD)
    m.box(-w*.211,1.124,f+1.462,1.296,.059,.753,ink)
    m.box(0,1.21,f+.1,wide,.105,.084,0x505455)
    if(r.h>3.05){
      m.post(0,r.h-.62,.06,.613,.03,ink,6)
      m.box(0,r.h-.65,.06,.524,.176,.4,silver)
      m.box(.071,r.h-.669,-.152,.175,.099,.046,0x87c7ea,LIGHT)
    }
  })
  r.prop('laptop',...p(-w*.211,f+1.393),a+pi,1.168)
  r.block(...p(-w*.211,f+1.46),1.183,.72,a,1.2)
  r.block(...p(0,f),wide,.182,a,3.122)
  if(!formal)board(r,...p(0,f+.187),a,wide*.895,true)
  const rows=Math.max(1,Math.floor((d-3.49)/1.338))
  const n=Math.max(1,Math.floor((w-1.99)/(formal?.88:1.02))),seats=Math.max(1,Math.floor(n*.5))
  const seg=(w-1.986)/2
  for(let i=0;i<rows;i++){
    const v=f+2.91+1.339*i
    for(const j of [-1,1]){
      const u=j*(seg/2+.606)
      if(!r.inside(...p(u,v),.46))continue
      m.frame(...[p(u,v)[0],0,p(u,v)[1],a] as const,()=>{
        m.box(0,.766,-.198,seg-.053,.066,.436,oak,WOOD)
        for(const side of [-1,1])m.box(side*seg*.409,.371,-.199,.054,.751,.169,ink)
        m.box(0,.593,-.397,seg-.091,.319,.048,formal?0xa77446:0xa6aaae,formal?WOOD:PLASTER)
        if((i+j)%3===0)book(m,.23,.808,-.146,-.04,teal)
      })
      r.block(...p(u,v+.015),seg-.042,.924,a,.965,false)
      // The outer ends often run right into the side wall. Sit groups
      // there so each spare chair connects to the centre aisle.
      const pitch=Math.min(1.021,seg/seats)
      const end=j*(.622+pitch*.5)
      r.row(()=>{
        for(let k=0;k<seats;k++)r.prop('chair-'+(formal?'red':'black'),...p(end+j*k*pitch,v+.299),a+pi)
      },p(0,v+.299))
    }
  }
}
export function studyBooth(r:Room,x:number,z:number,w:number,d:number,a:number,title:string,glass=true){
  const f=(u:number,v:number)=>local(x,z,a,u,v)
  r.divider(...f(0,d/2),w,a,0xddd8cd,w*.21,glass,r.h,title)
  r.divider(...f(0,-d/2),w,a,0xdbd5c9)
  for(const j of [-1,1])r.divider(...f(j*w*.5,0),d,a+half,0xd3c9ba,NaN,glass)
  r.carpet(x,z,w,d,0x51616d,a)
  r.pod(...f(-.17,0),a)
  board(r,...f(0,-d/2+.118),a,w*.687)
  r.reserve(x,z,w+.38,d+.35,a)
}
