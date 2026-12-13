import {aperture} from './aperture.ts'
import {marker} from './arts-skin.ts'
import {aboveLanding,axis,couttsOrigin,couttsOutline as outline,couttsYaw,couttsLocal} from './coutts-plan.ts'
import {pi,ink,ivory,silver} from './furniture.ts'
import {segments,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {BRICK,GLASS,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import {strips,type Layout} from './layout.ts'

const brown=0x684134,fired=0x754939,base=0xa7a095,flash=0x716861,cream=0xdcccae
const W=4.773,E=6.846
// Above the entrance the service housing has a round nose and a square back.
// Its profile and the stepped roof heights are taken from the aerial survey.
function rooftop(m:Batch,near:boolean){
  const arch:Ring=[[15.805,17.126],...outline.slice(33,-7),[15.805,-18.638]]
  const left:Ring=[...outline.slice(0,33),[15.805,17.126],[15.805,-18.638],...outline.slice(-7)]
  m.slab(left,W-.049,0x8c857d,ROOF)
  m.slab(arch,E-.061,0x716a61,ROOF)
  m.box(15.852,5.737,axis,.196,E-W+.136,35.77,brown,BRICK)
  m.box(15.79,E-.036,axis,.422,.107,35.796,flash,STEEL)
  m.box(3.971,5.088,axis,23.641,.869,15.784,brown,BRICK)
  m.box(3.971,5.564,axis,23.881,.104,16.02,0x9c958a,ROOF)
  const outlineD:Ring=[[13.865,axis-5.122],[13.865,axis+5.122]]
  for(let i=0;i<=24;i++){
    const a=(i/24+.5)*pi
    outlineD.push([6.213+5.151*Math.cos(a),axis+5.122*Math.sin(a)])
  }
  m.slab(outlineD,11.336,0x9a968f,ROOF)
  for(const [p,q,len,a] of segments(outlineD,true)){
    m.frame((p[0]+q[0])/2,5.534,(p[1]+q[1])/2,a,()=>{
      m.box(0,2.911,0,len+.049,5.822,.146,cream,PLASTER)
      const n=Math.ceil(len/.676)
      if(near)for(let j=0;j<n;j++){
        const x=(j/n-.5)*len
        m.box(x,2.769,-.082,.022,5.537,.026,0xa79982,STEEL)
        m.box(x+.042,2.769,-.083,.035,5.537,.034,0xeae2d0,STEEL)
      }
      for(const v of [1.676,4.394,5.803])m.box(0,v,0,len+.045,.116,.246,0xeee3cc,STEEL)
    })
  }
  m.post(-4.263,5.56,axis,.408,1.747,flash,24,1.747,STEEL)
  m.post(-4.263,5.959,axis,1.265,1.734,0x869da0,24,.233,GLASS)
  for(let i=0;i<12;i++){
    const a=i/6*pi
    m.tube([-4.263+1.715*Math.cos(a),5.957,axis+1.715*Math.sin(a)],[-4.263,7.413,axis],.047,.038,cream,6,STEEL)
  }
  m.post(-4.263,7.203,axis,.202,.324,flash,12,.11)
  if(near)for(const x of [7.226,8.637,10.048]){
    m.box(x,11.464,axis-3.009,.732,.262,1.039,0x726a61,SLATS)
    m.box(x,11.617,axis-3.009,.778,.058,1.082,silver,STEEL)
  }
}
export function couttsSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const grade=l.b.base
  for(const [i,e] of l.edges.entries()){
    const w=e.length,u=-w/2,v=w/2,d=e.door
    const start=m.indices.length,glass=g.indices.length
    const [X]=couttsLocal(e.x,e.z)
    m.frame(e.x,grade,e.z,e.yaw,()=>{
      function wall(p:number,q:number,y:number,t:number,c=brown,material=BRICK,d=.236,z=0){
        if(t-y<.005||q-p<.004)return
        if(near)m.box((p+q)/2,(y+t)/2,z,q-p,t-y,d,c,material)
        else m.face((p+q)/2,(y+t)/2,z+d/2,q-p,t-y,c,material)
      }
      function light(p:number,q:number,y:number,t:number){
        const x=(p+q)/2,Y=(y+t)*.5
        if(near){
          g.face(...m.world(x,Y,-.019),q-p,t-y,0x859699,42,e.yaw)
          for(const a of [p,q])m.box(a,Y,.021,.064,t-y,.201,0x403b36,STEEL)
          for(const a of [y,t])m.box(x,a,.023,q-p,.074,.192,0x423832,STEEL)
          if(q-p>1.035)m.box(x,Y,.012,.046,t-y,.153,silver,STEEL)
          if(t-y>1.538)m.box(x,t-.578,.026,q-p,.054,.189,silver,STEEL)
          m.box(x,y-.086,.063,q-p+.126,.126,.371,0xc1b5a4,STONE)
        }else m.face(x,Y,.034,q-p,t-y,0x627377,GLASS)
      }
      const high=i>=33&&i<=58,height=high?E:W
      const B=i>=32&&i<=59?-3.635:-.138
      if(!aboveLanding(i))wall(u-.029,v+.029,-7.336,B,base,STONE,.213)
      wall(u-.039,v+.039,B,B< -3?B+.304:0,base,STONE,.253)
      if(B< -3)wall(u-.016,v+.016,B+.304,.005,brown)
      if(d){
        const x=d.t+u
        for(const [p,q] of strips(e))light(p+u,q+u,.133,2.746)
        wall(u-.033,v+.033,2.76,W,fired)
        if(near){
          m.box(0,2.893,.42,w+.19,.161,1.189,0x807568,STEEL)
          m.box(x,2.808,.606,d.w-.107,.025,.157,0xffe8bb,LIGHT)
          m.box(x,.002,.693,d.w+.589,.103,1.399,0xc1b9ae,STONE)
          m.box(x,3.325,.134,w-.087,.639,.11,ink,STEEL)
          gfx.poster.sign(m,'RCH',x,3.416,.203,1.074,.32,0,ink,0xffdc61)
          gfx.poster.sign(m,'J.R. Coutts Engineering Lecture Hall',x,3.177,.204,Math.min(w-.184,2.366),.11,0,ink,ivory)
          for(const s of [-1,1])m.box(x+s*.42,2.664,.164,.226,.107,.096,0x444346,STEEL)
        }
      }else if([26,30,61,65].includes(i)){
        const A=i===26||i===30?1:-1
        const ticks=(X< -10?[-19.55,-16.85,-14.17]:[-1.58,1.17,3.85,6.59]).map(x=>(x-X)*A).sort((a,b)=>a-b)
        let last=u
        for(const x of ticks){
          wall(last,x-.459,0,W,fired)
          wall(x-.459,x+.459,0,1.378,fired)
          light(x-.459,x+.459,1.378,3.804)
          wall(x-.459,x+.459,3.804,W,fired)
          last=x+.459
        }
        wall(last,v,0,W,fired)
      }else if(i===1||i===24||i===6||i===19||i===28||i===63){
        const width=Math.min(2.881,w-.554),x=width/2
        wall(u,-x,0,W);wall(x,v,0,W)
        wall(-x,x,0,.83);light(-x,x,.83,3.764);wall(-x,x,3.764,W)
      }else if(i===32||i===59){
        const a=i===32?1:-1,t=(15.807-X)*a
        wall(u,t,0,a>0?W:E);wall(t,v,0,a>0?E:W)
        wall(u,t,(a>0?W:E)-.13,a>0?W:E,flash,STEEL,.343)
        wall(t,v,(a>0?E:W)-.13,a>0?E:W,flash,STEEL,.343)
        return
      }else{
        wall(u-.025,v+.025,0,height,high?brown:fired)
        if(near&&i>=37&&i<=54){
          m.box(0,1.205,.121,.031,10.209,.023,0x473329,STEEL)
          if(i%3===0){
            m.box(0,.257,.171,.161,7.768,.178,0x674735,STEEL)
            m.box(0,.112,.271,.081,7.444,.05,0x4a362d,STEEL)
          }
        }
      }
      wall(u-.037,v+.037,height-.171,height,flash,STEEL,.361)
      if(near){
        wall(u-.021,v+.021,height-.395,height-.302,0x422f25,BRICK,.258)
        wall(u-.022,v+.022,height-.053,height+.038,0xc5b29d,STEEL,.393)
      }
    })
    for(const port of l.joints||[])if(port.edge===i){
      aperture(m,start,port,.491,2.562)
      aperture(g,glass,port,.491,2.562)
    }
  }
  m.frame(couttsOrigin[0],grade,couttsOrigin[1],couttsYaw,()=>{
    rooftop(m,near)
    if(!near)return
    for(const s of [-1,1]){
      marker(m,gfx,'RCH','Coutts Lecture Hall',-10.733,1.48,axis+s*19.062,s===1?0:pi)
      const z=axis+s*20.455
      for(const x of [-14.445,-12.802,-11.205])m.box(x,-.024,z,1.584,.134,2.844,0xc9c2ad,STONE)
      m.box(-24.107,3.282,axis+s*7.174,3.772,.361,2.558,brown,BRICK)
      m.box(-24.107,3.041,axis+s*7.174,3.791,.144,2.551,0xb1a997,STONE)
      m.box(-24.394,2.952,axis+s*7.174,1.338,.048,.173,0xffedc7,LIGHT)
    }
  })
}
