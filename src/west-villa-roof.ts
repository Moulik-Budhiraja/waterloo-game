import {BRICK,GLASS,ROOF,SHINGLE,WOOD,STEEL,type Batch,type V} from './mesh.ts'
import {local,type Pt} from './geo.ts'
import {inset,porchAt,rearBay,wing,windowDepth,type Villa} from './west-villa-plan.ts'

const slope=.665
const trim=0xf2ebdc,board=0xe3dac8,gutter=0xc7bca7,brick=0xb88969,tile=0xbf9472
const dark=0x71513e

// The three streets use a common pitch, with either a separate high
// cross gable, a low bay over the windows or a taller main house.
function roof(m:Batch,level:number,from:number,to:number,peak:number,half:number,color=tile,pitch=slope){
  const y=peak-half*pitch
  for(const s of [-1,1]){
    const x=s*half,a=s>0?from:to,b=s>0?to:from
    m.quad([0,peak,a],[0,peak,b],[x,y,b],[x,y,a],color,level?SHINGLE:ROOF)
    if(level<1)continue
    m.quad([0,peak-.016,b],[0,peak-.016,a],[x,y-.016,a],[x,y-.016,b],board,WOOD)
    m.box(x,y-.068,(from+to)*.5,.091,.161,to-from,trim,WOOD)
    if(level===2)m.box(x+s*.059,y-.075,(from+to)*.5,.091,.089,to-from+.037,gutter,STEEL)
    for(const z of [a,b]){
      const off=z===from?-.009:.009
      m.tube([0,peak-.063,z+off],[x,y-.063,z+off],.097,.097,trim,4,WOOD,false)
    }
  }
  if(level===2)m.box(0,peak+.009,(from+to)*.5,.122,.073,to-from+.051,color,ROOF)
}

function gable(m:Batch,level:number,from:number,to:number,peak:number,half:number,base:number,over=.351){
  const eave=peak-slope*half
  const low=base-2.71
  m.box(0,(low+eave)*.5,(from+to)*.5,half*2,eave-low,to-from,brick,BRICK)
  for(const side of [-1,1]){
    const z=side<0?from:to
    const u=side*half
    m.tri([-u,eave,z],[u,eave,z],[0,peak,z],board,WOOD)
    if(level){
      m.box(0,eave+.032,z,2*half,.12,.098,trim,WOOD)
      if(level===2)for(let y=eave+.173;y<peak-.28;y+=.168)
        m.face(0,y,z+.006*side,2*(peak-y-.013)/slope,.011,gutter,WOOD,side<0?Math.PI:0)
    }
  }
  roof(m,level,from-over,to+over,peak,half+over)
}

// Each garage pair has a small boxed ventilator at the ridge.
function vent(m:Batch,level:number,peak:number){
  m.box(0,peak+.006,0,.666,1.284,1.139,trim,WOOD)
  if(level===2){
    for(let j=0;j<4;j++)for(const s of [-1,1]){
      m.box(0,peak+.2+j*.088,s*.573,.536,.021,.033,dark,STEEL)
      m.box(s*.337,peak+.2+j*.088,0,.038,.021,1.061,dark,STEEL)
    }
  }
  roof(m,level?1:0,-.719,.719,peak+.849,.441,tile,.591)
}

function bay(m:Batch,t:Villa,level:number){
  const v=-windowDepth,w=wing,d=1.068,h=t.ridge-3.172
  const levelY=(x:number,z:number)=>Math.min(t.ridge-1.104-Math.abs(x)*.206,
    t.ridge-3.432+(z+9.381)*.666,t.ridge+1.573-Math.abs(x)*slope)
  for(const side of [-1,1]){
    // Brick returns on the two forty-five degree window bays.
    const a=side*w,b=side*(w-d)
    const outline:V[]=[[a,levelY(w,-t.depth),-t.depth],[a,levelY(w,v+d),v+d],[b,levelY(b,v),v],[0,levelY(0,v),v]]
    for(let i=0;i<3;i++){
      const p=outline[i],q=outline[i+1]
      const from=side>0?p:q,to=side>0?q:p
      m.quad([from[0],t.base-.89,from[2]],[to[0],t.base-.89,to[2]],to,from,brick,BRICK)
    }
    if(level)m.box((b+side*4.18)*.5,h-.048,v,Math.abs(b)-4.18,.131,.187,trim,WOOD)
  }
  // Shallow intersecting planes over the projecting side windows.
  for(const s of [-1,1]){
    const slope=(i:number,j:number):V=>[i*s,levelY(i,j),j]
    const ticks=[0,2.69,4.41,5.729,6.488,7.536]
    const layers=[-9.3,-8.177,-7.372,-5.777,-4.369,-2.583]
    for(let i=0;i+1<ticks.length;i++)for(let j=0;j+1<layers.length;j++){
      const [x,u]=[ticks[i],ticks[i+1]],z=layers[j],v=layers[j+1]
      const A=slope(x,z),B=slope(x,v),C=slope(u,v),D=slope(u,z)
      if(s>0)m.quad(A,B,C,D,tile,ROOF)
      else m.quad(D,C,B,A,tile,ROOF)
    }
  }
  if(level){
    const h=levelY(4,-9.3)
    m.box(0,h-.069,-9.31,15.157,.148,.102,trim,WOOD)
    m.box(0,h-.061,-8.964,15.097,.096,.638,board,WOOD)
  }
}

function dormer(m:Batch,t:Villa,x:number,side:number,level:number){
  const tall=t.style==='tall'
  const end=side>0?t.right-x<8.7&&x>0:t.left-x> -8.7&&x<0
  const peak=t.ridge-(tall?(t.id===156065012?2.047:1.806):t.style==='cross'?.209:.362)
  const offset=tall?(end?6.264:6.849):8.838
  const start=tall?(t.id===156065012?-6.917:-6.393):-3.971
  const pitch=tall?.371:.617,half=tall?.913:.881
  const low=t.ridge+start*slope-.21,h=peak-pitch*half
  m.frame(x+side*offset,0,0,0,()=>{
    m.box(0,(h+low)*.5,(start-.231)*.5,2*half,h-low,-start-.231,board,WOOD)
    m.tri([half,h,start],[-half,h,start],[0,peak,start],trim,WOOD)
    roof(m,level?1:0,start-.211,-.073,peak,half+.134,tile,pitch)
    if(!level)return
    const y=h-.782
    m.face(0,y,start-.015,1.147,1.298,trim,WOOD,Math.PI)
    m.face(0,y,start-.024,.991,1.101,0x45545c,GLASS,Math.PI)
    m.face(0,y,start-.026,.991,.05,trim,WOOD,Math.PI)
    m.face(0,y,start-.028,.043,1.101,trim,WOOD,Math.PI)
    m.box(0,y-.629,start-.064,1.147,.079,.173,trim,WOOD)
  })
}
export function rowRoofs(m:Batch,t:Villa,level:number){
  const {left,right,depth,base,ridge}=t
  const tall=t.style==='tall',cross=t.style==='cross'
  m.frame(0,0,0,Math.PI/2,()=>gable(m,level,left+inset,right-inset,ridge,depth,base,inset))
  for(const b of t.bays){
    const {raised,deck,x,depth:rear,half}=rearBay(t,b)
    m.frame(b.x,0,0,0,()=>{
      if(!tall)bay(m,t,level)
      if(cross)gable(m,level,-7.42,.232,ridge+1.628,7.132,base)
      gable(m,level,-b.depth,tall?-2.44:-.14,b.peak,b.w,base)
      m.frame(0,0,-b.depth+.557,0,()=>vent(m,level,b.peak))
      if(level===2)for(const s of [-1,1]){
        m.box(s*.554,b.peak-.263,-b.depth+2.347,.296,.227,.371,dark,STEEL)
        m.post(s*.348,b.peak-.232,-b.depth+3.084,.187,.083,dark,7)
      }
      if(!deck)m.frame(x-b.x,0,0,0,()=>gable(m,level,tall?2.61:.273,rear,b.rearPeak,half,base))
    })
    if(raised)m.frame(b.x,0,0,0,()=>{
      const p=ridge+1.742
      gable(m,level,.044,5.598,p,7.014,base)
      m.box(0,p-.06,4.976,1.216,.912,1.434,trim,WOOD)
      if(level>0)for(const s of [-1,1])for(let j=0;j<3;j++)
        m.face(0,p+.056+j*.091,4.976+s*.729,1.013,.032,dark,STEEL,s<0?Math.PI:0)
      roof(m,level?1:0,4.034,5.904,p+.642,.806,tile,.391)
    })
    if(deck){
      // The four corner suites have a roof terrace above the sunroom.
      const peak=ridge-(b.x>0?.226:.956)
      m.frame(x,0,0,0,()=>gable(m,level,.342,6.482,peak,5.182,base))
      m.box(x,base+1.007,rear-1.449,2*half,3.727,2.898,board,WOOD)
      m.box(x,base+2.903,rear-1.413,2*half+.14,.206,3.025,trim,WOOD)
      m.box(x,base+3.481,rear-1.119,.105,1.92,2.261,gutter,WOOD)
    }
    for(const s of [-1,1])dormer(m,t,b.x,s,level)
    for(const s of [-1,1])m.frame(b.x+porchAt(t,b)*s,0,0,0,()=>{
      const h=base+3.541
      roof(m,level,-depth-1.19,-depth+1.706,h,1.377)
      m.tri([1.302,h-1.302*slope,-depth-1.039],[-1.302,h-1.302*slope,-depth-1.039],[0,h,-depth-1.039],board,WOOD)
    })
  }
}

// Keep a solid closure where two rows step down or follow a bend.
export function rowReturn(m:Batch,t:Villa,next:Villa,level:number){
  const dz=t.style==='tall'?0:.876
  m.frame(0,0,dz,Math.PI/2,()=>gable(m,level?1:0,t.right-1.42,t.right+1.614,
    t.ridge-.772,t.depth-dz-.321,t.base,.083))
  const lower=Math.min(t.base,next.base)-1.23,upper=Math.min(t.base,next.base)+2.67
  const pt=(x:number,z:number,y:number):V=>[x,y,z]
  const top:V[]=[]
  for(const side of [-1,1]){
    const [x,z]=next.point(next.left+.816,next.depth*side)
    const p:Pt=[t.right-.816,t.depth*side],q=local(0,0,-t.yaw,x-t.x,z-t.z)
    const a=side>0?p:q,b=side>0?q:p
    m.quad(pt(...a,lower),pt(...b,lower),pt(...b,upper),pt(...a,upper),brick,BRICK)
    top.push(pt(...a,upper),pt(...b,upper))
  }
  m.quad(top[0],top[1],top[2],top[3],tile,ROOF)
}
