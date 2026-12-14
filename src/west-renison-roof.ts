import {BRICK,ROOF,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {boxRing,segments,type Ring} from './geo.ts'
import {half,iron,trim} from './west-shell.ts'
import {renOrigin,renYaw,renRoofs,institute,eliBack,tower,library,upper,
  dorm,west,kitchen,bede,extension,linkSouth,porch,south,annex,founderTop} from './west-renison-plan.ts'

const limestone=0xb5a187,calcium=0xdfdcd1,white=0xe3e2de
const deck=(m:Batch,p:Ring,y:number,c:number)=>m.slab(p,y,c,ROOF)
function seam(m:Batch,p:Ring,from:number,to:number,col=calcium){
  for(const [[x,z],[u,v],len,a] of segments(p))m.box((x+u)*.5,(from+to)/2,(z+v)*.5,
    len+.162,to-from,.217,col,col===limestone?BRICK:STONE,a)
}

// Luxton has one long ridge across the classrooms, with a perpendicular
// series of short folds over the west residence. The two wings flanking
// Founders have one continuous ridge in the other direction.
function folds(m:Batch,x0:number,x1:number,z0:number,z1:number,count:number,edge:number,high:number,near:boolean,shift=0){
  const left=x0-.328,right=x1+.324
  const d=(z1-z0)/count
  for(let j=0;j<count;j++){
    const a=z0+d*j,b=a+d/2+shift,c=a+d
    for(const side of [-1,1]){
      const ridge=(x:number):V=>[x,high,b]
      const eave=(x:number):V=>[x,edge,side>0?c:a]
      if(side>0)m.quad(eave(left),eave(right),ridge(right),ridge(left),white,ROOF)
      else m.quad(ridge(left),ridge(right),eave(right),eave(left),white,ROOF)
      const x=side>0?right:left
      const r:V=[x,high,b],v:V=[x,edge-.015,c],u:V=[x,edge-.015,a]
      if(side>0)m.tri(v,u,r,trim,STEEL)
      else m.tri(u,v,r,trim,STEEL)
      const x2=side>0?x1:x0
      for(const z of [a,c])m.tube([x,edge,z],r,.045,.052,calcium,5,STEEL)
      m.box(x2,edge-.17,b,.586,.309,d+.009,calcium,STEEL)
    }
    if(near){
      m.box((right+left)/2,high,b,right-left,.029,.121,trim,STEEL)
      if(shift>.5){
        const n=Math.ceil((right-left)/.975)
        for(let i=1;i<n;i++){
          const u=left+(right-left)*i/n
          for(const z of [a,c])m.tube([u,edge,z],[u,high,b],.036,.036,white,5,STEEL)
        }
      }
      m.box((right+left)/2,edge+.017,a,right-left,.058,.093,trim,STEEL)
    }
  }
  for(const z of [z0,z1])m.box((x0+x1)/2,edge-.137,z,x1-x0+.686,.284,.153,white,STEEL)
}

function chancel(m:Batch){
  const p:Ring=[[-16.286,30.057],[-16.286,39.217],[-14.886,40.659],[-7.383,40.659],
    [-5.385,38.725],[-5.385,30.132],[-7.065,28.384],[-14.714,28.384]]
  const apex:V=[-10.459,16.773,36.168]
  for(const [a,b,len,angle] of segments(p,true)){
    m.tri([a[0],16.491,a[1]],[b[0],16.491,b[1]],apex,0x9c9385,ROOF)
    m.box((a[0]+b[0])*.5,16.636,(a[1]+b[1])*.5,len+.191,.172,.307,calcium,STONE,angle)
  }
  m.box(-8.377,16.075,29.669,11.718,.176,3.448,0x8e8376,ROOF)
  seam(m,[[-14.236,28.032],[-2.518,28.032]],13.094,16.169,limestone)
  seam(m,[[-14.236,28.032],[-14.236,30.296]],13.094,16.172,limestone)
  seam(m,[[-5.385,29.198],[-5.385,31.444],[-2.511,31.444]],13.113,16.28)
  m.post(-10.459,16.649,36.168,.817,1.158,0x495b5a,8,1.186,STEEL)
  m.post(-10.459,17.466,36.168,.376,1.203,0x5c7974,8,.154,STEEL)
  m.post(-10.459,17.824,36.168,1.533,.054,iron,6,.051,STEEL)
  m.box(-10.459,18.952,36.168,.771,.089,.08,iron,STEEL)
}

function airHandler(m:Batch,x:number,z:number,y:number,w:number,d:number,h:number){
  m.box(x,y+.124,z,w+.235,.249,d+.235,iron,STEEL)
  m.box(x,y+h*.5,z,w,h,d,trim,STEEL)
  for(const k of [-1,1]){
    m.box(x,y+h*.516,z+d*.5*k,w*.911,h*.622,.074,iron,SLATS)
    for(let i=1;i<=3;i++)m.box(x+w*(i/4-.5),y+.576*h,z+(d+.051)*.5*k,.074,h*.78,.059,trim)
    m.post(x+w*.245*k,y+h,z,.081,d*.323,iron,11,d*.294,SLATS)
  }
}

// The two plant enclosures are conspicuous from the residence lot.
// Their pale perforated screens stand clear of the darker grilles.
function linkScreens(m:Batch,near:boolean){
  const bottom=16.917,top=18.836,height=top-bottom,mid=(top+bottom)*.5
  for(const [a,b,z] of [[-.286,9.891,33.063],[18.305,27.843,33.159]]){
    const width=b-a,n=Math.round(width/.381),back=28.416
    for(const u of [a,b])m.box(u,mid,(z+back)/2,.112,height,z-back,0xc7c8c4,STEEL)
    for(const v of [z,back])m.box((a+b)/2,mid,v,width,height,.105,0xd4d6d4,STEEL)
    if(!near)continue
    for(let i=0;i<n;i++)for(let j=0;j<5;j++)
      m.face(a+(i+.5)*width/n,bottom+.219+j*.365,z+.055,.176,.172,0x737879,SLATS)
    for(let i=0;i<=6;i++){
      const u=a+width*i/6
      m.post(u,bottom-.142,z+.082,height+.194,.025,0xadb1b0,5)
      m.tube([u,top-.113,z-.118],[u,bottom-.08,z-.911],.024,.024,trim,5,STEEL)
    }
  }
}

export function renRoof(m:Batch,near:boolean){
  const h=renRoofs
  m.frame(renOrigin[0],0,renOrigin[1],renYaw,()=>{
    deck(m,[...institute,[-10.272,-35.296],...eliBack],h.institute-.174,0x928e84)
    // The lower return in the south-east corner of the Institute spans
    // the double height atrium and links back to the academic corridor.
    deck(m,boxRing(-13.7275,-34.3675,19.491,12.953,0),h.atrium-.207,0x988f82)
    seam(m,[[-23.473,-35.296],[-10.272,-35.296],eliBack[0]],h.atrium-.32,h.institute,limestone)
    deck(m,upper,h.renison-.193,0x96928b)
    deck(m,boxRing(-1.9095,-24.6275,4.145,6.527,0),h.tower-.282,0x948778)
    seam(m,[[-23.473,-27.891],tower[2]],h.atrium-.591,h.renison)
    seam(m,[[-18.563,-5.476],[-18.563,-.735],[-2.779,-.735]],13.478,h.renison)
    deck(m,library,h.library-.231,0xaaa493)
    seam(m,[[7.849,-19.265],[7.849,-.735]],h.library-.324,h.renison)
    // The little roof patio on the east side postdates the laser flight.
    for(let i=0;i<9;i++)for(let j=0;j<19;j++)
      m.horizontal(8.807+.618*i,h.library-.152,-18.63+.881*j,.604,.864,(i+j)%2?0x989996:0xb8b6ad,STONE)
    for(const p of [[13.923,-10.358,.066,16.601],[10.84,-2.114,6.247,.069],[10.84,-18.606,6.237,.068]]){
      const [x,z,w,d]=p
      m.box(x,h.library+.801,z,w,.072,d,trim,STEEL)
      const n=Math.ceil(Math.max(w,d)/1.781)
      for(let j=0;j<=n;j++)m.post(x+w*(j/n-.5),h.library-.171,z+d*(j/n-.5),.957,.027,iron,6)
    }
    folds(m,-48.863,-16.132,-5.573,8.367,1,13.558,15.182,near,.064)
    deck(m,boxRing(-9.4555,1.072,13.353,3.614,0),h.luxton-.172,0xd9d5cc)
    seam(m,[[-48.577,4.138],west[2]],h.west-.384,13.559,limestone)
    seam(m,[kitchen[0],[-16.132,8.253],[-16.132,2.879],[-2.779,2.879]],h.kitchen-.107,13.57,limestone)
    seam(m,[[-16.132,2.879],[-2.779,2.879]],13.561,15.041,limestone)
    deck(m,[...kitchen,[-16.132,8.253]],h.kitchen-.277,0x817b71)
    deck(m,extension,h.extension-.207,0xa19889)
    deck(m,[dorm[3],...west,[-48.577,2.758]],h.west-.208,0x969184)
    deck(m,[...dorm,[-54.598,2.758]],h.dorm-.91,0xc6c4bd)
    folds(m,-67.81,-54.598,-31.243,2.244,9,12.061,12.641,near)
    m.box(-57.634,13.242,1.017,6.136,2.876,6.297,limestone,BRICK)
    seam(m,[[-54.598,4.143],[-48.577,4.143]],h.west-.2,14.126,limestone)
    seam(m,[[-48.577,2.758],[-48.577,4.143]],h.west-.2,14.126,limestone)
    m.box(-57.634,14.669,1.017,6.298,.083,6.432,trim,ROOF)
    m.box(-51.627,14.126,1.881,6.031,.096,4.696,trim,ROOF)
    deck(m,[[-16.132,2.879],kitchen[2],bede[0],[-2.511,29.198],linkSouth[0],[-2.511,22.527],
      [-3.108,22.527],[-3.108,19.037],[ -2.779,19.037],[-2.779,2.879]],h.great-.236,white)
    seam(m,[[-16.132,8.253],[-16.132,26.139]],h.kitchen-.385,h.great)
    seam(m,[extension[3],extension[0]],h.extension-.219,h.great)
    seam(m,[bede[0],[-5.385,29.198],bede[7]],h.great-.362,h.chapel)
    deck(m,bede,h.chapel-.357,0x918479)
    chancel(m)
    deck(m,[...linkSouth,[28.461,24.576],porch[2],[-2.511,22.527]],h.link-.276,0x92918c)
    seam(m,[[-2.511,22.527],linkSouth[0]],h.great-.366,h.link)
    seam(m,[porch[1],linkSouth[2]],h.founders-.32,h.link,limestone)
    deck(m,[linkSouth[2],...south,[41.666,31.389],[28.393,31.389]],h.south-.948,0xc9c5bf)
    m.frame(0,0,0,half,()=>{
      folds(m,-59.263,-31.384,28.393,41.666,1,15.139,15.962,near,.524)
      folds(m,-9.307,14.683,34.462,47.144,1,11.962,12.682,near,-.018)
    })
    m.box(36.48,15.346,60.37,6.318,.386,2.426,calcium,STEEL)
    seam(m,[[28.393,31.389],[41.666,31.389],south[6]],h.founders-.273,h.south-.676)
    deck(m,[porch[1],[28.461,31.389],[41.666,31.389],south[6],[48.996,37.268],founderTop[0],
      founderTop[6],porch[0]],h.founders-.74,white)
    folds(m,34.462,48.996,9.307,37.268,12,13.855,14.343,near,.066)
    m.box(31.398,15.243,29.112,6.009,3.218,9.088,limestone,BRICK)
    m.box(31.399,16.892,29.112,6.129,.135,9.194,trim,ROOF)
    airHandler(m,33.845,30.543,16.971,4.381,5.089,.957)
    seam(m,[[34.462,9.307],[47.144,9.307]],h.east-.75,h.founders-.633)
    deck(m,founderTop.slice(1),h.east-.821,0xd3cfc5)
    deck(m,boxRing(64.2215,12.037,10.299,31.096,0),h.annex-.491,0x948f83)
    deck(m,boxRing(64.2215,31.304,10.299,7.438,0),9.749,0x948f83)
    seam(m,[[59.072,27.585],[69.371,27.585]],9.729,h.annex)
    deck(m,boxRing(54.034,27.718,10.076,6.411,0),h.walk-.269,0x968c80)
    seam(m,[annex[0],annex[5]],h.walk-.263,h.annex)
    seam(m,[[48.996,30.923],[48.996,24.512]],h.walk-.331,h.founders-.4,limestone)
    for(const [x,z] of [[4.306,31.583],[22.982,31.483]])airHandler(m,x,z,h.link-.274,6.717,2.237,1.866)
    linkScreens(m,near)
    if(!near)return
    for(const [x,z] of [[-16.203,-17.433],[-11.03,-14.916],[-8.453,-14.914],[-11.041,-8.39],[-10.623,-4.271],[-1.302,-7.869]])
      airHandler(m,x,z,h.renison-.191,1.23,1.148,.664)
    airHandler(m,-20.265,16.426,h.kitchen-.276,5.129,3.134,1.372)
    airHandler(m,-19.842,23.281,h.kitchen-.276,2.896,2.586,1.296)
    airHandler(m,-30.141,21.936,h.kitchen-.276,4.436,1.918,2.192)
    airHandler(m,65.547,14.773,h.annex-.49,1.668,1.75,1.048)
    airHandler(m,63.395,31.595,9.747,3.914,2.125,.787)
    for(let j=0;j<3;j++)for(let i=0;i<6;i++)m.post(-47.729+i*5.633,h.institute-.214,-54.383+j*6.371,.276,.117,trim,7)
  })
}
