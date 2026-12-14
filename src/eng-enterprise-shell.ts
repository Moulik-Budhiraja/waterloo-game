import {strips,type Layout} from './layout.ts'
import {engOrigin,engYaw} from './eng-plan.ts'
import {Batch,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {letters} from './letters.ts'

const light=0xdbd6cb,dark=0x35333a,panel=0x5a5558,metal=0x9e9fa2
// The architectural engineering tour shows the precast frame and
// two different setbacks along the long bank of windows. The interior
// corner has the main doors to Enterprise Theatre.
export function enterpriseShell(m:Batch,l:Layout,near:boolean){
  const roof=19.2,y=l.b.base
  m.slab(l.b.p,y+roof,0x817e76,ROOF)
  for(const [i,e] of l.edges.entries()){
    const w=e.length,arc=i>=1&&i<=6
    m.frame(e.x,y,e.z,e.yaw,()=>{
      m.face(0,-2.08,0,w,4.31,0x84827c,STONE)
      for(let level=0;level<4;level++){
        const low=level*4.77,top=low+4.77
        const base=low+(level?.627:1.139)
        const crown=low+3.759
        for(const [a,b]of !level?strips(e):[[0,w]]){
          const span=b-a,z=arc?.069:.128
          const x=(a+b-w)/2
          if(span<=.005)continue
          m.box(x,(base+low)/2,.073,span,base-low,.196,light,STONE)
          m.box(x,(top+crown)/2,.074,span,top-crown,.201,light,STONE)
          const n=arc?1:Math.max(1,Math.round(span/8.191)),d=span/n
          for(let j=0;j<n;j++){
            const u=a-w/2+j*d,c=u+d/2,r=arc?.022:.531
            const inset=!arc&&(i===0&&j===2||i===7&&j===1)
            const depth=inset?.396:.071
            const panes=arc?Math.max(2,Math.round(d/1.677)):Math.max(3,Math.round(d/1.485))
            m.face(c,(base+crown)/2,z-.048,d,crown-base,dark,STEEL)
            const sill=level?base+.838:base+.018
            m.face(c,(base+sill)/2,z-.019,d,sill-base,panel,STEEL)
            m.face(c,(sill+crown)/2,z-.017,d,crown-sill,0x625a5c,159,0,[0,0,panes,crown-sill])
            m.box(c,crown-.043,z+.029,d,.105,.113,dark,STEEL)
            m.box(c,sill,z+.042,d,.075,.097,dark,STEEL)
            if(near)for(let k=0;k<=panes;k++){
              m.box(u+d*k/panes,(base+crown)/2,z+.057,.076,crown-base,.095,0x464446,STEEL)
              if(level&&k<panes&&k===1&&i%3===1){
                m.box(u+d*(k+.5)/panes,sill+.505,z+.022,d/panes-.077,.958,.074,0x777677,SLATS)
              }
            }
            if(!arc){
              for(const s of [-1,1])m.box(c+s*(d/2-r/4),low+2.385,z+depth/2,r/2,4.745,depth,light,STONE)
              if(inset){
                m.box(c,crown+.447,z+.143,d,.906,.533,light,STONE)
                m.box(c,base-.289,z+.139,d,.606,.506,light,STONE)
              }
            }
          }
        }
      }
      if(e.door){
        const u=e.door.t-w/2
        m.box(u,3.756,.087,e.door.w,2.034,.207,light,STONE)
        m.box(u,3.38,.364,6.418,.702,.621,0x3f4142,STEEL)
        letters(m,'EAST CAMPUS 5',u,3.38,.691,4.79,.409,.026,0xf3f0e8)
        m.box(u,3.963,1.645,7.814,.354,3.47,light,STONE)
        m.box(u,3.768,1.645,7.734,.062,3.41,dark,STEEL)
      }
      m.box(0,19.186,.116,w+.046,.228,.255,light,STONE)
      m.box(0,19.333,.121,w+.091,.087,.263,metal,STEEL)
    })
  }
  // Three separate sets of mechanical plant on the flat roof.
  m.frame(l.origin[0],y,l.origin[1],l.yaw,()=>{
    for(const [x,z,w,d] of [[-21.011,6.91,4.623,10.617],[6.662,1.938,3.993,9.78],[8.436,-20.827,4.091,10.753]]){
      m.box(x,21.314,z,w,4.25,d,0x888988,SLATS)
      m.box(x,23.46,z,w+.168,.083,d+.17,metal,STEEL)
      for(const s of [-1,1]){
        m.box(x-w*.632,20.356,z+s*d*.326,w*.88,1.797,1.738,0xa6abad,STEEL)
        m.box(x-w*.972,19.955,z+s*d*.326,.834,1.562,1.817,metal,STEEL)
      }
      m.box(x-w*.972,20.156,z,.84,1.764,d*.673,metal,STEEL)
    }
  })
}

// Spring orthophoto centres in the engineering frame. The installations
// sit on four differently shaped wings, with paired fans on EC1 and EC4.
const offices:Record<string,number[][]>={
  EC1:[[-315.6,-127.6,8.6,3.3,2.27],[-315.6,-122.7,8.6,3.3,2.27],
    [-370,-76.8,3.34,8.61,2.32],[-365.1,-76.8,3.34,8.61,2.32]],
  EC2:[[-242.05,49.94,3.23,7.88,1.87],[-231.19,44.13,8.28,3.07,1.85],
    [-229.26,55.39,8.11,3.24,1.84],[-220.94,65.29,8.03,3.12,1.84]],
  // Laser centres under the fan housings. The taller end contains
  // two separate fans on all four units.
  EC3:[[-354.8,47.834,3.84,4.574,1.875],[-341.121,48.217,3.871,4.611,1.875],
    [-371.53,62.827,3.81,4.624,1.881],[-371.82,69.842,3.821,4.561,1.88]],
  EC4:[[-197.9,-92.62,3.43,6.17,1.66],[-190.32,-93.61,3.43,6.23,1.66],
    [-199.05,-53.31,3.43,6.24,1.66],[-192.24,-51.98,3.43,6.21,1.66]],
}

export function eastOfficeRoof(m:Batch,l:Layout,near:boolean,parapet=true){
  const b=l.b,units=offices[b.ref||'']
  if(!units)return false
  const y=b.base+b.h
  if(parapet)for(const e of l.edges)m.frame(e.x,y,e.z,e.yaw,()=>m.box(0,.106,0,e.length+.132,.232,.147,metal,STEEL))
  m.frame(engOrigin[0],y,engOrigin[1],engYaw,()=>{
    for(const [x,z,w,d,h]of units)m.frame(x,0,z,-.043,()=>{
      m.box(0,.138,0,w+.347,.29,d+.344,dark,STEEL)
      m.box(0,(h+.26)/2,0,w,h-.26,d,metal,SLATS)
      m.box(0,h,0,w+.107,.102,d+.108,b.ref==='EC3'?0xabaaa2:light,STEEL)
      if(near&&b.ref==='EC3'){
        for(const s of [-1,1]){
          m.post(.803*s,h+.05,.926,.077,.527,panel,14,.518,STEEL)
          m.post(.803*s,h+.125,.926,.052,.113,light,8,.11,STEEL)
        }
      }else if(near)for(const v of w*d>16?[-.246,.246]:[0]){
        const u=w>d?v*w:0,t=w>d?0:v*d
        m.post(u,h+.05,t,.08,.814,panel,16,.814,STEEL)
        m.post(u,h+.13,t,.081,.241,light,10,.241,STEEL)
      }
    })
  })
  return true
}
