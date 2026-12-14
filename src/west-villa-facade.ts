import {BRICK,GLASS,LIGHT,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import {porchAt,rearBay,wing,windowDepth,type Villa,type Bay,inset} from './west-villa-plan.ts'
import {rowRoofs,rowReturn} from './west-villa-roof.ts'

const paint=0xf4f0e7,trim=0xfffbf1,stone=0xb6a999,shade=0x816f60
const cedar=0x938877,iron=0x505052,light=0xede7d5
const panes=[0x4d5354,0x46565b,0x55554d,0x3d5053,0x586163]
const doors=[0x493d38,0x4d5d52,0x372e31,0xeee6db,0x474d5d]

function casing(m:Batch,width:number,height:number,key:number,detail:number,n=3){
  m.face(0,0,.018,width+.102,height+.138,shade)
  m.face(0,0,.024,width+.078,height+.09,trim)
  m.face(0,0,.033,width-.062,height-.064,panes[key%panes.length],GLASS)
  if(detail<2)return
  for(let i=1;i<n;i++)m.face(width*(i/n-.5),0,.048,.021,height,paint)
  for(const side of [-1,0,1])m.face(0,height*side*.233,.049,width,side?.019:.057,paint)
  m.box(0,-height*.5-.052,.061,width+.227,.118,.225,0xb89176,BRICK)
}

function garage(m:Batch,b:Bay,base:number,detail:number){
  const w=b.w*.82,head=b.peak-base-.665*b.w
  m.box(0,(head+2.31)*.5,.073,b.w*2+.026,head-2.244,.188,paint,WOOD)
  for(const side of [-1,1]){
    const x=side*b.w*.484
    m.face(x,1.092,.021,w+.191,2.352,shade)
    m.face(x,1.101,.026,w+.145,2.329,trim)
    m.face(x,1.104,.039,w,2.293,0xe3ded4)
    if(detail===2){
      for(let j=0;j<4;j++){
        const y=.253+j*.578
        m.face(x,y,.047,w-.196,.429,paint)
        for(let i=1;i<4;i++)m.face(x+w*(i-2)*.24,y,.049,.057,.459,0xe2dbcf)
      }
      m.face(x,1.082,.053,.213,.037,iron)
      m.box(x,2.27,.056,w,.091,.085,trim,WOOD)
      // Round downpipe with a kick out onto the apron.
      const u=side*(b.w+.057)
      m.post(u,.218,-.169,2.387,.058,paint,6)
      m.tube([u,.219,-.169],[u,.057,.054],.058,.06,paint,6,WOOD,false)
    }
  }
  if(detail===2){
    m.box(0,2.792,.096,.364,.19,.222,iron,STEEL)
    m.face(0,2.778,.216,.318,.121,light,LIGHT)
  }
}

function porch(m:Batch,key:number,detail:number,width:number){
  m.box(0,.004,.569,width,.249,1.184,stone,STONE)
  m.face(0,1.215,.021,1.25,2.311,trim)
  m.face(0,1.211,.027,1.078,2.155,doors[key%doors.length],WOOD)
  m.face(0,1.664,.038,.746,.848,trim)
  m.face(0,1.661,.049,.668,.733,panes[key%panes.length],GLASS)
  m.box(0,2.557,.535,width+.375,.193,1.239,trim,WOOD)
  for(const s of [-1,1]){
    const x=s*(width-.131)*.5
    m.box(x,1.32,.94,.126,2.474,.126,paint,WOOD)
    if(detail<2)continue
    m.box(x,.506,.94,.264,.817,.257,0xab7b62,BRICK)
    m.box(x,.912,.94,.292,.056,.295,stone,STONE)
    m.face(s*.126,1.665,.051,.024,.742,paint)
    m.face(s*.212,.708,.038,.357,.76,0x605a4f,WOOD)
    m.face(0,1.67+.112*s,.05,.686,.021,paint)
  }
  if(detail===2)m.box(.429,.988,.081,.073,.225,.099,0xc7a877,STEEL)
}

function frontWindows(m:Batch,t:Villa,b:Bay,s:number,detail:number,k:number){
  if(t.style==='tall')return
  const x=(b.w+wing-1.068)*.5,span=wing-b.w-1.234
  m.frame(s*x,1.55,-windowDepth,Math.PI,()=>casing(m,span,1.526,k,detail,4))
  const a=Math.atan2(s*1.047,-1.068)
  m.frame(s*(wing-.534),1.55,-windowDepth+.534,a,()=>casing(m,1.111,1.526,k,detail))
  m.frame(s*wing,1.55,-windowDepth+1.842,s*Math.PI*.5,()=>casing(m,1.25,1.526,k,detail))
  // Diagonal laths form the narrow trellis against the porch end of
  // the angled bay, immediately behind the clipped hedge.
  if(detail===2){
    const z=-windowDepth-.073
    for(const side of [-1,1])for(let j=0;j<11;j++){
      const a=.291+j*.218,x=b.w+.097
      m.tube([s*x,a,z],[s*(x+.517),a+.516*side,z],.017,.017,trim,4,WOOD,false)
    }
  }
}

function terrace(m:Batch,half:number,detail:number){
  const railing=(width:number)=>{
    m.box(0,.947,0,width+.081,.078,.102,iron,STEEL)
    m.box(0,.089,0,width,.079,.084,iron,STEEL)
    const n=detail===2?Math.ceil(width/.139):Math.ceil(width/.278)
    for(let i=0;i<=n;i++)m.face(width*(i/n-.5),.501,.029,
      i===0||i===n?.076:detail===2?.033:.064,.874,iron,STEEL)
  }
  railing(2*half)
  for(const s of [-1,1])m.frame(s*half,0,-1.171,s*Math.PI*.5,()=>railing(2.342))
  if(detail<2)return
  for(let i=0;i<11;i++)m.box(0,.857,-i*.209,.119,1.709,.159,cedar,WOOD)
  for(const y of [.18,1.647,1.928])m.box(0,y,-1.087,.141,.092,2.382,cedar,WOOD)
  for(const s of [-1,1])for(let i=0;i<12;i++){
    const v=-i*.184
    m.tube([0,1.682,v],[0,1.916,v-.176*s],.018,.018,paint,4,WOOD,false)
  }
}

function rearWindows(m:Batch,t:Villa,b:Bay,detail:number,k:number){
  const {raised,deck,x,depth,half}=rearBay(t,b)
  for(const s of [-1,1]){
    m.frame(x+s*half*.5,1.391,depth,0,()=>casing(m,half-.283,1.937,k+1,detail,6))
    if(deck){
      m.frame(x+s*1.537,4.113,6.482,0,()=>casing(m,2.044,1.984,k+2,detail,3))
    }else if(raised){
      m.frame(b.x+s*4.518,1.483,5.598,0,()=>casing(m,1.179,1.574,k+1,detail))
    }
    const offset=t.style==='tall'?5.431:8.938
    m.frame(b.x+s*offset,1.481,t.depth,0,()=>casing(m,1.805,1.469,k,detail))
  }
  if(deck)m.frame(x,3.018,depth,0,()=>terrace(m,half,detail))
  else{
    m.face(x,2.574,depth+.033,2*half,.199,paint,WOOD)
    if(detail===2)m.box(x,3.576,depth+.054,.564,.389,.148,shade,WOOD)
  }
}

function front(m:Batch,t:Villa,b:Bay,detail:number){
  const key=Math.abs(t.id+Math.round(b.x))
  if(detail>0)m.frame(0,0,-b.depth,Math.PI,()=>garage(m,b,t.base,detail))
  else m.face(0,1.125,-b.depth-.083,b.w*1.794,2.236,paint,0,Math.PI)
  if(!detail)return
  const p=porchAt(t,b)
  for(const s of [-1,1]){
    frontWindows(m,t,b,s,detail,key)
    const side=Math.min(2.057,2*(p-b.w-.072))
    m.frame(s*p,0,-t.depth,Math.PI,()=>porch(m,key+s,detail,side))
  }
}

export function villaExterior(m:Batch,rows:Villa[],detail:number){
  for(const [i,t] of rows.entries())m.frame(t.x,0,t.z,t.yaw,()=>{
    rowRoofs(m,t,detail)
    if(i<rows.length-1)rowReturn(m,t,rows[i+1],detail)
    m.frame(0,t.base,0,0,()=>{
      for(const b of t.bays){
        m.frame(b.x,0,0,0,()=>front(m,t,b,detail))
        if(detail>0)rearWindows(m,t,b,detail,t.id)
      }
      if(!detail)return
      for(const s of [-1,1]){
        if(s<0?i>0:i<rows.length-1)continue
        const x=s<0?t.left+inset:t.right-inset
        m.frame(x,0,0,s*Math.PI*.5,()=>{
          for(const dir of [-1,1])m.frame(t.depth*.449*dir,1.522,0,0,()=>casing(m,1.299,1.381,t.id,detail))
          m.frame(0,t.style==='tall'?4.775:4.063,0,0,()=>casing(m,1.326,1.037,t.id+1,detail))
        })
      }
    })
  })
}
