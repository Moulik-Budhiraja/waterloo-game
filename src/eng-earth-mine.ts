import {label as words} from './things/localized-text-system/city.ts'
import {MeshBasicMaterial,type Mesh} from 'three'
import {random} from './geo.ts'
import type {Room} from './room.ts'
import {half,ink,ivory,silver,pi} from './furniture.ts'
import {Batch,LIGHT,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {specimen} from './eng-earth-cases.ts'
import {assayOffice} from './eng-earth-assay.ts'
import {plaque} from './eng-earth-foyer.ts'
import {swingDoors} from './room-door.ts'

const timber=0x926036,iron=0x525452

// Mine 1820. The passage turns immediately outside the locker room.
// The first half is a much narrower excavation than the cart exhibit.
export function cobalt(r:Room){
  const {m}=r
  assayOffice(r)
  r.zone('Cobalt Discovery Mine',-59.641,109.475,24.832,3.021)
  r.zone('Assay Office',-46.612,106.593,6.012,1.785)
  m.horizontal(-60.382,.021,109.539,23.067,1.794,0xe5daca,STONE)
  m.box(-60.516,2.467,109.514,22.804,.139,1.955,0x544c42,STONE)
  m.box(-68.279,2.468,108.213,7.259,.139,1.803,0x5d5148,STONE)
  // The repeated short light fittings and square rough-cut headers
  // are visible end-to-end through the two fixed handrails.
  for(const x of [-51.06,-54.433,-57.806,-61.6,-65.425,-69.4]){
    m.box(x,2.321,109.596,1.116,.157,.402,0x7d7d78,STEEL)
    m.box(x,2.237,109.596,1.024,.032,.349,0xfff6dc,LIGHT)
  }
  for(const x of [-65.617,-68.789,-70.71]){
    m.box(x,2.366,108.384,.46,.073,.257,iron,STEEL)
    m.box(x,2.316,108.384,.402,.039,.205,0xffead2,LIGHT)
  }
  for(const x of [-49.327,-51.089,-53.797,-56.273,-59.246,-60.74]){
    m.box(x,2.273,109.633,.191,.217,1.664,0x6e503e,WOOD)
    for(const z of [108.944,110.309]){
      const color=z>110?0x926d4b:0x725036
      m.box(x,1.144,z,.137,2.289,.115,color,WOOD)
      m.box(x+.042,2.131,z,.052,.135,.109,0x4c4843,STEEL)
    }
  }
  const tube=(a:number,b:number,z:number,h:number)=>{
    m.tube([a,h,z],[b,h,z],.032,.032,0xa7a5a0,8,STEEL)
    const n=Math.ceil((b-a)/1.35),s=z<109.5?-1:1
    for(let j=0;j<=n;j++){
      const x=a+(b-a)*j/n
      m.tube([x,h-.02,z],[x,h-.128,z+s*.153],.016,.016,silver,7,STEEL)
    }
    r.wall([a,z],[b,z],.029,1.08,false)
  }
  tube(-59.217,-49.344,109.016,.908)
  tube(-64.254,-60.758,108.527,.904)
  tube(-62.182,-49.335,110.14,.908)
  rockFace(r,-71.867,-49.24,110.339,-1)
  rockFace(r,-59.427,-49.327,108.762,1)
  rockFace(r,-71.849,-64.729,107.628,1)
  information(r,-51.993,'Ontario mining')
  information(r,-55.174,'Copper and nickel')
  information(r,-57.736,'The Cobalt camp')
  m.box(-60.022,1.2,108.564,1.28,2.4,.158,0x786d60,STONE)
  m.box(-60.018,1.076,108.67,.93,2.15,.088,0x64594d,WOOD)
  m.box(-59.727,.98,108.73,.081,.109,.072,silver,STEEL)
  m.box(-59.61,1.117,108.762,.153,.19,.124,0xa54238,STEEL)
  m.box(-60.026,1.429,108.718,.41,.198,.022,ivory)
  // Tongue-and-groove siding over the transition to room 1029.
  for(let i=0;i<25;i++)m.box(-60.724-.144*i,1.147,108.298,.141,2.301,.159,i%4?0x986b42:0xaa865b,WOOD)
  for(const h of [.173,1.913,2.24])m.box(-62.456,h,108.389,3.59,.103,.071,timber,WOOD)
  for(const x of [-60.819,-62.644,-64.241])m.box(x,1.166,108.423,.091,2.332,.097,iron,STEEL)
  r.wall([-64.294,108.383],[-60.698,108.383],.054,2.342)
  r.wall([-60.698,108.383],[-60.698,108.812],.054,2.342)
  r.wall([-60.698,108.812],[-59.244,108.812],.054,2.342)
  m.box(-60.722,1.166,108.578,.137,2.332,.452,timber,WOOD)
  m.box(-64.257,1.15,107.948,.078,2.3,.82,timber,WOOD)
  for(let j=0;j<7;j++)m.box(-64.342,.239+j*.288,107.961,.047,.041,.536,timber,WOOD)
  for(const z of [107.692,108.229])m.box(-64.338,1.081,z,.074,2.112,.086,timber,WOOD)
  const rail=0x99988e
  for(const x of [-70.49,-68.536,-66.593,-64.616]){
    m.post(x,.011,108.788,.887,.026,rail,7,.026,STEEL)
    m.box(x,.033,108.788,.143,.065,.109,iron,STEEL)
  }
  for(const x of [-70.49,-64.616]){
    m.tube([x,.89,107.865],[x,.89,108.788],.027,.027,rail,7,STEEL)
    r.wall([x,107.865],[x,108.788],.026,1.084,false)
  }
  m.tube([-70.49,.89,108.788],[-64.616,.89,108.788],.027,.027,rail,7,STEEL)
  r.wall([-70.49,108.788],[-64.616,108.788],.03,1.08,false)
  machinery(r)
  displays(r)
  // Paired leaves open toward ESC, leaving room for the exhibit button.
  swingDoors(r,-72.014,109.461,half,1.774,{swing:-1,height:2.077,style:'panel',color:0x827968,name:'Mine to Earth Sciences and Chemistry'})
  m.box(-71.84,1.19,108.052,.147,2.379,1.044,0x635145,STONE)
  m.box(-71.84,1.19,110.426,.147,2.379,.151,0x796759,STONE)
  m.box(-71.838,2.246,109.461,.306,.294,1.92,0x4c443f,STEEL)
  m.box(-71.534,1.995,110.233,.175,.207,.296,0x73311e,STEEL)
  m.box(-71.436,1.995,110.233,.044,.166,.242,0xfa4f24,LIGHT)
}

function information(r:Room,x:number,title:string){
  const {m}=r,y=1.455
  m.box(x,y,108.829,1.491,1.064,.117,0x523c2a,WOOD)
  m.box(x,y,108.884,1.422,.991,.026,0xb6a894,STEEL)
  plaque(r,title,x,y,108.904,1.333,.934)
  for(const v of [y-.483,y+.483])m.box(x,v,108.91,1.474,.029,.043,silver,STEEL)
  m.box(x,2.035,109.002,.091,.083,.19,0x4b453e,STEEL)
  m.post(x,1.992,109.024,.037,.064,0xffe6b9,10,.052,LIGHT)
}

// A continuous fractured surface with shared edge vertices. Leave a
// heavier joint every few pieces to suggest the cast rock mould seams.
function rockFace(r:Room,a:number,b:number,z:number,side:number){
  const m=r.m,rnd=random(Math.round(-a*319)),n=Math.ceil((b-a)/.254),rows=10
  const points:V[][]=[]
  for(let i=0;i<=n;i++){
    const col:V[]=[]
    const joint=i%9===0
    for(let k=0;k<=rows;k++){
      const x=a+(b-a)*i/n+(i>0&&i<n&&!joint?(rnd()-.5)*.195:0)
      const y=2.46*k/rows+(k>0&&k<rows?(rnd()-.5)*.149:0)
      const relief=joint?-.018:(rnd()-.4)*.114+.033*Math.sin(4*x-3.52*y)+.017*Math.sin(18*x+7*y)
      col.push([x,y,z+side*relief])
    }
    points.push(col)
  }
  for(let i=1;i<=n;i++)for(let k=1;k<=rows;k++){
    const A=points[i-1][k-1],B=points[i][k-1],C=points[i][k],D=points[i-1][k]
    const col=side===1?0x978877:i>53?0xc7aa8c:0xa59483
    const facet=(p:V,q:V,s:V)=>m.tri(p,side>0?q:s,side>0?s:q,tint(col,.749+rnd()*.372),STONE)
    if(rnd()<.52){facet(A,B,C);facet(A,C,D)}else{facet(A,B,D);facet(B,C,D)}
  }
  r.wall([a,z+side*.026],[b,z+side*.026],.073,2.384)
}

function displays(r:Room){
  const m=r.m
  // Museum's upright blue equipment display and wire rock screen.
  m.post(-63.147,.024,110.112,2.114,.052,0x1c3a50,11,.042,STEEL)
  m.post(-63.147,.011,110.112,.033,.127,iron,9)
  m.tube([-63.476,1.87,110.069],[-62.703,1.941,110.069],.083,.078,0x1c3a50,10,STEEL)
  m.box(-63.107,1.775,110.066,.412,.149,.159,0x213b55,STEEL)
  r.block(-63.117,110.111,.62,.168,0,2.02)
  for(let j=0;j<27;j++)m.box(-65.106-.102*j,1.22,110.191,.007,2.271,.007,0x777269,STEEL)
  for(let j=0;j<23;j++)m.box(-66.434,.109+.1*j,110.192,2.676,.009,.012,0x98938a,STEEL)
  for(const x of [-65.58,-67.126])for(const y of [.546,1.89])m.box(x,y,110.167,.131,.133,.026,iron,STEEL)
  m.box(-66.396,1.633,110.17,.544,.457,.061,ink,STEEL)
  plaque(r,'Mine silver',-66.396,1.633,110.132,.524,.437,pi)
  r.wall([-67.774,110.192],[-65.086,110.192],.03,2.328)
  m.box(-65.102,1.437,107.802,.559,.386,.038,ink,STEEL)
  plaque(r,'Ore transportation',-65.102,1.437,107.826,.546,.373)
  m.box(-70.21,1.543,107.811,.788,.495,.054,ink,STEEL)
  plaque(r,'Compressed air',-70.21,1.543,107.843,.758,.468)
  m.box(-71.204,1.56,107.847,.563,.54,.176,0x554234,WOOD)
  for(let j=0;j<4;j++)m.box(-71.201,1.36+.114*j,107.949,.493,.021,.033,silver,STEEL)
  for(let j=0;j<6;j++){
    const rnd=random(658+j)
    specimen(m,rnd,-71.398+.142*(j%3),1.381+.114*Math.floor(j/3),107.934,.126,.094,.095,0x837b6e)
  }
  m.box(-71.166,.19,108.47,.224,.354,.231,0x7b4830,WOOD)
  m.post(-71.166,.342,108.47,.067,.051,0x9d4a34,9)
  m.box(-71.171,1.995,107.839,.283,.295,.142,0x272324,STEEL)
  m.tube([-71.171,1.995,107.908],[-71.171,1.995,107.925],.101,.101,0x121311,10)
  r.block(-71.182,108.415,.325,.365,0,.464)
  mineEcho(r)
}

function mineEcho(r:Room){
  const [x,z]=r.world(-71.161,108.669)
  let age=0,light:Mesh|undefined,lastElapsed:number|undefined
  const available=()=>age===0
  const speaker=r.activity.interact(x,r.y,z,words('eng-earth-mine.action.hear-the-mine'),note=>{
    if(!available())return
    if(!light){
      const b=new Batch(),material=new MeshBasicMaterial({vertexColors:true})
      b.tube([-71.171,1.995,107.926],[-71.171,1.995,107.94],.069,.069,0xffc84d,12)
      b.box(-71.201,1.841,107.95,.47,.024,.059,0xffebb1)
      light=b.mesh(material,false)
      light.name='Ore gallery speaker'
      const geometry=light.geometry
      r.cleanup.push(()=>{geometry.dispose();material.dispose()})
      r.group.add(light)
    }
    age=.001;light.visible=true
    for(const t of [0,.37,1.25,1.62,2.5,2.87]){
      note(417,.042,.325,t)
      note(851,.023,.232,t+.027)
      note(105,.035,.49,t+.128)
      note(418,.013,.421,t+.287)
    }
  },1.483,'push',r.yaw+pi)
  speaker.available=available
  r.activity.animate((dt,p)=>{
    // Room ticks pause while away. Count elapsed gameplay once, including that gap.
    const elapsed=p?.elapsed
    const step=elapsed!==undefined&&lastElapsed!==undefined?Math.max(dt,elapsed-lastElapsed):dt
    lastElapsed=elapsed
    if(!light||!age)return
    age+=step
    if(age>3.751){age=0;light.visible=false}
  })
}

function tram(r:Room,x:number,empty:boolean){
  const {m}=r,steel=0x6e5142,rust=empty?0xb87552:0x934b31
  const rnd=random(empty?1290:1289),w=empty?.593:.588
  m.frame(x,0,108.273,0,()=>{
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
    // Both rims are horizontal in the cart close-up.
    const pt=(x:number,y:number,z:number):V=>[x,.823+y,z]
    const pan=(u:number,v:number,i:number,j:number)=>{
      const a=pt(u*.816,-.307,v*.291),b=pt(i*.816,-.307,j*.291)
      const c=pt(i,.348,j*.414),d=pt(u,.348,v*.414)
      m.quad(a,b,c,d,rust,STEEL)
      m.quad(b,a,d,c,0xc38a64,STEEL)
      m.tube(d,c,.031,.031,0x975539,6,STEEL)
      for(let k=0;k<6;k++){
        const t=(k+.5)/6
        const v0=pt((u+(i-u)*t)*.96,.336,(v+(j-v)*t)*.398)
        const v1=pt((u+(i-u)*t)*1.051,.336,(v+(j-v)*t)*.448)
        m.tube(v0,v1,.018,.015,0x855034,7,STEEL)
      }
    }
    pan(-w,1,w,1);pan(w,1,w,-1);pan(w,-1,-w,-1);pan(-w,-1,-w,1)
    m.quad(pt(-w*.823,-.301,.3),pt(w*.823,-.301,.3),pt(w*.823,-.301,-.3),pt(-w*.823,-.301,-.3),steel)
    if(!empty){
      m.box(0,1.057,0,1.103,.179,.742,0x777365,STONE)
      for(let j=0;j<25;j++)specimen(m,rnd,(rnd()-.5)*1.021,1.162,(rnd()-.5)*.504,.298,rnd()*.137+.067,.236,rnd()>.571?0xb8b7a5:0xdacfb5,5)
    }
  })
}

function machinery(r:Room){
  const {m}=r
  tram(r,-65.598,true);tram(r,-67.027,false)
  m.frame(-68.85,0,108.061,0,()=>{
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
