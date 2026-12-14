import {angle,deskY,hall,sill,tiers} from './psychology-section.ts'
import {pasLabs} from './psychology-labs.ts'
import {clock} from './eng-physics-study.ts'
import {half,pi,ink,silver} from './furniture.ts'
import {PAINT,STEEL,WOOD,PLASTER,BOARD,LIGHT,FORMWORK,SLATS,BRICK,UPHOLSTERY} from './mesh.ts'
import {presentation} from './lecture.ts'
import {board} from './classroom.ts'
import type {Room} from './room.ts'

// The front view, both side passages and the plan agree on the narrowing
// at the first three desks and the cut at the rear projection room.
export const lectureCounts=[6,10,13,15,15,15,15,15,14,8]
const desktop=0xd7d3c9,wall=0xac9f8a,metal=0x28272b
const name='PAS 2083'
function auditorium(r:Room){
  const m=r.m
  r.zone(name,...hall(0,-11.956),13.438,14.798,angle)
  const frame=(u:number,y:number,v:number,a:number,fn:()=>void)=>{
    const [x,z]=hall(u,v)
    m.frame(x,y,z,angle+a,fn)
  }
  // Each end of a rank opens onto the steps at the same height.
  // The two half rows at the rear have a wall behind the centre gap.
  for(const [i,count] of lectureCounts.entries()){
    const y=deskY(i),v=-(tiers[i]*.406+tiers[i+1]*.594),pitch=i===0?.665:i===9?.632:.696
    const bank=(u:number,n:number)=>{
      const w=n*pitch+.061
      const [x,z]=hall(u,v+.126)
      r.block(x,z,w,.738,angle,1.121+y,false)
      frame(u,y,v,0,()=>{
        m.box(0,.749,.455,w,.058,.462,desktop,PAINT)
        m.box(0,.708,.447,w,.045,.465,0x393438,STEEL)
        m.box(0,.525,.576,w-.071,.32,.047,metal,STEEL)
        const supports=Math.ceil(w/1.88)
        for(let j=0;j<=supports;j++){
          const X=(w-.316)*(j/supports-.5)
          m.box(X,.331,.461,.064,.662,.113,metal,STEEL)
          m.box(X,.026,.456,.436,.052,.196,metal,STEEL)
        }
      })
      const toward=i===9?hall(Math.sign(u)*4.863,v):undefined
      r.row(()=>{
        for(let j=0;j<n;j++){
          const color=(((i*41+j*11+i*j*3)%19)+(i%3))%7<3?'pas-black':'pas-gold'
          const [x,z]=hall(u+(j-(n-1)/2)*pitch,v)
          r.prop(color,x,z,angle,y,1,name)
          if(r.rnd()<.137)r.patron('study',x,z,angle,y)
          else r.seat(x,z,angle,y)
        }
      },toward)
    }
    if(i===9){bank(-3.126,4);bank(3.126,4)}else bank(0,count)
  }
  // The red doors look out onto a noticeboard above the flight to
  // floor one. The panel on the classroom side carries the blackboards.
  frame(0,sill,-2.954,0,()=>{
    const H=r.h-sill
    m.box(0,H/2,-.806,2.341,H,1.773,0xae8666,BRICK)
    m.box(0,H/2,-1.518,3.963,H,.329,0xae8666,BRICK)
    m.box(0,1.442,.117,2.172,.84,.058,0x865c45,WOOD)
    m.box(0,1.442,.151,2.128,.786,.018,0xb99e78,PAINT)
    for(let i=0;i<7;i++){
      const u=i<5?-.923+i*.215:.947-.215*(i-5)
      m.box(u,1.606-i%3*.064,.165,.193,.302,.006,[0xf2edc8,0xbf5453,0x236a72,0x1b3868][i%4],PAINT)
      for(let j=0;j<5;j++)m.box(u,1.633-j*.023-i%3*.064,.172,.128,.008,.004,0xe4d8b4)
    }
    for(const s of [-1,1]){
      m.box(s*1.091,1.3,.111,.109,.207,.064,0x343038)
      m.box(s*1.091,1.346,.148,.079,.069,.014,0x435763)
      m.box(s*1.091,1.049,.118,.109,.096,.058,0xefe6de)
    }
  })
  r.block(...hall(0,-3.815),2.32,1.774,angle,r.h)
  const [cx,cz]=hall(0,-4.823)
  presentation(r,cx,cz,angle+pi,2.313,sill+2.436,1.254,hall(-1.077,-5.488),sill)
  r.screens.at(-1)!.owner=name
  frame(0,sill,-4.807,pi,()=>{
    for(let i=0;i<2;i++){
      const y=1.107+1.248*i
      m.box(0,y,0,2.328,1.232,.091,silver,STEEL)
      m.box(0,y,.044,2.235,1.162,.023,0x322f37,BOARD)
      m.box(0,y-.592,.1,2.329,.032,.124,silver,STEEL)
    }
    m.box(0,3.159,0,2.409,.123,.181,0xeee7d5,PAINT)
    m.box(0,1.471,.094,.082,.023,.041,0xece9dd)
  })
  // The presentation plane sits just ahead of the upper sliding board.
  r.screens.at(-1)!.y=sill+2.436
  frame(.048,sill,-6.292,pi,()=>{
    m.box(0,.49,0,1.774,.982,.673,0x936034,WOOD)
    m.box(0,1.011,0,1.86,.074,.764,0xb78248,WOOD)
    m.box(0,.545,.333,1.581,.746,.046,0xab7742,SLATS)
    m.box(0,.051,0,1.845,.104,.716,metal)
    m.box(-.493,1.211,-.061,.497,.327,.093,ink,STEEL)
    m.box(-.493,1.209,-.121,.451,.284,.028,0x347091,LIGHT)
  })
  r.block(...hall(.048,-6.292),1.854,.767,angle,.175,false)
  r.prop('display',...hall(-.383,-6.258),angle,sill+1.044,.887)
  const lining=(u:number,v:number,a:number,w:number,y:number,slats=false)=>{
    const H=r.h-y
    frame(u,y,v,a,()=>{
      m.box(0,H/2,0,w+.007,H,.071,slats?0x623023:0xbdb3a4,slats?WOOD:FORMWORK)
      if(slats){
        const count=Math.ceil(w/.091)
        for(let j=0;j<count;j++)m.box((j+.5-count/2)*w/count,H/2,.068,.044,H,.076,j%3===0?0xa95931:0xad5f3b,WOOD)
        m.box(0,.047,.073,w,.094,.091,0x373033,STEEL)
      }
    })
  }
  for(const s of [-1,1]){
    lining(s*2.832,-19.043,0,2.987,.01,true)
    lining(s*5.442,-17.928,-s*angle,3.247,.01,true)
    lining(s*1.614,-18.217,s*half,1.658,.01,true)
    lining(s*3.001,-6.354,-s*half,3.84,sill)
    lining(s*4.396,-9.62,pi+s*angle,3.927,sill)
    lining(s*6.18,-10.978,pi,.748,sill)
    lining(s*4.507,-1.934,-s*angle,4.103,sill)
    frame(s*4.327,sill,-1.764,-s*angle,()=>{
      m.box(0,.35,0,2.267,.154,.399,0x3b2720,WOOD)
      m.box(0,.473,0,2.269,.102,.406,0x344267,UPHOLSTERY)
      m.box(0,.853,-.147,2.281,.039,.057,0x734529,WOOD)
      for(const i of [-1,1])m.box(i*.799,.179,-.123,.056,.347,.11,metal,STEEL)
    })
    frame(s*1.825,sill,-4.613,pi,()=>{
      m.box(0,1.178,0,.104,2.377,.196,0x652f28,STEEL)
      m.box(-s*.456,2.321,0,1.077,.081,.206,0x924334,STEEL)
      m.box(-s*.489,2.527,0,.342,.143,.169,0xaa1d24,LIGHT)
      r.label('EXIT',-s*.489,2.527,.09,.291,.128,0,0xa72c29,0xffebe1)
    })
    // Red leaves stand open against the return walls.
    frame(s*2.889,sill,-5.085,0,()=>{
      m.box(0,1.109,0,.069,2.212,.914,0xb32721,PAINT)
      m.box(-s*.05,1.011,.23,.074,.047,.316,silver,STEEL)
    })
    const [x,z]=hall(4.246*s,-9.594)
    board(r,x,z,angle+pi+s*pi/4,3.325,true,sill+1.642)
    for(const [from,to] of [[-16.813,-15.504],[-14.27,-11.138]]){
      lining(s*6.553,(from+to)/2,-s*half,to-from,-.721,true)
    }
  }
  frame(0,.496,-17.396,0,()=>{
    m.box(0,1.568,0,3.081,3.224,.189,0x643829,WOOD)
    for(let i=-16;i<=16;i++)m.box(i*.092,1.572,.129,.042,3.225,.102,0x986146,WOOD)
    m.box(0,1.817,.196,2.253,.626,.134,0xbbb1a3,STEEL)
    m.box(0,1.817,.263,2.185,.554,.052,0x211f23)
    m.box(0,1.817,.309,2.195,.028,.043,0x7d7776)
    m.box(0,2.395,.201,.288,.366,.083,0xf6f6ec,LIGHT)
  })
  r.block(...hall(0,-18.268),3.13,2.046,angle,r.h)
  // Suspended white rafts between the concrete beams, with recessed
  // downlights over the cross-aisle and each pair of rows.
  for(const s of [-1,1])frame(2.852*s,r.h-.137,-12.023,0,()=>{
    m.box(0,0,0,.496,.289,14.491,0xb2a897,FORMWORK)
  })
  for(let j=0;j<8;j++){
    const v=-17.656+j*1.547,w=j===0?9.516:j<=4?13.064:j===5?10.284:j===6?7.146:5.896
    frame(0,r.h-.135,v,0,()=>{
      m.box(0,.006,0,w,.116,1.358,0xeee8dc,PLASTER)
      m.box(0,.079,.76,w,.114,.195,0x393539,STEEL)
      for(let i=-2;i<=2;i++){
        if(Math.abs(i*2.151)>w/2-.2)continue
        m.post(i*2.151,-.053,.744,.109,.104,silver,9)
        m.post(i*2.151,-.067,.744,.021,.084,0xfff2cf,9,.084,LIGHT)
      }
    })
  }
}

export function pasTeaching(r:Room){
  if(r.level===2)auditorium(r)
  pasLabs(r)
  if(r.level===1){
    const [x,z]=hall(-1.669,4.278)
    clock(r,x,2.347,z,angle+pi)
  }
}
