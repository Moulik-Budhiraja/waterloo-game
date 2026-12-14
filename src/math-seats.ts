import {STEEL,UPHOLSTERY,WOOD,PAINT,type Batch,type V} from './mesh.ts'

// The two south theatres have an exposed fabric pad, a pale moulded
// rear shell and a birch tablet which stows against the divider.
export function mathTheatreSeat(m:Batch){
  const cloth=0x39878b,metal=0x33383b,edge=0xbdbbb2,wood=0xdab576
  const back=(u:number,v:number,t:number):V=>{
    const a=Math.max(0,(v-.88)/.102),b=Math.max(0,(.545-v)/.122)
    const radius=.223-.048*a*a-.019*b*b
    return [u*radius,v,-.158-.237*(v-.423)+.048*u*u+t]
  }
  const span=[.42,.545,.866,.934,.964,.982]
  for(let j=0;j<span.length-1;j++){
    const a=span[j],b=span[j+1]
    for(let i=0;i<8;i++){
      const u=i/4-1,v=u+.25
      m.quad(back(u,a,.028),back(v,a,.028),back(v,b,.028),back(u,b,.028),cloth,UPHOLSTERY)
      m.quad(back(v,a,-.036),back(u,a,-.036),back(u,b,-.036),back(v,b,-.036),edge,PAINT)
      if(j===span.length-2)m.quad(back(u,b,.028),back(v,b,.028),back(v,b,-.036),back(u,b,-.036),cloth,UPHOLSTERY)
    }
    for(const s of [-1,1]){
      const [u,v]=s<0?[a,b]:[b,a]
      m.quad(back(s,u,.028),back(s,v,.028),back(s,v,-.036),back(s,u,-.036),cloth,UPHOLSTERY)
    }
  }
  m.box(0,.378,.025,.426,.068,.374,edge,PAINT)
  m.box(0,.43,.033,.424,.078,.391,cloth,UPHOLSTERY)
  for(const s of [-1,1]){
    m.box(s*.233,.25,-.031,.027,.489,.093,metal,STEEL)
    m.box(s*.232,.018,.012,.038,.034,.344,metal,STEEL)
    m.box(s*.232,.541,.003,.028,.247,.357,metal,STEEL)
    m.box(s*.232,.679,.008,.042,.034,.382,edge,PAINT)
  }
  m.box(.214,.472,.117,.022,.362,.316,wood,WOOD)
  m.tube([.202,.643,.229],[.249,.643,.229],.027,.027,metal,8,STEEL)
  m.box(.214,.642,.112,.028,.021,.286,wood,WOOD)
}
