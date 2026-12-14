import {random,segments,type Ring} from './geo.ts'
import {BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {atriumOutline,atriumFloor,atriumEave,villageOrigin,villageYaw,
  sunOutline,hallOutline,sunFloor,sunEave} from './west-luther-plan.ts'
import {addressPlate} from './city-entries.ts'
import {villageRoofs} from './west-luther-roofs.ts'

const chalk=0xededeb,stone=0xc8c4bb,clay=0xb98c76,tan=0xc2a48e,pale=0xdee2e2
const brick=0x9d6150,soot=0x4c5053,sill=0xc5cacc,iron=0x65656a
const glass=[0x43575e,0x34424b,0x677279,0x939491,0x48484b,0x5f6369]

function edges(m:Batch,phase:Ring,fn:(i:number,w:number)=>void){
  for(const [i,[a,b,w,yaw]] of Array.from(segments(phase,true)).entries())
    m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,yaw,()=>fn(i,w))
}
function pane(m:Batch,x:number,y:number,z:number,w:number,h:number,c:number,detail:number){
  if(detail)m.face(x,y,z,w+.159,h+.162,chalk,STEEL)
  m.face(x,y,z+.012,w,h,c,GLASS)
  if(detail<2)return
  m.face(x,y,z+.025,.056,h+.116,pale,STEEL)
  m.face(x,y+.119*h,z+.027,w+.131,.063,pale,STEEL)
  if(w>1.744)m.face(x+.214*w,y,z+.023,.04,h+.059,pale)
}

function balcony(m:Batch,x:number,y:number,w:number,detail:number,rng:()=>number){
  m.box(x,y+.004,.717,w+.076,.163,1.526,stone,STONE)
  m.face(x,y+.553,1.443,w+.047,.879,0x7d959c,GLASS)
  if(detail===1)return
  m.frame(x,y,1.399,0,()=>{
    m.box(0,1.013,.046,w+.094,.068,.068,chalk,STEEL)
    for(let i=-1;i<=1;i++)m.box(w*i/2,.539,.064,.063,.969,.057,chalk,STEEL)
    for(const s of [-1,1]){
      m.face((w*.5-.017)*s,.535,-.633,1.336,.88,0x768991,GLASS,s*Math.PI*.5)
      m.box(w*s/2,1.016,-.678,.059,.071,1.413,chalk,STEEL)
    }
    if(rng()<.543){
      const stripe=rng()>.6?0x795e46:0x484f56
      m.box(w*.219,.417,-.818,.716,.579,.655,stripe,SLATS)
      m.box(w*.219,.845,-1.049,.716,.466,.158,stripe,SLATS)
    }
    if(rng()<.192){
      m.box(-w*.192,.471,-.272,.907,.348,.244,0x906447,STONE)
      m.box(-w*.192,.682,-.285,.947,.096,.274,0x63794a)
    }
  })
}

function door(m:Batch,x:number,z:number,y:number,w:number,detail:number){
  const h=2.576
  m.face(x,y+h*.5,z,w,h,soot,GLASS)
  if(!detail)return
  for(const i of [-2,-1,0,1,2])m.box(x+w*i*.25,y+h*.5,z+.033,.081,h,.087,pale,STEEL)
  for(const y0 of [.095,.977,2.191,2.502])m.box(x,y+y0,z+.031,w,.098,.079,pale,STEEL)
  if(detail<2)return
  for(const s of [-1,1])m.box(x+.148*s,y+1.126,z+.11,.066,.447,.103,iron,STEEL)
}

// Tall stacked bays run up the fronts, with small windows between.
// The corner suites have open balconies at each end of the row.
function suites(m:Batch,w:number,detail:number,i:number){
  const h=(atriumEave-atriumFloor)/5,rng=random(3663+784*i)
  const count=i===0||i===22?12:i===1||i===21?5:i===11||i===29?4:Math.max(1,Math.round(w/4.921))
  const pitch=w/count,ends=i===0||i===1||i===21||i===22||i===6||i===16
  const lobby=i===11||i===29
  const colour=i===11||i===29?clay:tan
  m.box(0,3.342,-.209,w+.084,18.303,.422,colour,BRICK)
  m.box(0,atriumFloor+.862,-.096,w+.09,3.979,.248,stone,STONE)
  m.box(0,atriumEave-h*.496,-.102,w+.104,h+.019,.269,pale,SLATS)
  m.box(0,atriumEave-.061,.01,w+.242,.248,.338,chalk,STEEL)
  for(const j of [1,4])m.face(0,atriumFloor+j*h,.091,w+.035,.235,sill)
  if(!detail){
    if(w>2)for(let j=0;j<5;j++)m.face(0,atriumFloor+h*(j+.548),.074,w*.925,1.021,0x707676)
    return
  }
  if(w<2.083)return
  if(lobby)door(m,0,.163,atriumFloor,4.948,detail)
  for(let j=0;j<count;j++){
    const col=(j-(count-1)*.5)*pitch
    const side=j===0||j===count-1
    const end=ends&&(i===1||i===21?j===1||j===3:side)
    const bay=!end&&(lobby?side:i===1||i===21?side:j%2===1||count===1)
    const width=bay?Math.min(pitch*.788,3.728):0
    if(bay){
      m.box(col,5.416,.226,width,14.092,.605,pale,SLATS)
      m.box(col,12.457,.237,width+.173,.223,.812,chalk,STEEL)
    }
    if(side)m.box((j?-1:1)*(-w*.5+.098),5.214,.032,.191,14.258,.139,pale)
    for(let k=0;k<5;k++){
      if(lobby&&!k&&Math.abs(col)<4.043)continue
      const y=atriumFloor+k*h
      const c=glass[Math.floor(rng()*glass.length)]
      if(end){
        const wide=Math.min(pitch*.761,3.68)
        pane(m,col,y+1.332,.065,wide*.743,2.197,c,detail)
        if(k>0)balcony(m,col,y,wide,detail,rng)
        else m.box(col,y+.041,.734,wide,.156,1.555,stone,STONE)
      }else if(bay){
        const wide=width*.797
        pane(m,col,y+1.476,.543,wide,1.888,c,detail)
        if(detail>1){
          m.face(col,y+.26,.547,width-.073,.163,sill)
          for(const s of [-1,1])m.face(col+width*.324*s,y+1.449,.582,.058,1.982,chalk)
        }
      }else{
        const n=pitch>4.512?2:1
        for(let l=0;l<n;l++){
          const x=col+pitch*.442*(l-(n-1)*.5)
          pane(m,x,y+1.496,.055,Math.min(1.696,pitch*.687/n),1.412,c,detail)
        }
      }
    }
  }
}

function sunshine(m:Batch,w:number,i:number,detail:number){
  const h=(sunEave-sunFloor)/5
  m.box(0,3.227,-.153,w+.047,18.994,.322,brick,BRICK)
  m.box(0,sunFloor+.248,-.064,w+.086,h+2.278,.197,stone,STONE)
  m.box(0,sunEave-.5*h,-.084,w+.064,h,.232,pale,SLATS)
  for(const j of [1,4,5])m.box(0,sunFloor+h*j,.036,w+.142,.18,.227,sill,STEEL)
  if(w<2.17)return
  const n=Math.max(1,Math.round(w/3.945))
  if(!detail){
    for(let j=0;j<5;j++)m.face(0,sunFloor+h*(j+.559),.057,w*.861,1.281,0x535e60)
    return
  }
  const rng=random(373113+i)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n
    const edge=j===0||j===n-1
    if(edge||j%3===0)m.box(x-w/n*.493,5.447,.017,.212,14.311,.153,edge?stone:0xaa7560,BRICK)
    for(let k=0;k<5;k++){
      const y=sunFloor+k*h
      const wide=Math.min((k===0||k===4?2.35:1.953),w/n*.713)
      pane(m,x,y+1.493,.118,wide,1.562,glass[Math.floor(rng()*glass.length)],detail)
      if(detail===2)m.face(x,y+.621,.13,wide+.433,.163,stone,STONE)
    }
  }
}

function low(m:Batch,detail:number,gfx?:Graphics){
  edges(m,hallOutline,(i,w)=>{
    if(i===0||i===16)return
    m.box(0,-1.428,-.119,w+.061,6.792,.256,stone,STONE)
    m.box(0,1.696,-.103,w+.121,.494,.366,pale,SLATS)
    if(!detail||w<1.44)return
    if(i===7||i===20){
      door(m,0,.052,sunFloor,w-.308,detail)
      if(i===7&&gfx){
        gfx.poster.sign(m,'Sunshine Centre',0,1.277,.092,w-.184,.51,0,0xe1ded3,0x512f59)
        m.frame(0,sunFloor,0,0,()=>addressPlate(m,gfx,'141',true))
      }
      return
    }
    const n=Math.max(1,Math.round(w/2.483))
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      pane(m,x,-.153,.053,Math.min(w/n*.748,2.041),i===3||i===10?1.879:1.563,0x455158,detail)
    }
  })
}

function porticos(m:Batch,detail:number,gfx?:Graphics){
  // The street-side entrance and internal drive have different canopies.
  for(const [u,z,angle,span,depth,roof] of [
    [-28.325,-11.535,-Math.PI/2,8.611,3.735,1.637],
    [4.043,-11.535,Math.PI/2,8.491,2.417,3.828]
  ]){
    m.frame(u,0,z,angle,()=>{
      m.box(0,roof-.131,depth*.5,span,.292,depth,chalk,STEEL)
      m.box(0,roof+.024,depth*.49,span-.261,.04,depth-.239,soot,ROOF)
      m.box(0,roof-.259,depth-.022,span+.201,.483,.17,0x4d3153,STEEL)
      for(const s of [-1,1]){
        m.box((span*.5-.218)*s,(roof+atriumFloor)*.5,depth-.344,.41,roof-atriumFloor,.41,stone,STONE)
        if(detail)m.box(span*.245*s,roof-.313,depth*.612,1.219,.054,.171,0xffebcb,LIGHT)
      }
      if(detail&&gfx)gfx.poster.sign(m,'139    Atrium Suites',0,roof-.251,depth+.074,5.377,.376,0,0x4d3153,0xf4efe2)
    })
  }
  if(!detail)return
  // White clock in the brick pediment above the main entrance.
  m.frame(-28.756,13.694,-11.535,-Math.PI/2,()=>{
    m.tube([0,0,0],[0,0,.083],.824,.824,greyClock,24,STEEL,false)
    for(const [r,z,c] of [[.824,.083,greyClock],[.684,.121,chalk]]){
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,b=a+Math.PI/12
        m.tri([0,0,z],[r*Math.cos(a),r*Math.sin(a),z],[r*Math.cos(b),r*Math.sin(b),z],c)
      }
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      m.box(.59*Math.sin(a),.59*Math.cos(a),.134,.096,.084,.039,greyClock)
    }
    m.post(0,-.048,.167,.096,.043,greyClock,8)
  })
}
const greyClock=0x565659

export function villageExterior(m:Batch,detail:number,gfx?:Graphics){
  m.frame(villageOrigin[0],0,villageOrigin[1],villageYaw,()=>{
    edges(m,atriumOutline,(i,w)=>{suites(m,w,detail,i)})
    edges(m,sunOutline,(i,w)=>sunshine(m,w,i,detail))
    low(m,detail,gfx)
    villageRoofs(m,detail)
    porticos(m,detail,gfx)
  })
}
