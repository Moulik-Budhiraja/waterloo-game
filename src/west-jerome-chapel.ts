import {clamp,segments,type Ring} from './geo.ts'
import {CARPET,LIGHT,PANEL,STEEL,WOOD,type V} from './mesh.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {partition,locked} from './west-college.ts'
import {notice,softSeat,panelLights} from './west-furnish.ts'
import {chapelOutline} from './west-jerome-plan.ts'
import type {Room} from './room.ts'

const walnut=0x5e351b,oak=0x784525,linen=0xf1eee2,teal=0x224939
export const chapelZ=68.636
function altar(r:Room){
  const {m}=r,z=chapelZ,y=.421
  for(let j=0;j<3;j++){
    const x=60.517+j*.391
    const p:Ring=[[x,z-3.531],[x,z+3.531],[x+.902,z+5.329-j*.336],
      [65.835-j*.211,z+4.128],[65.827-j*.21,z-4.128],[x+.902,z-5.329+j*.336]]
    const top=.136+j*.142
    m.slab(p,top,0xc8bdaf,CARPET)
    for(const [[u,v],[U,V]] of segments(p,true))
      m.quad([u,0,v],[U,0,V],[U,top,V],[u,top,v],0xb1a798)
    m.box(x,.136+j*.142,z,.057,.032,7.041,iron,STEEL)
  }
  r.decks.push((x,v)=>{
    if(x<60.315||Math.abs(v-z)>5.269)return
    return y*clamp((x-60.297)/1.164,0,1)
  })
  m.frame(66.138,0,z,-half,()=>{
    m.box(0,2.418,-.173,8.463,4.319,.517,walnut,WOOD)
    for(const side of [-1,1]){
      for(let j=-3;j<13;j++){
        const y=j*.319
        if(y<0||y>3.279)continue
        const a:V=[0,y+.079,.164],b:V=[2.089*side,y+1.359,.164]
        const c:V=[2.089*side,y+1.646,.164],d:V=[0,y+.368,.164]
        m.quad(...(side===1?[a,b,c,d]:[b,a,d,c]) as [V,V,V,V],j%3===0?0x7b4523:0x6f391d,WOOD)
      }
      for(let i=0;i<5;i++){
        const x=(2.632+.224*i)*side
        m.tube([x,1.407,.219],[x,3.827,.219],.049,.043,0xb7ae8f,8,STEEL)
      }
    }
    m.box(0,2.549,.202,1.203,3.084,.038,teal)
    m.box(0,2.663,.231,.041,1.226,.034,0xe4be68,STEEL)
    m.box(0,2.916,.231,.777,.039,.034,0xe4be68,STEEL)
  })
  r.block(66.32,z,.926,8.51,0,4.227)
  m.frame(62.581,y,z,-half,()=>{
    m.box(0,.951,0,3.156,.144,.862,walnut,WOOD)
    m.box(0,1.034,0,3.234,.051,.929,cream)
    for(const k of [-1,1]){
      m.box(k*1.244,.447,0,.168,.891,.627,oak,WOOD)
      m.box(k*1.551,.717,0,.137,.644,.908,cream)
      const u=k*2.146
      m.post(u,0,.166,.896,.069,oak,9,.051,WOOD)
      m.post(u,.871,.166,.075,.181,oak,9,.178,WOOD)
      m.post(u,.946,.166,.35,.057,linen,9)
    }
    m.post(0,.029,.49,.265,.312,walnut,11,.445,WOOD)
    for(let j=0;j<11;j++){
      const a=j*2.39
      m.post(.362*Math.cos(a),.253+j%3*.034,.51+.148*Math.sin(a),.158,.114,0xceceb4,7,.086)
    }
  })
  r.block(62.59,z,1.278,3.187,0,1.515)
  r.block(62.044,z,.813,.74,0,.931,false)
  for(const k of [-1,1])r.block(62.428,z+k*2.146,.336,.325,0,1.736)
  m.box(62.807,y+.654,z+3.046,.218,1.296,.382,cream)
  m.box(62.807,y+1.276,z+3.046,.496,.073,.727,oak,WOOD)
  r.block(62.807,z+3.046,.582,.721,0,1.726)
}

function sanctuary(r:Room){
  const {m}=r
  m.slab(chapelOutline,.011,0xa99c8e,CARPET)
  m.slab(chapelOutline,4.408,linen,PANEL,[],true)
  r.divider(48.423,68.507,14.442,-half,walnut,0,false,4.42,'Notre Dame Chapel')
  r.zone('Notre Dame Chapel',54.42,68.663,16.03,16.83)
  r.label('SJ1 1036',48.309,2.11,67.072,.917,.221,-half,teal)
  for(const k of [-1,1]){
    m.box(60.329,3.621,chapelZ+k*4.128,.291,.443,.662,iron)
    for(let j=0;j<8;j++){
      const x=50.712+j*1.203
      r.row(()=>{
        for(let i=0;i<8;i++){
          const d=(1.343+i*.604)*k
          const a=half+.089*k
          const z=chapelZ+d
          r.prop('chair-chapel',x+.032*i,z,a,.012)
          r.block(x+.032*i,z,.467,.428,a,.982,false)
          if(r.rnd()<.04)r.patron('seated',x+.032*i,z,a)
          else r.seat(x+.032*i,z,a)
        }
      })
    }
    for(let i=0;i<4;i++){
      const x=49.982+4.217*i,z=chapelZ+k*3.361
      m.post(x,4.353,z,.044,.11,0xfff1e7,9,.109,LIGHT)
      m.post(x,4.366,z,.044,.132,trim,9,.126,STEEL)
    }
  }
  altar(r)
}

export function reflection(r:Room){
  const {m}=r
  sanctuary(r)
  r.zone('Spirituality Centre',40.985,64.075,16.039,7.217)
  r.divider(41.231,61.973,10.561,0,linen,0,true,r.h,'Spirituality Centre')
  partition(r,[35.951,61.973],[27.928,61.973])
  partition(r,[46.512,61.973],[48.423,61.973])
  notice(r,34.105,62.143,2.016,0,'Campus Ministry')
  notice(r,45.719,62.143,2.076,0,'Notre Dame Chapel')
  panelLights(r,36.021,64.577,5,1,4.343,0)
  panelLights(r,42.664,67.784,3,1,3.345,0)
  for(let i=0;i<4;i++)softSeat(r,31.316+i*1.124,63.102,0,0x726055)
  m.box(46.03,.944,63.419,2.922,1.862,.516,oak,WOOD)
  for(let i=0;i<6;i++)m.box(46.031,.43+i*.236,63.732,2.877,.032,.287,walnut,WOOD)
  r.block(46.03,63.419,2.931,.852,0,1.867)
  // Offices flank room 1027. This is the quiet room beside the chapel.
  r.divider(42.616,70.711,11.681,pi,linen,1.757,true,r.h,'SJ1 1027')
  partition(r,[36.776,70.711],[36.776,82.023],linen)
  partition(r,[44.068,70.711],[44.068,75.731],linen)
  r.zone('Quiet Reflection Room',40.511,73.159,7.272,9.275)
  r.carpet(40.482,76.61,6.654,8.342,0xb0a091)
  for(let i=0;i<4;i++)softSeat(r,43.283,72.429+i*1.224,-half,0x695247)
  for(let i=0;i<3;i++){
    const x=38.147+i*1.593
    m.horizontal(x,.024,79.193,.955,1.765,0x456657)
    m.horizontal(x,.026,78.529,.745,.099,0xaa8457)
  }
  r.plant(43.177,81.781)
  panelLights(r,40.388,76.576,2,3,3.417,3.212)
  partition(r,[27.808,70.711],[36.776,70.711],linen)
  partition(r,[27.808,70.711],[27.808,73.51],linen)
  for(let i=0;i<2;i++)locked(r,30.112+i*4.402,70.585,pi,i===1?'SJ1 1024':'')
}
