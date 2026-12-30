import {mounted} from './things/campus-building-registry/presentation.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {book,cup,half,ink,ivory,pi,silver} from './furniture.ts'
import {local} from './geo.ts'
import type {desks} from './health-furniture.ts'
import {hallHeights,officeYaw} from './health-plan.ts'
import {BRICK,GLASS,LIGHT,PLASTER,STEEL,PAINT,TILE,WOOD} from './mesh.ts'
import {swingDoors} from './room-door.ts'
import type {Room} from './room.ts'

type Grid=ReturnType<typeof desks>
const plaster=0xf1efe9,bronze=0x302927,stone=0x856f60,aluminium=0xc8c7c2
const chalk=0x49413f,glass=0xaec1bc

// The two rows bend around the 1502 light well. The sled chairs back
// onto the through aisle. The opposite wall has benches at the lounge.
function counters(r:Room,q:Grid){
  const {m}=r
  for(const [x,z,a,n] of [[99.489,-38.956,half,3],[94.226,-45.067,pi,4]]){
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*1.812
      const [X,Z]=local(x,z,a,u,.324)
      q.inGrid(X,Z,a,()=>{
        m.box(0,.736,0,1.8,.046,.614,0x393533,WOOD)
        for(const s of [-1,1]){
          m.box(s*.731,.381,0,.055,.68,.093,0x797877,STEEL)
          m.box(s*.731,.041,0,.058,.051,.53,0x71706c,STEEL)
        }
        m.box(0,.537,-.293,1.808,.133,.065,0x504948,STEEL)
        for(const t of [-.461,.461]){
          m.box(t,.537,-.256,.096,.08,.016,0x806f68,STEEL)
          for(const k of [-.023,.023])m.face(t+k,.537,-.246,.015,.025,ink)
        }
        if(i===0)book(m,.078,.762,.037,.176,0x42847e)
        if(i===2)cup(m,.631,.763,-.06)
      })
      q.block(X,Z,1.799,.59,a,.769)
      for(const t of [-.437,.437]){
        const [U,V]=local(X,Z,a,t,.557)
        q.inGrid(U,V,a,()=>{
          for(const s of [-1,1]){
            const off=s*.212
            m.tube([off,.044,.247],[off,.044,-.25],.014,.014,silver,5,STEEL)
            m.tube([off,.044,-.25],[off,.441,-.102],.013,.013,silver,5,STEEL)
            m.tube([off,.441,-.102],[off,.451,.157],.013,.013,silver,5,STEEL)
          }
          m.box(0,.461,0,.448,.061,.435,0x302d2e,PLASTER)
          for(let i=0;i<3;i++)m.box(0,.546+i*.116,.202+i*.022,.443-i*.014,.128,.039,0x3a3635,PLASTER)
        })
        q.block(U,V,.439,.473,a,.848)
        if(i===1&&t<0)r.patron('study',...q.point(U,V),a+officeYaw+pi)
        else r.seat(...q.point(U,V),a+officeYaw+pi)
      }
    }
  }
}

function bench(r:Room,q:Grid,x:number,z:number,a:number,w:number){
  const {m}=r
  q.inGrid(x,z,a,()=>{
    for(let i=0;i<6;i++)m.box(0,.431,(i-2.5)*.077,w,.082,.072,i%2?0xc28450:0xb67441,WOOD)
    for(const s of [-1,1]){
      for(const t of [-1,1])m.box(s*(w/2-.194),.224,t*.189,.036,.378,.036,ink,STEEL)
      m.box(s*(w/2-.194),.047,0,.039,.048,.415,ink,STEEL)
    }
  })
  q.block(x,z,w,.447,a,.461)
  const n=Math.floor(w/.58)
  for(let i=0;i<n;i++)r.seat(...q.point(...local(x,z,a,w*((i+.5)/n-.5),.037)),a+officeYaw)
}

// Projected wall and floor points put the doorway about 67 cm south of
// the older BMH-01 symbol. Keep the side panels out of the current pair.
function doors(r:Room,q:Grid){
  const {m}=r
  const bronzeDoor=101.014
  swingDoors(r,...q.point(bronzeDoor,-29.927),officeYaw,1.769,{
    name:'BMH Green',style:'grid',height:2.185,color:bronze
  })
  swingDoors(r,...q.point(84.365,-47.573),officeYaw+half,1.823,{
    name:'Hallman vestibule',style:'glass',height:2.159,swing:-1,color:aluminium
  })
  swingDoors(r,...q.point(90.132,-49.734),officeYaw,.988,{
    name:'BMH 1502 north',style:'glass',height:2.24,swing:-1,hinge:1,color:bronze
  })
  swingDoors(r,...q.point(86.20,-49.73),officeYaw,.806,{
    name:'Stair F',style:'panel',height:2.237,swing:1,hinge:1,color:ivory
  })
  swingDoors(r,...q.point(88.668,-44.991),officeYaw+pi,.927,{
    name:'BMH 1016',style:'timber',height:2.224,swing:-1,hinge:-1
  })
  for(const [x,z,w,a,c] of [[99.773,-29.936,.689,0,bronze],[102.985,-29.936,2.11,0,bronze],
    [84.362,-46.221,.855,half,aluminium],[84.362,-48.804,.621,half,aluminium]]){
    const h=c===bronze?2.247:2.318
    const [u,v]=q.point(x,z)
    r.glass.face(u,h*.5,v,w,h,0xb2c5c4,0,a+officeYaw)
    q.inGrid(x,z,a,()=>{
      for(const i of [-1,1])m.box(i*(w-.047)*.5,h*.5,0,.061,h,.122,c,STEEL)
      if(w>1)for(const u of [-.431,.502]){
        m.box(u,h*.5,0,.084,h,.122,c,STEEL)
        if(u<0)m.box(-.281,h*.5,0,.311,h,.119,c,STEEL)
      }
      for(const y of c===bronze?[.041,.598,1.107,1.656,2.213]:[.117,.993,2.199])
        m.box(0,y,0,w,c===bronze?.078:.145,.119,c,STEEL)
    })
    q.block(x,z,w,.104,a,h)
  }
  // Brick at the south side of the vestibule continues into the left
  // return of 1005. Its upper two windows face the entry.
  q.inGrid(99.496,-27.532,half,()=>{
    m.box(0,1.378,0,4.622,2.756,.09,0x9d6d54,BRICK)
    m.box(.03,1.599,.061,2.117,.869,.089,0xc3bcb0,STEEL)
    m.box(.03,1.599,.103,2.024,.797,.031,0x41413e,GLASS)
  })
  q.inGrid(101.693,-30.848,0,()=>{
    m.box(0,2.514,0,4.659,.536,8.76,0xeee9df,PLASTER)
    for(const u of [-1.561,1.329])for(const v of [-2.824,.1,3.114])
      m.box(u,2.226,v,.164,.041,1.316,0xfff5df,LIGHT)
  })
  q.inGrid(84.364,-47.469,half,()=>{
    m.box(0,2.832,0,4.492,1.069,.172,plaster,PLASTER)
    for(const [u,w] of [[-1.97,.57],[1.974,.549]])m.box(u,1.147,0,w,2.307,.17,plaster,PLASTER)
  })
  for(const z of [-45.505,-49.425])q.block(84.364,z,.162,.584,0,2.342)
  q.inGrid(86.91,-47.484,0,()=>{
    m.box(0,2.794,0,5.231,.774,4.473,plaster,PLASTER)
    for(const u of [-.913,.922]){
      m.box(1.229,2.365,u,1.784,.088,.118,silver,STEEL)
      m.box(1.229,2.319,u,1.739,.023,.099,0xfff6e4,LIGHT)
      for(const v of [-1.865,-.425])m.post(v,2.391,u,.024,.052,0xfff3e1,9,.052,LIGHT)
    }
    r.label('EXIT',2.399,2.297,-.106,.361,.189,half,0xb83c33,ivory)
    r.label('EXIT',2.381,2.297,-.106,.361,.189,-half,0xb83c33,ivory)
  })
}

function association(r:Room,q:Grid){
  const {m}=r
  for(const z of [-43.843,-38.827]){
    const south=z> -41
    q.inGrid(104.142,z,-half,()=>{
      m.box(0,1.189,0,3.18,2.376,.031,0x9cbcb7,PAINT)
      m.box(0,2.576,0,3.199,.409,.069,bronze,STEEL)
      m.box(0,.071,0,3.199,.112,.077,bronze,STEEL)
      for(const s of [-1,1])m.box(1.569*s,1.383,0,.062,2.746,.093,bronze,STEEL)
      if(south)r.label('HEALTH',0,1.362,.029,2.934,1.101,0,0x96b7b4,0x1c8993,'shop')
    })
    bench(r,q,103.741,z+(south?.183:-.148),-half,1.964)
  }
  swingDoors(r,...q.point(104.171,-41.331),officeYaw-half,1.717,{
    name:'AHSUM',height:2.263,style:'timber',swing:-1,color:0xdd9850
  })
  q.inGrid(104.067,-36.18,-half,()=>{
    m.box(0,1.457,0,2.082,2.914,.086,stone,PAINT)
    m.box(0,.424,.247,.394,.827,.364,0x898483,STEEL)
    m.box(0,.803,.247,.443,.123,.431,ink)
    m.box(0,.859,.247,.344,.017,.329,0x191b1d)
  })
  q.block(103.814,-36.18,.413,.426,0,.89)
}

function gallery(r:Room,q:Grid){
  const {m}=r
  // The chamfer points into the elbow of the corridor. The only open
  // upper wall on the CAD plan is the glazed side above the study tables.
  const high=hallHeights[2],top=hallHeights[3]-.26
  for(const [x,z,a,w,lit] of [[94.813,-47.827,0,10.646,1],[101.138,-46.748,-pi/4,3.424,1],
    [102.241,-40.468,-half,10.568,1],[100.916,-35.227,pi,2.979,0],
    [99.493,-40.144,half,9.904,0],[94.461,-45.114,pi,9.988,0],[89.547,-46.557,half,2.926,0]]){
    q.inGrid(x,z,a,()=>{
      const y=2.391
      m.box(0,(top+y)/2,0,w+.046,top-y,.062,plaster,PLASTER)
      m.box(0,y,0,w+.047,.066,.078,ivory,PLASTER)
      const corner=Math.abs(a+pi/4)<.01
      const begin=lit?4.451:high-.372,end=lit?5.154:top-.522
      m.box(0,(begin+end)/2,.047,w,end-begin,.044,bronze,STEEL)
      const count=Math.max(2,Math.ceil(w/1.216))
      for(let i=0;i<count;i++){
        const u=((i+.5)/count-.5)*w
        const c=lit?i%2?0x575453:0x716663:a===half?0x81999a:0x565c5f
        m.box(u,(begin+end)/2,.074,w/count-.057,end-begin-.073,.026,c,GLASS)
      }
      if(!lit&&w>8){
        m.box(0,2.813,.059,w-.346,.461,.11,bronze,STEEL)
        for(let j=0;j<5;j++)m.box((j-2)*(w-.35)/5,2.813,.119,(w-.35)/5-.068,.412,.018,0x555759,GLASS)
      }
      if(lit){
        for(const u of corner?[-.994,.994]:[-4.046,-1.37,1.37,4.046]){
          m.box(u,3.571,.151,.153,.142,.233,bronze,STEEL)
          m.box(u,3.571,.292,.235,.464,.211,0x5c352b,STEEL)
          m.box(u,3.325,.292,.184,.034,.167,0xfff3db,LIGHT)
          m.box(u,3.817,.292,.184,.034,.167,0xfff3db,LIGHT)
        }
        if(corner){
          // The four quadrants mount directly to the wall, with no backplate.
          for(const [i,c] of [0xffdc27,0xdadadd,0x27232b,0xe3393e].entries()){
            const arc=(n:number):[number,number,number]=>{
              const a=(i-.5+n/12)*half
              return [.451*Math.cos(a),3.582+.451*Math.sin(a),.058]
            }
            for(let k=0;k<12;k++)m.tri([0,3.582,.058],arc(k),arc(k+1),c,PAINT)
          }
          r.label('FACULTY OF HEALTH',0,2.649,.041,2.731,.301,0,plaster,ink,'shop')
        }
      }
    })
  }
  for(const [x,z,a] of [[95.021,-48.925,0],[103.181,-39.882,-half]]){
    q.inGrid(x,z,a,()=>{
      m.box(0,2.883,0,10.973,.936,1.948,0xebe7df,PLASTER)
      for(let i=0;i<5;i++)m.box(0,2.411,.542+i*.048,10.82,.011,.031,bronze)
      for(let i=-2;i<=2;i++){
        m.box(i*2.174,2.367,-.296,1.906,.109,.127,0x8c8882,STEEL)
        m.box(i*2.174,2.31,-.296,1.854,.018,.108,0xfffbec,LIGHT)
      }
    })
  }
  q.inGrid(101.138,-46.748,-pi/4,()=>{
    m.box(0,2.868,-.854,3.56,.927,1.378,0xebe7df,PLASTER)
    m.box(0,2.401,-.223,2.945,.021,.084,0x5c574f,STEEL)
  })
}

function displays(r:Room,q:Grid){
  const {m}=r
  for(const [x,w] of [[96.671,11.632],[88.312,2.358]])q.inGrid(x,-49.674,0,()=>{
    m.box(0,1.441,0,w,2.882,.067,stone,PAINT)
    for(let i=1;i<5;i++)m.box(0,i*.595,.034,w,.007,.009,0x9c816b,PAINT)
  })
  q.inGrid(95.627,-49.532,0,()=>{
    m.box(0,1.607,0,1.297,.768,.092,ink,STEEL)
    r.label('Health events',0,1.607,.05,1.253,.724,0,0xb3dbde,ink,'shop')
    m.box(0,2.41,0,.032,.884,.039,silver,STEEL)
  })
  for(const [x,z,a] of [[98.168,-49.596,0],[99.504,-38.058,half]]){
    q.inGrid(x,z,a,()=>{
      m.box(0,1.567,0,.839,.849,.021,ink)
      r.label('Health story',0,1.567,.016,.825,.829,0,ink,ivory,'shop')
    })
  }
  q.inGrid(94.854,-45.119,pi,()=>{
    for(let i=0;i<4;i++){
      const u=(i-1.5)*1.077,h=i%2?.947:1.357
      m.box(u,1.63,0,1.083,h,.041,ink,STEEL)
      if(i%2)m.box(u,1.63,.021,1.043,h-.046,.028,0xbcb1a5,STEEL)
      else r.label(i?'Health motion':'Health water',u,1.63,.028,1.05,h-.031,0,ink,ivory,'shop')
    }
  })
  q.inGrid(93.823,-49.328,0,()=>{
    m.box(0,.468,0,1.283,.886,.601,0x272727,STEEL)
    m.box(0,1.011,-.233,1.287,.287,.098,ink,STEEL)
    for(const [i,label] of ['WASTE','RECYCLE','PAPER'].entries()){
      const x=(i-1)*.419,c=[0x3b3938,0x2179a3,0x4b89ae][i]
      m.box(x,.926,0,.407,.025,.572,c)
      m.box(x,.939,0,.319,.018,.221,0x151418)
      m.face(x,.477,.304,.392,.76,0x201f20)
      m.face(x,.652,.308,.065,.04,0x54504f)
      r.label(label,x,1.049,-.178,.393,.128,0,c,ivory)
    }
  })
  q.block(93.823,-49.328,1.288,.631,0,1.152)
  q.inGrid(88.463,-49.32,0,()=>{
    m.box(0,.49,0,.932,.667,.626,ivory,PLASTER)
    m.box(0,.821,0,.978,.059,.667,aluminium,STEEL)
    for(const s of [-1,1])for(const t of [-1,1])m.post(s*.352,.018,t*.201,.139,.053,ink,6)
  })
  q.block(88.463,-49.32,.954,.624,0,.852)
  q.tag('1   STAIR F',85.663,-49.62,0,.556,chalk,1.527)
  q.inGrid(101.256,-49.616,0,()=>{
    m.box(0,1.141,0,1.329,2.278,.076,0x4d413a,STEEL)
    m.box(0,1.167,.036,1.268,2.143,.036,0x473c34,PAINT)
    m.box(0,1.513,.057,.212,.291,.013,ivory)
    m.box(.561,.981,.084,.054,.055,.072,aluminium,STEEL)
  })
}

function courtyard(r:Room,q:Grid){
  const m=r.m
  doors(r,q)
  swingDoors(r,...q.point(73.389,-47.57),officeYaw+half,1.834,{
    name:'Hallman North',style:'glass',height:2.083,swing:1,color:aluminium
  })
  q.zone('BMH 1801 · Lobby',78.855,-47.388,10.936,4.73)
  q.inGrid(73.38,-47.571,half,()=>{
    m.box(-2.214,1.354,0,.801,2.761,.169,plaster,PLASTER)
    m.box(1.808,1.354,0,.815,2.761,.169,plaster,PLASTER)
    m.box(-.144,2.953,0,4.973,.942,.162,plaster,PLASTER)
    m.box(-.188,2.502,0,3.257,.089,.112,aluminium,STEEL)
    for(const x of [-1.778,-.938,0,.938,1.344]){
      m.box(x,2.314,0,.051,.388,.128,aluminium,STEEL)
    }
    for(const [x,w] of [[-1.361,.816],[1.169,.363]]){
      for(const y of [.139,.941,2.114])m.box(x,y,0,w,y<.4?.271:.104,.093,aluminium,STEEL)
      for(const s of [-1,1])m.box(x+s*w*.5,1.09,0,.069,2.184,.118,aluminium,STEEL)
    }
    for(const [i,line]of ['Indigenous','Gathering','Space','LHN 3701'].entries())
      r.label(line,-1.367,1.504-i*.141,.074,.703,.136,0,0x514943,ivory)
    m.box(-1.364,1.322,.057,.787,.601,.016,0x514943)
    m.box(-1.364,1.767,.027,.064,.129,.027,ivory)
    m.box(-1.426,1.805,.027,.122,.053,.026,ivory)
    m.tube([1.722,.963,.083],[1.722,.963,.124],.052,.052,silver,9,STEEL)
  })
  for(const [z,w] of [[-46.213,.827],[-48.734,.401]]){
    const [x,v]=q.point(73.378,z)
    r.glass.face(x,1.226,v,w,2.491,0xcacbc6,0,half+officeYaw)
  }
  const [x0,z0]=q.point(73.378,-47.571)
  r.glass.face(x0,2.302,z0,1.854,.362,glass,0,half+officeYaw)
  for(const [z,w] of [[-45.812,1.614],[-49.135,1.221]])q.block(73.38,z,.134,w,0,2.733)
  q.inGrid(79.756,-47.064,0,()=>{
    m.post(0,0,0,r.h,.111,bronze,16,.111,STEEL)
    m.post(0,0,-2.341,r.h,.109,bronze,16,.109,STEEL)
    for(let i=-4;i<5;i++)m.box(i*1.176,3.173,1.026,.114,.177,1.719,bronze,STEEL)
    m.box(-.923,3.179,.116,11.537,.212,.146,bronze,STEEL)
    m.box(-.923,2.998,-1.172,11.537,.166,2.506,bronze,STEEL)
    for(let j=0;j<15;j++)m.box(-.923,2.909,-.025-j*.167,11.515,.074,.157,0xb77d50,WOOD)
    for(const s of [-1,0,1]){
      m.post(s*3.11,2.861,-1.19,.041,.084,0xfff1d6,10,.084,LIGHT)
    }
    m.box(-3.791,2.731,-1.229,.109,.228,.392,ink)
    r.label('EXIT',-3.854,2.732,-1.229,.341,.171,-half,ink,0xf65546)
    r.label('EXIT',-3.732,2.732,-1.229,.341,.171,half,ink,0xf65546)
  })
  q.block(79.756,-47.064,.174,.174,0,r.h)
  q.block(79.756,-49.405,.174,.174,0,r.h)
  q.inGrid(79.789,-45.276,pi,()=>{
    for(const [j,item] of [mounted('BMH').code+'   •   1034',mounted('EXP').code+'  •  1689','LHN  •  3701'].entries()){
      m.box(0,1.521-j*.128,0,1.103,.101,.027,0x555552,STEEL)
      r.label(item,0,1.521-j*.128,.021,.991,.094,0,0x555552,ivory)
    }
  })
  bench(r,q,81.986,-45.603,pi,2.794)
  for(const [x,z,a,w] of [[79.674,-45.469,pi,1.47],[74.921,-49.634,0,1.419]]){
    q.inGrid(x,z,a,()=>{
      m.box(0,.234,0,w,.367,.327,0xf1eee9,STEEL)
      m.box(0,.132,.163,w-.174,.098,.024,bronze)
      m.box(0,.419,0,w-.111,.026,.198,0x302f2e,STEEL)
    })
    q.block(x,z,w,.326,a,.462)
  }
  q.carpet(75.55,-45.79,1.93,1.613,0x686768)
  q.carpet(76.937,-49.057,1.932,1.617,0x686768)
}

// BMH-01 and BMH-02 register the two angled walls and the upper cut.
// The continuous walk at 3:30–4:13 shows the fittings and desk positions.
export function matthewsFoyer(r:Room,q:Grid){
  q.zone('BMH 1502 · Foyer',94.043,-47.428,13.561,4.66)
  q.zone('BMH 1502 · Foyer',101.7,-39.164,4.59,13.925)
  counters(r,q)
  association(r,q)
  gallery(r,q)
  displays(r,q)
  courtyard(r,q)
  for(const [x,z,w,d] of [[101.762,-37.809,4.593,15.559],[95.557,-47.44,13.779,4.495],[86.671,-47.431,4.793,4.263]]){
    q.inGrid(x,z,0,()=>r.m.horizontal(0,.008,0,w,d,0xded4c9,TILE))
  }
  q.inGrid(101.757,-28.545,0,()=>r.m.horizontal(0,.009,0,4.583,2.726,0xb9a189,TILE))
  for(const k of [0,1]){
    const type=k?'drinks':'vend'
    const v=k?-27.629:-28.789
    q.prop(type,103.548,v,-half)
    q.block(103.548,v,1.095,.827,-half,1.946)
    r.counter(k?boardText('city.counter.get-a-drink'):boardText('city.counter.vending-machine'),...q.point(103.101,v),k?'drink':'snack')
  }
  // The louvres need 152 mm of open air before the short return.
  q.fountain(110.737,-48.5125,pi)
  q.tag('WASHROOMS',109.311,-49.842,0,1.182)
  q.tag(mounted('EXP').code+'  •  '+mounted('LHI').code,85.128,-44.682,0,1.266)
}
