import {front,moving,station} from './things/furniture-interactions/fronts.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {local,type Pt,type Ring} from './geo.ts'
import {LIGHT,PANEL,STEEL,STONE,WOOD} from './mesh.ts'
import {cream,half,pi,trim,iron} from './west-shell.ts'
import {cup} from './furniture.ts'
import {locked,partition,staffCounter} from './west-college.ts'
import {panelLights,writingBoard,notice,softSeat} from './west-furnish.ts'
import {projector} from './west-grebel-rooms.ts'
import {gAcademic as wing} from './west-grebel-plan.ts'
import type {Room} from './room.ts'

const beige=0xc3b298,maple=0xa97140,board=0x824b30
function executive(r:Room,p:Pt,a:number,raised=0){
  r.prop('swivel',...p,a,raised)
  r.block(...p,.473,.468,a,.921,false)
  if(r.rnd()<.109)r.patron('study',...p,a)
  else r.seat(...p,a)
}

// The seminar table follows the curved south glazing. Offset the
// chairs on the ellipse's outward normals, with even spacing by arc.
export function oval(r:Room,x:number,z:number,w:number,d:number,n:number,raised=0){
  const m=r.m,outline:Ring=[]
  const at=(t:number):Pt=>[x+w*.5*Math.cos(t),z+d*.5*Math.sin(t)]
  const length=[0]
  for(let i=0;i<=96;i++){
    const p=at(i*pi/48)
    if(i%3===0&&i<96)outline.push(p)
    if(i>0){
      const q=at((i-1)*pi/48)
      length.push(length[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))
    }
  }
  m.slab(outline,.769,board,WOOD)
  m.slab(outline,.708,board,WOOD,[],true)
  for(let i=0;i<outline.length;i++){
    const [a,b]=outline[i],[c,d1]=outline[(i+1)%outline.length]
    m.quad([a,.707,b],[a,.769,b],[c,.769,d1],[c,.707,d1],0x59361e,WOOD)
    if(i%2===0){
      const q=at((i+2)*pi/16)
      r.wall([a,b],q,.034,.765,false)
    }
  }
  for(const k of [-1,1])for(const j of [-1,1])
    m.box(x+k*w*.247,.361,z+j*d*.252,.136,.722,.134,board,WOOD)
  for(let i=0;i<n;i++){
    const u=(i+.5)*length[96]/n,j=length.findIndex(q=>q>=u)
    const t=(j-1+(u-length[j-1])/(length[j]-length[j-1]))*pi/48
    const a=Math.atan2(-Math.cos(t)/w,-Math.sin(t)/d)
    executive(r,local(...at(t),a,0,-.278),a,raised)
  }
}

export function squareTable(r:Room,x:number,z:number,w:number,d:number,nx:number,nz:number,raised=0){
  const {m}=r
  for(const k of [-1,1])for(const a of [0,half]){
    const horizontal=a===0,len=horizontal?w:d-1.292
    const p=local(x,z,a,0,k*((horizontal?d:w)*.5-.322))
    const n=horizontal?nx:nz
    const parts=Math.ceil(n/2)
    for(let j=0;j<parts;j++){
      const q=local(...p,a,len*((j+.5)/parts-.5),0)
      m.frame(q[0],0,q[1],a,()=>{
        m.box(0,.741,0,len/parts-.012,.056,.644,0x695347,WOOD)
        for(const s of [-1,1]){
          const u=s*(len/parts*.5-.136)
          m.box(u,.361,0,.049,.714,.057,trim,STEEL)
          m.box(u,.045,0,.065,.048,.576,trim,STEEL)
          for(const t of [-1,1])m.post(u,0,t*.264,.029,.046,iron,6)
        }
      })
    }
    r.block(...p,len,.649,a,.769,false)
    const spacing=((horizontal?w:d)-.265)/n
    for(let i=0;i<n;i++)executive(r,local(...p,a,(i-(n-1)*.5)*spacing,k*.614),a+(k>0?pi:0),raised)
  }
}

export function kitchenette(r:Room,x:number,z:number,a:number,w:number,coffee=false){
  const {m}=r,n=Math.round(w/.535)
  m.frame(x,0,z,a,()=>{
    m.box(0,.424,-.299,w,.844,.05,0x865333,WOOD)
    m.box(0,.883,.017,w+.077,.095,.714,0x494442,STONE)
    m.box(0,1.986,-.309,w,.744,.05,0x835336,WOOD)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*w
      for(const k of [0,1]){
        const v=k?.053:.331
        const side=j%2?-1:1,depth=k?.32:.60,mid=v-depth/2-.019
        for(const edge of [-1,1])m.box(u+edge*(w/n-.018)/2,k?1.986:.424,mid,.017,k?.744:.844,depth,maple,WOOD)
        for(const y of k?[1.628,1.977,2.34]:[.021,.41,.828])m.box(u,y,mid,w/n-.03,.027,depth,maple,WOOD)
        const leaf=moving(r,m,()=>{
          m.box(u,k?1.986:.47,v,w/n-.019,.711,.031,maple,WOOD)
          m.box(u+(j%2?.066-w/n*.5:w/n*.5-.066),k?1.771:.696,v+.037,.017,.136,.039,trim,STEEL)
        })
        front(r,'cupboard',...local(x,z,a,u,v),a,w/n-.019,side,k?1.771:.696,leaf)
      }
    }
    const tap=-w*.198
    m.box(tap,.933,.057,.688,.019,.538,0x878d8b,STEEL)
    m.box(tap,.945,.067,.596,.008,.439,0x51555a,STEEL)
    m.tube([tap,.944,-.211],[tap,1.218,-.211],.021,.021,trim,8,STEEL)
    m.tube([tap,1.218,-.211],[tap,1.195,.044],.023,.021,trim,8,STEEL)
    const basin=station(r,'sink',r.world(...local(x,z,a,tap,0)),r.yaw+a,1.105)
    basin.dishes=coffee
    m.tube([tap,.978,-.211],[tap+.14,1.105,.25],.016,.019,trim,8,STEEL)
    const lever=moving(r,m,()=>m.box(tap+.14,1.105,.25,.079,.029,.046,trim,STEEL))
    const first=m.kinds.length
    m.tube([tap,.951,.044],[tap,1.186,.044],.013,.009,0x87d9fa,8,LIGHT)
    m.post(tap,.95,.044,.009,.048,0x87d9fa,10)
    const heights=m.positions.slice(first*3).filter((_,i)=>i%3===1)
    for(let i=0;i<heights.length;i++)m.positions[3*(first+i)+1]=.934
    basin.paint=state=>{
      lever(local(x,z,a,tap+.14,.25),state.on?.68:0)
      const pos=r.body?.getAttribute('position')
      if(!pos)return
      heights.forEach((y,i)=>pos.setY(first+i,state.on&&state.power?y:.934))
      pos.needsUpdate=true
    }
    if(coffee){
      for(const k of [-1,1]){
        const u=w*.221+.177*k
        m.box(u,.963,.103,.291,.071,.437,iron)
        m.post(u,.992,.05,.421,.117,0xbcbebb,12,.132,STEEL)
        m.post(u,1.411,.05,.068,.145,iron,12)
        m.box(u,1.149,.173,.062,.149,.136,iron)
        m.box(u,1.206,.251,.043,.083,.05,k>0?0xaa4334:iron)
      }
    }else{
      m.box(.253*w,1.112,.046,.625,.367,.422,trim,STEEL)
      m.box(.253*w,1.13,.265,.536,.273,.041,iron)
      m.box(.253*w+.204,1.191,.289,.079,.047,.017,0xacd684,LIGHT)
    }
  })
  r.block(x,z,w,.715,a,.931,true)
  r.barriers.box(...r.world(...local(x,z,a,0,-.146)),w,.376,a+r.yaw,r.y+1.614,.744,true,r.l)
  for(const k of [-1,0,1]){
    const [u,v]=local(x,z,a,.142*k,.161)
    cup(m,u,.931,v)
  }
  if(coffee)r.counter(boardText('city.counter.pour-coffee'),...local(x,z,a,.561,.696),'coffee')
}

function conference(r:Room){
  const {m}=r
  r.divider(22.412,12.037,6.899,pi,beige,-1.997,false,r.h,'2201')
  partition(r,[25.859,12.037],[25.859,24.988],beige)
  r.divider(33.131,12.037,14.559,pi,beige,6.088,false,r.h,'2202')
  partition(r,[28.121,12.037],[28.121,15.479],beige)
  partition(r,[28.121,15.479],[40.411,15.479],beige)
  for(const x of [30.476,37.562])locked(r,x,11.931,pi,'Washroom')
  locked(r,33.841,11.931,pi,'Accessible')
  r.carpet(22.693,17.933,6.184,11.681,0x827667)
  r.carpet(27.031,13.768,2.102,3.429,0x827667)
  r.carpet(33.157,20.221,14.366,9.298,0x928572)
  // Henry Paetkau Seminar Room and Schlegel Community Education Room.
  // Seating and screening directions match the published room photos.
  oval(r,22.364,17.529,3.526,5.461,18)
  projector(r,[22.651,24.793],pi,2.322,[24.731,22.743])
  m.box(22.347,r.h-.079,17.562,2.996,.161,7.486,0x704938,WOOD)
  for(const k of [-1,1])for(let j=0;j<5;j++)
    m.post(22.347+k*1.067,r.h-.204,14.925+1.326*j,.056,.104,0xfff0ce,9,.118,LIGHT)
  for(const k of [-1,1])m.box(25.719,1.582,17.924+k*.737,.067,1.321,1.471,board,WOOD)
  panelLights(r,22.368,18.147,2,4,4.978,2.742)
  r.zone('Henry Paetkau Seminar Room',22.512,18.525,6.625,12.742)
  squareTable(r,33.121,20.381,10.019,4.699,13,7)
  kitchenette(r,31.647,15.943,0,4.418)
  writingBoard(r,37.601,15.619,3.164,0)
  projector(r,[40.206,20.133],-half,2.886,[38.975,16.969])
  panelLights(r,33.224,20.206,4,3,3.378,3.218)
  r.zone('Schlegel Community Education Room',33.121,20.167,14.278,9.269)
}

function reception(r:Room){
  const {m}=r
  r.divider(29.529,-1.678,7.374,pi,beige,-1.269,true,r.h,'Office')
  partition(r,[25.842,-1.678],[25.842,7.106],beige)
  partition(r,[33.216,-1.678],[33.216,7.106],beige)
  partition(r,[25.842,7.106],[27.439,7.106],beige)
  partition(r,[31.342,7.106],[33.216,7.106],beige)
  r.divider(29.516,3.637,7.351,pi,beige,-2.202,false,r.h,'Reception')
  partition(r,[29.584,-1.678],[29.584,3.637])
  partition(r,[25.842,1.117],[29.584,1.117])
  locked(r,29.689,2.432,half,'Recruitment')
  locked(r,29.689,-.364,half,'Copier')
  staffCounter(r,29.389,6.658,0,3.697,'Reception')
  r.zone('Reception',29.453,8.236,5.344,2.046)
  partition(r,[33.216,3.825],[38.783,3.825],beige)
  partition(r,[38.783,3.825],[38.783,-1.746],beige)
  partition(r,[38.783,-1.746],[33.216,-1.746],beige)
  partition(r,[33.216,3.825],[33.216,6.633],beige)
  partition(r,[33.216,6.633],[38.401,6.633],beige)
  for(const v of [-.415,2.364])locked(r,38.904,v,half,'Washroom')
  m.box(35.753,1.327,6.883,4.873,2.631,.445,0x71432b,WOOD)
  r.block(35.753,6.883,4.875,.447,0,2.631)
  m.box(35.753,1.524,7.117,4.664,1.736,.085,0xe8e5d9,PANEL)
  for(let i=0;i<5;i++){
    const u=33.984+i*.873
    m.box(u,1.56,7.206,.672,.939,.139,0x5c412f,WOOD)
    m.face(u,1.56,7.288,.557,.825,[0xe7d4b8,0x95856f,0x6d97a2,0xb18955,0xac8174][i])
  }
  m.box(35.753,.85,7.242,4.754,.081,.381,board,WOOD)
  r.carpet(40.094,9.539,3.415,4.138,0x4e5052)
  r.label('EXIT',41.707,2.729,9.582,.927,.272,-half,0x236444)
  panelLights(r,30.095,9.556,7,1,3.447,0)
  panelLights(r,24.469,3.177,1,3,0,2.642)
  panelLights(r,29.326,2.469,2,2,3.311,4.828)
  r.plant(26.431,7.737)
  r.plant(38.117,7.786)
  notice(r,25.671,2.037,2.496,-half,'Grebel events')
}

export function grebelLobby(r:Room){
  conference(r)
  reception(r)
}

// The gallery uses original stitched diamond patterns on the same warm
// frames seen beyond reception and alongside the academic offices.
export function hanging(r:Room,p:Pt,a:number,w:number,h:number,colour:number){
  const m=r.m,s=Math.min(w/5,h/4)
  m.frame(p[0],1.569,p[1],a,()=>{
    m.box(0,0,0,w+.129,h+.131,.063,0x453729,WOOD)
    m.face(0,0,.035,w+.074,h+.075,0xf4e8cf)
    m.face(0,0,.038,w,h,colour)
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const x=s*(i-2),y=s*(j-1.5),c=[0xf0ca79,0xd46b42,0x92a586,0x763231,0x236775][(i+3*j)%5]
      const k=s*.481
      m.quad([x-k,y,.04],[x,y-k,.04],[x+k,y,.04],[x,y+k,.04],c)
      m.tri([x-k*.681,y,.042],[x,y-k*.687,.042],[x+k*.681,y,.042],colour)
      m.tri([x-k*.514,y,.042],[x+k*.514,y,.042],[x,y+k*.497,.042],cream)
    }
  })
}

function offices(r:Room){
  // Along and across are local to the diagonal academic block.
  const a=pi/4
  const sides=[{v:5.189,k:1,edges:[0,3.412,7.156,10.914,14.821,18.934,22.781,25.929]},
    {v:7.548,k:-1,edges:[0,3.268,6.014,9.694,13.496,17.37,21.081,25.929]}]
  for(const {v,k,edges} of sides){
    partition(r,wing(0,v),wing(0,k>0?0:14.786))
    for(let i=1;i<edges.length;i++){
      const left=edges[i-1],right=edges[i],w=right-left,x=left+w*.5
      partition(r,wing(right,v),wing(right,k>0?0:14.786))
      if(i===3&&k<0){
        r.divider(...wing(x,v),w,pi+a,beige,-.57,true,r.h,'PACS')
        r.prop('workstation',...wing(x,12.883),pi+a,0,.84)
        r.block(...wing(x,12.883),1.143,1.338,a,1.195)
        r.zone('Peace and Conflict Studies',...wing(x,10.833),w,6.623,a)
        hanging(r,wing(9.548,10.751),a-half,1.838,1.321,0x5c2843)
      }else{
        partition(r,wing(left,v),wing(right,v),beige)
        locked(r,...wing(x-.45*k,v+.123*k),a+(k<0?pi:0),'')
        if(i%3===1)hanging(r,wing(x+.653*k,v+.161*k),a+(k<0?pi:0),.823,.852,0x58212c)
        r.prop('workstation',...wing(x,k>0?1.297:13.462),a+(k>0?0:pi),0,.84)
      }
    }
  }
  partition(r,wing(27.915,0),wing(27.915,14.775))
  locked(r,...wing(27.804,4.023),a-half,'')
  locked(r,...wing(27.804,9.473),a-half,'')
  partition(r,wing(24.969,14.775),wing(31.417,14.775))
  locked(r,...wing(26.934,14.654),a+pi,'Stairs')
  r.zone('Academic offices',...wing(13.714,6.337),27.354,2.329,a)
  for(let i=0;i<9;i++){
    const [x,z]=wing(1.81+i*3.083,6.382)
    r.m.box(x,r.h-.049,z,1.378,.087,.524,0xfff8dd,LIGHT,a)
  }
  r.plant(...wing(.573,7.081))
}

function atrium(r:Room){
  const {m}=r
  r.zone('John E. Toews Atrium',25.487,-9.476,13.076,10.828)
  r.zone('Common Ground Coffee Bar',20.984,-3.485,4.133,4.587)
  const copper=0x975632,brass=0xb59b57
  // Suspended copper hoop and open brass tubes above the low seating.
  m.frame(25.843,5.856,-12.749,0,()=>{
    const p=(t:number):[number,number,number]=>[Math.sin(t)*1.069,Math.cos(t)*1.069,0]
    for(let i=0;i<48;i++)m.tube(p(i*pi/24),p((i+1)*pi/24),.019,.019,copper,6,STEEL,false)
    for(const k of [-1,1])m.post(.27*k,1.037,0,2.752,.006,iron,5)
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      if(i*i+j*j>11||i*j&&Math.abs(i+j)%2)continue
      const x=.232*i,y=.237*j,l=!i&&!j?1.616:.358+.346*Math.cos((i*i+j*j)*.084)
      const c=(i+j)%2?brass:copper
      const offset=(i+j)*.062
      m.box(x,y,offset,.073,l,.062,c,STEEL)
      m.box(x,y+.046,offset+.056,l,.072,.056,c,STEEL)
      m.box(x,y,offset,.052,.055,l*.794,brass,STEEL)
    }
  })
  for(const [x,z,a] of [[22.822,-11.282,-pi/4],[27.963,-12.444,pi/4]]){
    for(const k of [-1,1])softSeat(r,...local(x,z,a,k*1.146,.042),a-k*1.076,k<0?0x863b31:0x533735)
    softSeat(r,...local(x,z,a,0,-.972),a,0x85332e)
    m.post(x,.359,z,.081,.453,0x6c4735,12,.458,WOOD)
    m.post(x,.047,z,.318,.086,iron,8,.093,STEEL)
    m.post(x,.001,z,.047,.351,iron,12,.333,STEEL)
    r.block(x,z,.813,.821,0,.427,false)
  }
  for(const p of [[25.145,-14.894],[30.487,-11.392],[20.021,-9.927],[19.573,-5.964]] as Ring)r.plant(...p,true,1.221)
  for(const u of [20.369,21.398,22.406])softSeat(r,u,-6.813,pi,0x533436)
  for(const [x,z] of [[23.831,-5.629],[19.397,.737],[36.246,-3.414]]){
    r.column(x,z,iron,.192,true)
  }
  r.label('DINING ROOM',18.776,2.636,-8.032,2.069,.28,half,0x6f3f2d)
  r.label('ACADEMIC WING',31.828,2.657,-4.666,2.148,.26,-half,0x6f3f2d)
  for(const [x,z,a] of [[18.724,-8.032,half],[31.861,-4.666,-half]]){
    for(const k of [-1,1]){
      const q=local(x,z,a,.932*k,0)
      m.post(q[0],2.731,q[1],.362,.014,iron,7)
    }
  }
  panelLights(r,14.483,-8.073,3,1,3.226,0)
  panelLights(r,32.814,-3.447,2,1,3.436,0)
}

function diningLink(r:Room){
  const {m}=r
  r.divider(11.844,-6.691,6.405,pi,beige,1.928,false,r.h,'2400')
  partition(r,[8.642,-6.691],[8.642,-1.669],beige)
  partition(r,[8.642,-1.669],[15.048,-1.669],beige)
  partition(r,[15.048,-1.669],[15.048,-6.691],beige)
  oval(r,11.932,-4.089,3.408,1.317,10)
  r.m.box(14.93,1.536,-4.203,.07,2.979,4.882,0x657578)
  r.m.box(14.853,1.536,-4.232,.137,1.211,2.199,iron)
  r.m.face(14.781,1.534,-4.237,2.107,1.144,0x282c32,0,-half)
  r.m.box(12.807,.45,-6.175,3.211,.89,.736,0x765444,WOOD)
  r.m.box(12.807,.914,-6.175,3.228,.075,.768,cream,STONE)
  r.block(12.807,-6.175,3.228,.761,0,.956,false)
  for(const x of [12.143,13.531])hanging(r,[x,-6.536],0,.916,.565,0x617377)
  r.zone('Private Dining Room',11.827,-4.209,6.274,4.869)
  panelLights(r,11.861,-4.157,2,2,3.391,2.349)
  partition(r,[15.048,-6.691],[18.956,-6.691],beige)
  r.divider(17.009,-1.679,3.897,0,beige,-.371,false,r.h,'')
  partition(r,[18.956,-6.691],[18.956,-1.317],beige)
  kitchenette(r,19.422,-3.682,half,3.451,true)
  partition(r,[18.956,.215],[18.956,7.625],beige)
  partition(r,[8.599,.215],[15.197,.215],beige)
  partition(r,[15.197,.215],[15.197,7.625],beige)
  partition(r,[8.599,.215],[8.599,7.625],beige)
  locked(r,13.403,.107,pi,'Service')
  locked(r,11.376,.107,pi,'')
  locked(r,8.473,3.628,-half,'Loading')
  // Low seating connects the daylight lobby to the open bridge above.
  for(const u of [19.764,20.824,21.868])softSeat(r,u,6.621,pi,0x4e3930)
  for(const z of [2.211,3.731])softSeat(r,19.761,z,half,0x773029)
  m.box(21.034,.452,4.596,1.763,.072,.743,maple,WOOD)
  for(const k of [-1,1])for(const t of [-1,1])m.box(21.034+.747*k,.207,4.596+t*.288,.058,.418,.058,iron,STEEL)
  r.block(21.034,4.596,1.766,.743,0,.495,false)
  r.plant(19.778,1.024)
  hanging(r,[19.109,3.357],half,2.583,1.577,0x622a27)
}

export function academicLobby(r:Room){
  atrium(r)
  diningLink(r)
  offices(r)
}
