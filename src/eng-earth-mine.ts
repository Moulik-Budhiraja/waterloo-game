import {random} from './geo.ts'
import type {Room} from './room.ts'
import {ink,ivory,silver,pi} from './furniture.ts'
import {LIGHT,PLASTER,STEEL,STONE,WOOD,type V} from './mesh.ts'
import {specimen} from './eng-earth-cases.ts'
import {plaque,soffit} from './eng-earth-foyer.ts'

const timber=0x926036,iron=0x525452

// Chambers 1029 and 1030 open off the underground link, not the
// covered court directly above it. The model mine includes the dry,
// the cases behind the timbers, then the exposed vein opposite them.
export function cobalt(r:Room){
  const m=r.m,rnd=random(1820)
  r.zone('Cobalt Discovery Mine',-59.641,109.475,24.832,3.021)
  m.box(-41.778,1.363,105.694,12.896,2.779,.103,0x989890,STONE)
  m.box(-46.96,1.474,105.768,1.452,1.604,.086,ivory)
  plaque(r,'Mining at Cobalt',-46.959,1.473,105.814,1.371,1.524)
  r.wall([-48.225,105.716],[-35.366,105.716],.076,2.769)
  for(const [z,s] of [[105.988,1],[107.256,-1]]){
    m.tube([-47.013,.917,z],[-35.282,.917,z],.034,.034,timber,8,WOOD)
    for(let i=0;i<9;i++){
      const x=-46.863+i*1.427
      m.tube([x,.919,z],[x,.821,z-s*.171],.017,.017,iron,6,STEEL)
    }
  }
  // Continuous wall washer over the approach.
  soffit(r,-41.814,106.527,13.96,1.689,2.518,6,1)
  m.box(-41.988,2.497,106.212,11.264,.046,.142,0xfff7e5,LIGHT)
  m.box(-47.83,2.547,107.849,2.803,.121,3.393,0x92938d,PLASTER)
  m.box(-48.031,2.415,108.487,.498,.064,.306,0xfff7d7,LIGHT)
  m.box(-47.589,2.25,109.575,1.501,.392,.145,0x343937,STEEL)
  r.label('MINE TUNNEL',-47.591,2.254,109.491,1.379,.279,pi,ink,ivory)

  m.box(-36.365,1.041,107.152,.211,2.068,.301,0xbab7ac,STONE)
  r.block(-36.365,107.166,.211,.295,0,2.084)

  // An enclosed corrugated-steel display of helmets, lamps and core boxes.
  for(let k=0;k<3;k++){
    const x=-51.023-k*2.454
    m.box(x,1.213,108.793,2.451,2.433,.172,0x737677,STEEL)
    for(let i=0;i<25;i++)m.box(x+(i-12)*.096,1.331,108.892,.029,1.894,.036,0x959a99,STEEL)
    for(const h of [.147,.61,1.287,2.308])m.box(x,h,108.917,2.454,.087,.085,timber,WOOD)
    m.box(x,.335,108.938,2.359,.554,.122,0x77512e,WOOD)
    m.box(x,.691,108.907,2.37,.069,.301,0xc99454,WOOD)
    m.box(x,2.214,108.949,1.346,.026,.058,0xffdfad,LIGHT)
    for(let j=0;j<5;j++){
      const u=x+(j-2)*.426
      if((j+k)%2===0){
        const col=[0xd5af65,0x96452b,0x784831,0x8a603a][(j+k)%4]
        m.post(u,.715,108.943,.03,.133,col,10,.151)
        m.post(u,.742,108.942,.112,.127,col,10,.057)
        m.tube([u,.801,109.022],[u,.801,109.068],.043,.046,ink,8)
        m.tube([u,.801,109.069],[u,.801,109.077],.034,.033,0xffde95,8)
      }else specimen(m,rnd,u,.719,108.94,.283,.143,.165,0x5b574e)
    }
    m.box(x-.546,1.702,108.911,.752,.74,.036,0x3b6761)
    m.box(x+.559,1.702,108.911,1.079,.74,.036,0x543622,WOOD)
    for(let i=0;i<6;i++)m.box(x-.557,1.892-i*.066,108.931,.53-i*.041,.015,.009,ivory)
    for(let i=0;i<4;i++)m.post(x+.233+i*.193,1.444,108.961,.493,.057,0xb5aea2,8)
    r.glass.face(x,1.439,109.086,2.272,1.635,0xa0a190)
    for(const j of [-1,1])m.box(x+j*1.169,1.217,108.948,.138,2.434,.249,0x885630,WOOD)
  }
  r.wall([-57.317,109.044],[-49.725,109.044],.049,2.384)
  for(let i=0;i<6;i++){
    const x=-57.305-.331*i
    m.box(x,.973,108.902,.324,1.928,.341,i%2?0x825532:0x79472b,WOOD)
    m.box(x,1.715,109.082,.153,.059,.041,0xf2db9f,STEEL)
    m.box(x+.09,.917,109.108,.033,.162,.042,ink,STEEL)
    for(let j=0;j<4;j++)m.box(x,1.58-j*.041,109.084,.188,.019,.022,0x533022)
  }
  r.wall([-59.288,109.048],[-57.081,109.048],.045,1.954)

  // The passage past the Assay Office is finished in smooth concrete.
  // Rough stone and safety rails start beyond the doors by the lockers.
  m.box(-54.441,1.213,110.502,10.587,2.436,.103,0xbcb19b,STONE)
  for(let i=0;i<2;i++){
    const x=-50.947-1.554*i
    m.box(x,1.543,110.436,1.426,1.185,.055,0xd2ba8e)
    plaque(r,i?'Great Lakes':'Mining at Cobalt',x,1.543,110.396,1.384,1.145,pi)
  }
  m.box(-49.931,1.126,108.998,.841,2.248,.07,0x84331c,WOOD)
  m.box(-49.925,1.665,109.047,.581,.661,.047,0xe0aa65)
  m.box(-49.625,1.124,109.113,.037,.318,.117,silver,STEEL)
  r.label('ASSAY OFFICE',-49.929,2.31,109.076,1.019,.147,0,0x5a3b2d,ivory)
  m.box(-54.897,2.48,109.624,11.651,.163,2.132,0xd7ccbb,PLASTER)
  for(let i=0;i<4;i++)m.box(-49.851-2.981*i,2.384,109.619,1.536,.042,.121,0xffe7b7,LIGHT)
  for(const s of [-1,1]){
    m.box(-59.733,1.15,109.61+s*.743,.177,2.302,.133,0x825735,WOOD)
    r.block(-59.733,109.61+s*.743,.177,.148,0,2.309)
  }
  m.box(-59.733,2.266,109.61,.233,.134,1.655,timber,WOOD)
  m.box(-65.785,2.459,109.602,12.134,.161,2.096,0x795841,STONE)
  for(let j=0;j<5;j++){
    const x=-60.556-j*2.536
    if(j<3){
      m.box(x,2.332,109.579,.126,.103,1.823,0x775032,WOOD)
      for(const s of [-1,1])m.box(x,1.169,109.575+.773*s,.133,2.339,.142,timber,WOOD)
    }
    m.box(x-.354,2.337,109.608,.937,.128,.344,0x77776d,STEEL)
    m.box(x-.354,2.258,109.608,.861,.035,.276,0xfff2d6,LIGHT)
  }
  mineWall(r)
  m.horizontal(-60.392,.011,109.609,22.992,1.778,0xb7ac94,STONE)
}

// The two orange ore cars occupy a deeper shelf than the cases on
// the centre run. One tub tips to show the dumping mechanism.
function tram(r:Room,x:number,empty:boolean){
  const {m}=r,steel=0x6e5142,rust=empty?0x99442a:0x8d3925
  const rnd=random(empty?1290:1289),w=empty?.575:.758
  m.frame(x,0,108.103,0,()=>{
    for(const s of [-1,1]){
      m.box(0,.06,s*.351,2*w+.175,.081,.082,iron,STEEL)
      for(const i of [-1,1]){
        const u=i*w*.691
        m.tube([u,.27,s*.275],[u,.27,s*.408],.19,.19,steel,12,STEEL)
        m.tube([u,.27,s*.405],[u,.27,s*.443],.151,.151,0x945839,12,STEEL)
        m.tube([u,.27,s*.441],[u,.27,s*.495],.072,.086,steel,10,STEEL)
      }
    }
    m.box(0,.382,0,2*w+.089,.163,.581,0x703d28,STEEL)
    // Rotation about the cross axle, including the bolted rim.
    const a=empty?-.486:0,c=Math.cos(a),s=Math.sin(a)
    const pt=(x:number,y:number,z:number):V=>[x*c-y*s,.841+x*s+y*c,z]
    const pan=(u:number,v:number,i:number,j:number)=>{
      const a=pt(u*.816,-.307,v*.291),b=pt(i*.816,-.307,j*.291)
      const c=pt(i,.348,j*.443),d=pt(u,.348,v*.443)
      m.quad(a,b,c,d,rust,STEEL)
      m.quad(b,a,d,c,0x773623,STEEL)
      m.tube(d,c,.034,.034,0x5b3f34,6,STEEL)
      for(let k=0;k<6;k++){
        const t=(k+.5)/6
        const v0=pt((u+(i-u)*t)*.976,.284,(v+(j-v)*t)*.436)
        const v1=pt((u+(i-u)*t)*1.032,.284,(v+(j-v)*t)*.484)
        m.tube(v0,v1,.019,.017,0x5e402c,6,STEEL)
      }
    }
    pan(-w,1,w,1);pan(w,1,w,-1);pan(w,-1,-w,-1);pan(-w,-1,-w,1)
    m.quad(pt(-w*.823,-.301,.3),pt(w*.823,-.301,.3),pt(w*.823,-.301,-.3),pt(-w*.823,-.301,-.3),steel)
    if(!empty){
      m.box(0,1.057,0,1.389,.179,.789,0x777365,STONE)
      for(let j=0;j<25;j++)specimen(m,rnd,(rnd()-.5)*1.209,1.121,(rnd()-.5)*.564,.298,rnd()*.137+.067,.236,rnd()>.571?0x736c61:0x978f7b,5)
    }
  })
}

function machinery(r:Room){
  const {m}=r
  tram(r,-66.516,true);tram(r,-68.191,false)
  m.frame(-69.995,0,108.041,0,()=>{
    const rust=0x823825
    for(const s of [-1,1]){
      m.box(0,.167,s*.314,1.598,.183,.145,rust,STEEL)
      for(const t of [-1,1]){
        m.tube([s*.553,.244,t*.288],[s*.553,.244,t*.392],.185,.185,iron,12,STEEL)
        m.tube([s*.464,.636,t*.185],[s*.482,.636,t*.43],.238,.217,rust,12,STEEL)
      }
    }
    m.box(0,.455,0,1.019,.354,.458,0x975836,STEEL)
    m.tube([-.635,.938,0],[.612,.938,0],.24,.231,0x663c26,12,STEEL)
    m.tube([.488,.518,.412],[-.496,.674,.428],.057,.07,0x9a8373,7,STEEL)
    m.tube([.414,.868,.109],[-.48,.819,.132],.095,.088,rust,8,STEEL)
    for(let j=0;j<14;j++){
      const p=(i:number):V=>[.078+.342*Math.cos(i*pi/7),.719+.342*Math.sin(i*pi/7),.486]
      m.tube(p(j),p(j+1),.035,.035,0xb4855c,6,STEEL)
      if(!(j%2))m.tube([.078,.719,.479],p(j),.02,.02,0xc29f70,6,STEEL)
    }
    m.tube([-.657,.321,.137],[-.974,.919,.173],.054,.063,0x84543d,7,STEEL)
  })
}

function mineWall(r:Room){
  const {m}=r,rnd=random(1030)
  const x0=-71.834,x1=-59.793
  m.box((x0+x1)/2,1.272,110.445,x1-x0,2.571,.127,0x87644a,STONE)
  const rock=[0x9a785b,0x806853,0x98775a,0x77634f,0xa27f5c,0x90745b]
  const vein=(x:number,z:number,w:number,h:number)=>{
    let y=0
    while(y<h){
      const size=.359+.549*rnd()
      specimen(m,rnd,x,y,z,w+rnd()*.308,size,.281+rnd()*.143,rock[Math.floor(rnd()*rock.length)],5)
      y+=size*.779
    }
  }
  for(let i=0;i<22;i++)vein(-71.617+.546*i,110.406,.739,2.14)
  m.box(-68.447,1.204,107.587,6.519,2.39,.177,0x725742,STONE)
  for(let i=0;i<11;i++)vein(-71.596+.531*i,107.565,.831,2.097)
  for(let i=0;i<3;i++)vein(-71.752+.18*i,108.247,.594,2.121)
  // A short gallery between the dry and the exposed track.
  m.box(-62.185,1.217,108.621,5.877,2.456,.235,0x815f48,STONE)
  m.box(-62.474,1.484,108.764,2.549,1.051,.072,0x553922,WOOD)
  m.box(-62.474,1.484,108.818,2.408,.941,.051,ivory)
  plaque(r,'Mining at Cobalt',-62.471,1.492,108.855,2.313,.893)
  m.box(-65.179,1.221,108.14,.144,2.49,1.388,timber,WOOD)
  for(let i=0;i<8;i++)m.box(-64.404,.176+.261*i,108.782,1.307,.248,.076,0x856145,WOOD)
  for(const x of [-65.064,-64.453,-63.751])m.box(x,1.144,108.844,.119,2.29,.067,0x5f422c,WOOD)
  m.box(-68.532,2.477,108.245,6.846,.178,1.783,0x664934,STONE)
  for(const u of [-71.52,-69.217,-67.062,-65.216]){
    m.post(u,.069,108.939,.869,.032,silver,7)
    m.box(u,.086,108.938,.113,.137,.111,iron,STEEL)
  }
  for(const u of [-71.52,-65.216]){
    m.tube([u,.934,108.112],[u,.934,108.94],.029,.028,silver,7,STEEL)
    r.wall([u,108.112],[u,108.94],.026,1.273,false)
  }
  m.tube([-71.52,.934,108.936],[-60.05,.934,108.936],.029,.028,silver,7,STEEL)
  r.wall([-71.52,108.936],[-60.05,108.936],.031,1.273,false)
  m.tube([-65.22,.934,110.274],[-60.05,.934,110.274],.029,.028,silver,7,STEEL)
  r.wall([-71.613,110.263],[-59.863,110.263],.043,1.224,false)
  machinery(r)
}
