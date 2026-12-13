import {book,ink,ivory,pi,tableTop} from './furniture.ts'
import {local} from './geo.ts'
import {STEEL} from './mesh.ts'
import type {Room} from './room.ts'

// The Engineering Computing inventory distinguishes Windows desktops,
// unoccupied laptop positions, and receptacles. A row can carry all three.
export function computerRow(r:Room,x:number,z:number,a:number,places:number,portable=false,outlets=0,pitch=1.338){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    for(let i=0;i<places;i++){
      const u=pitch*(i-(places-1)/2)
      if(!portable)r.bench('workstation',...local(x,z,a,u,0),a)
      else {
        m.frame(u,0,0,0,()=>tableTop(m,pitch-.009,.759,ivory))
        r.block(...local(x,z,a,u,0),pitch-.013,.766,a,.755,false)
        const o=(i*17+places+Math.floor(x*7))&7
        r.prop('chair-black',...local(x,z,a,u,.584),a+pi)
        if(o%3!==1)r.prop('laptop',...local(x,z,a,u-.101,.06),a,.766)
        if(o%3!==0)book(m,u+.345,.766,.079,.088*o,0x527781)
      }
    }
    if(!outlets)return
    const length=places*pitch-.091
    m.box(0,.808,-.319,length,.096,.074,0x707475,STEEL)
    for(let i=0;i<outlets;i++){
      const p=length*((i+.5)/outlets-.5)
      m.box(p,.811,-.277,.115,.077,.014,0xdcdad2)
      for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2)m.box(p+j*.027+k*.009,.817,-.266,.006,.022,.006,ink)
    }
  })
}
