import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {type Reference as BoardField} from './things/localized-text-system/index.ts'
import type {Room} from './room.ts'
import {local} from './geo.ts'
import {BRICK,CARPET,LIGHT,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import type {Product} from './actions.ts'
import {cup} from './furniture.ts'
import {cream,iron,pi,half,trim,wood,gold} from './west-shell.ts'
import {aqua,lime,umber,cafeRow,commonRoom,notice,panelLights,pendant,vend} from './west-furnish.ts'
import {light} from './park-club-kit.ts'

function multiFaith(r:Room){
  const m=r.m
  r.divider(-35.514,15.539,5.972,pi,0xac9b81)
  r.divider(-32.55,20.179,9.37,half,0x866849,.484,false,r.h,'191  Multi-faith')
  m.horizontal(-35.452,.023,20.193,5.761,9.024,0x81877e,CARPET)
  r.zone('Multi-faith room 191',-35.407,20.213,5.833,9.313)
  m.box(-35.709,1.743,15.698,2.79,1.21,.102,0x87998c,SLATS)
  for(const x of [-37.472,-36.184,-34.896,-33.608]){
    m.horizontal(x,.029,20.034,.786,1.208,0xb1b9ad,CARPET)
    m.horizontal(x,.033,20.034,.662,1.085,0x6e7a78,CARPET)
  }
  for(const x of [-37.489,-36.39,-35.291]){
    r.prop('chair-wood',x,16.121)
    r.block(x,16.121,.476,.479,0,.91,false)
  }
  r.plant(-33.057,16.028)
  r.plant(-37.586,24.085)
  panelLights(r,-35.5,20.153,2,3,2.568,3.115)
}
function coffers(r:Room,x:number,z:number,w:number,d:number,n:number,k:number,h=3.127){
  const m=r.m
  m.box(x,h+.126,z,w,.164,d,0xf4eede)
  for(let i=0;i<=n;i++)m.box(x+(i/n-.5)*w,h-.084,z,.166,.251,d,umber,WOOD)
  for(let j=0;j<=k;j++)m.box(x,h-.044,z+(j/k-.5)*d,w,.179,.116,umber,WOOD)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    const u=x+((i+.5)/n-.5)*w,v=z+((j+.5)/k-.5)*d
    m.post(u,h-.123,v,.186,.018,iron,6)
    m.post(u,h-.185,v,.082,.212,umber,12,.18,STEEL)
    m.post(u,h-.305,v,.126,.087,0xffeac0,12,.186,LIGHT)
  }
}
function dining(r:Room){
  const {m}=r
  r.zone('Mudie’s dining hall',-17.751,15.721,28.747,18.641)
  m.horizontal(-17.92,.017,17.5,28.809,14.678,0xaa866b,TILE)
  m.box(-26.219,1.682,10.113,27.621,3.347,.135,0x814b39,BRICK)
  m.box(-7.907,1.667,10.113,8.631,3.314,.253,0x844b38,BRICK)
  r.block(-21.809,10.092,36.684,.277,0,3.57)
  for(let j=0;j<8;j++){
    const x=-31.214+j*3.618
    m.box(x,1.592,10.17,.226,3.189,.27,0x998167,STONE)
    m.post(x+1.41,1.876,10.236,.249,.101,0xffe8b4,10,.106,LIGHT)
  }
  for(const x of [-37.138,-35.068,-32.998])r.prop('bin',x,11.214)
  r.block(-35.053,11.213,5.121,.491,0,.907,false)
  m.box(-35.143,2.279,10.234,4.946,.593,.289,0x704659,WOOD)
  r.label('Tray return',-35.143,2.278,10.384,2.853,.334,0,0x704659,cream)
  m.box(-32.391,1.23,13.256,.597,2.469,3.519,0x8a5880)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const z=11.967+j*.853,y=.536+k*.715
    m.box(-32.252,y,z,.571,.648,.787,0x693a63)
    m.face(-31.956,y,z,.726,.577,0x583355,0,half)
  }
  r.block(-32.376,13.251,.717,3.521,0,2.507)
  coffers(r,-17.833,17.513,29.322,14.71,9,5)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    cafeRow(r,-26.913+i*8.941,12.661+j*4.704,0,8,aqua,j===1?0x9dbe4e:lime)
  }
  for(const x of [-22.383,-13.499]){
    r.column(x,14.885,0x8d765f,.429)
    r.column(x,19.513,0x8d765f,.429)
  }
}

export function foodBar(r:Room,x:number,z:number,a:number,w:number,title:string,prompt:string|BoardField,product:Product,c:number,top=4.531){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.538,0,w,.911,.81,0x814b2a,WOOD)
    m.box(0,.121,0,w+.045,.149,.877,iron,STEEL)
    m.box(0,.976,.023,w+.078,.093,1.121,trim,STEEL)
    for(const k of [-1,1]){
      const u=k*(w*.5-.357)
      m.quad([u-.074,.071,.411],[u+.071,.071,.411],[u+.339,.927,.411],[u-.342,.927,.411],product==='burger'?gold:aqua)
      m.post(u,1.02,.352,.571,.021,trim,7,.021,STEEL)
      m.tube([u,1.583,.357],[u,1.71,.089],.017,.017,trim,7,STEEL)
    }
    m.box(0,1.702,.12,w-.539,.044,.322,trim,STEEL)
    m.box(0,1.658,.009,w-.698,.036,.086,0xffeaca,LIGHT)
    r.glass.face(...m.world(0,1.374,.35),w-.723,.414,0xc5e0d7,0,a)
    const n=Math.floor(w/.603)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      m.box(u,1.028,-.055,.486,.034,.437,0x626565,STEEL)
      m.box(u,1.053,-.055,.432,.023,.383,[0x689347,0xecc37a,0xa96140,0xe0b27c,0x97523d][j%5])
      for(let k=0;k<3;k++)m.box(u-.122+.137*k,1.076,(k%2)*.132-.111,.111,.028,.181,[0x917054,0xd89349,0x638043][(k+j)%3],0,.132*(j-k))
    }
    m.box(0,.519,-2.016,w,1.042,.719,0x747371,STEEL)
    m.box(0,1.032,-1.999,w,.083,.811,trim,STEEL)
    m.box(0,1.587,-2.367,w,3.168,.139,product==='burger'?0x995439:0x72968a,TILE)
    m.box(0,2.127,-2.117,w-.142,.443,.927,0x90877d,STEEL)
    m.box(0,2.764,-1.839,w,.977,1.225,c,WOOD)
    if(top>3.227)m.box(0,(top+3.227)*.5,-1.809,w,top-3.227,1.155,iron,SLATS)
    const screen=title==='Station 57'
    m.box(0,2.704,-1.213,w*.639,.621,.121,screen?cream:umber)
    r.label(title,0,2.701,-1.146,w*.596,.442,0,screen?cream:umber,screen?iron:c===0xa94227?gold:cream)
    for(let j=-1;j<=1;j++){
      m.post(j*.379,1.081,-2.058,.119,.139,iron,10,.152,STEEL)
      m.post(j*.379,1.188,-2.058,.031,.137,trim,10,.136,STEEL)
    }
  })
  r.block(x,z,w+.093,1.098,a,1.654)
  r.block(...local(x,z,a,0,-2.06),w,.927,a,3.614)
  r.patron('counter',...local(x,z,a,-.566,-1.038),a)
  r.counter(prompt,...local(x,z,a,.677,.656),product)
}
function kiosk(r:Room,x:number,z:number,a:number,style:number){
  const {m}=r
  for(let j=0;j<3;j++){
    const [u,v]=local(x,z,a,0,j*1.224-1.224)
    if(style===0){
      r.prop('market',u,v,a+half,0,.913)
      r.block(u,v,.551,1.097,a,1.822)
    }else{
      m.frame(u,0,v,a,()=>{
        m.box(0,.462,0,.91,.929,1.216,wood,WOOD)
        m.box(0,.926,0,1.042,.101,1.218,0x8c7968,STONE)
        for(let k=0;k<3;k++)for(let t=0;t<3;t++){
          const x=(k-1)*.298,z=(t-1)*.301
          m.post(x,.975,z,.015,.125,cream,9)
          m.post(x,.993,z,.051,.092,k===2?0x8f4a33:0xd89f53,9,.079)
          if(k!==0)m.post(x,1.048,z,.018,.076,cream,9,.062)
        }
      })
      r.block(u,v,1.061,1.22,a,1.079,false)
    }
  }
  r.counter(style?boardText('city.counter.pick-up-a-pastry'):boardText('city.counter.pick-up-a-snack'),...local(x,z,a,style?.609:.362,.274),'snack')
}
function servery(r:Room){
  const {m}=r
  r.zone('Mudie’s',6.552,5.956,35.136,16.062)
  m.horizontal(6.684,.018,5.939,32.44,13.513,0xe3c9ab,TILE)
  for(let i=0;i<24;i++)for(let j=0;j<10;j++){
    if((i+j)%2===0)m.horizontal(-8.855+i*1.351,.022,-.13+j*1.351,1.352,1.352,0xae8170,TILE)
  }
  m.box(6.431,4.473,5.899,32.497,.087,13.491,0x44403a,SLATS)
  for(let i=0;i<11;i++){
    const x=-8.713+i*2.781
    m.box(x,4.199,5.913,.272,.307,13.547,0x737571,STEEL)
    for(let j=0;j<4;j++)pendant(m,x,1.025+3.01*j,4.117,2.993,.244)
  }
  for(const z of [2.701,8.74]){
    m.tube([-9.244,3.803,z],[20.821,3.803,z],.153,.153,0x979997,12,STEEL)
    for(let j=0;j<6;j++)m.tube([-8.025+j*4.942,3.803,z],[-7.954+j*4.942,3.803,z],.17,.17,0xb2b2a9,12,STEEL)
  }
  r.column(-3.919,5.667,0xbf6938,.572)
  r.column(4.117,5.666,0xbf6938,.572)
  r.column(11.773,5.665,0xbf6938,.572)
  r.column(20.548,5.665,0xbf6938,.572)
  foodBar(r,-8.636,4.431,half,5.991,'Simply Good',boardText('city.counter.get-a-bowl'),'bowl',0xc66837)
  foodBar(r,17.927,3.657,-half,6.714,'Sizzle Street Grill',boardText('city.counter.order-a-burger'),'burger',0xa94227)
  foodBar(r,17.925,10.484,-half,6.789,'Station 57',boardText('city.counter.order-lunch'),'meal',0x874d32)
  r.divider(20.568,6.088,14.827,half,0xa65c38)
  r.divider(23.861,13.526,6.551,0,0x92593d,-.37)
  for(const x of [21.018,26.472])for(let j=0;j<8;j++){
    const z=j*1.245+1.673
    r.prop('market',x,z,half)
    r.block(x,z,.621,1.214,0,1.96)
  }
  r.zone('Pantry',23.743,6.32,6.431,14.319)
  kiosk(r,11.773,2.382,0,0)
  kiosk(r,11.773,9.121,0,1)
  kiosk(r,4.143,2.387,0,0)
  kiosk(r,4.143,9.098,0,1)
  vend(r,-6.293,9.431,pi)
  m.box(2.527,3.273,-.611,5.792,.492,.287,umber,WOOD)
  r.label('Mudie’s',2.527,3.268,-.762,2.433,.371,pi,umber,cream)
  for(const k of [-1,1])m.post(2.527+k*2.368,3.451,-.614,1.109,.023,iron,7)
  for(const x of [.834,7.773]){
    m.box(x,.471,12.103,1.423,.941,1.033,wood,WOOD)
    m.box(x,.946,12.108,1.502,.051,1.121,0xb49985,STONE)
    r.block(x,12.108,1.513,1.141,0,1.278)
    r.prop('register',x,12.08,pi,.976)
    r.patron('counter',x,13.144,pi)
  }
}

function southWing(r:Room){
  const m=r.m
  r.zone('Mudie’s dining hall',14.542,22.938,21.137,17.93)
  m.horizontal(15.687,.017,22.911,22.672,17.961,0xb5916d,TILE)
  coffers(r,15.612,22.964,22.839,17.844,7,6,3.383)
  for(const x of [9.797,21.89]){
    for(const z of [16.788,20.807,24.813])cafeRow(r,x,z,0,8,z<20?0x73afad:aqua,z<20?lime:0x9fbf51)
    commonRoom(r,x,28.758,pi,0x977641)
  }
  for(const x of [5.171,15.479,26.038]){
    for(const z of [18.812,26.981])r.column(x,z,0x865947,.497)
    r.plant(x,30.975)
  }
  notice(r,25.677,13.653,2.223,0,'Dining at Village 1')
}

export function mudies(r:Room){
  multiFaith(r);dining(r);servery(r);southWing(r)
}
