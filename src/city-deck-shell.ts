import {GLASS,STEEL,STONE,PAINT,SOIL,LIGHT,type Batch} from './mesh.ts'
import {local,random} from './geo.ts'
import {deckAngle,deckPoint,deckLevel,deckStairs,deckStops,deckPots,deckMasts,bays,rampLevel,rampStart,rampEnd,rampWest,rampEast,gridSupports,crossRows} from './city-deck.ts'

const shade=0x877e71,concrete=0xaea699,sand=0xbeb5a8,iron=0x3f4545,glazing=0x2c484b,zinc=0x8d9491
function stairBoxes(m:Batch,close:boolean){
  for(const {u,v,a,base,cap} of deckStairs)m.frame(u,0,v,a,()=>{
    const H=cap-base
    m.box(0,cap-.106,0,3.947,.212,6.912,sand,STONE)
    m.box(0,cap+.029,0,3.642,.066,6.56,0x797874,STEEL)
    for(const side of [-1,1]){
      m.box(side*1.904,base+H*.5,0,.123,H,6.78,shade,STONE)
      m.box(side*1.964,base+H*.5,.004,.025,H-.429,6.11,glazing,GLASS)
      for(const z of [-3.302,3.31])m.box(side*1.856,base+H*.5,z,.234,H,.302,concrete,STONE)
      for(const y of [deckLevel-.1,deckLevel+1.86])m.box(side*1.967,y,0,.093,.086,6.199,zinc,STEEL)
      for(const z of [-1.862,0,1.862])m.box(side*1.969,base+H*.5,z,.058,H-.22,.052,zinc,STEEL)
    }
    m.box(0,base+H*.5,-3.388,3.66,H,.117,glazing,GLASS)
    for(const y of [base+.2,deckLevel-.098,deckLevel+1.754])m.box(0,y,-3.443,3.763,.122,.057,iron,STEEL)
    for(const x of [-.697,.697])m.box(x,base+H*.5,-3.453,.059,H,.067,zinc,STEEL)
    m.box(0,base+H*.5,3.376,.144,H,.213,iron,STEEL)
    for(const [s,y,h] of [[-1,base+2.633,cap],[1,base-.12,deckLevel],[1,deckLevel+2.772,cap]]){
      m.box(.927*s,(y+h)*.5,3.399,1.77,h-y,.097,glazing,GLASS)
      m.box(.927*s,y,3.424,1.78,.108,.183,iron,STEEL)
    }
    if(!close)return
    const mid=(base+deckLevel)/2
    m.box(0,mid-.103,-2.552,3.709,.206,1.778,sand,STONE)
    const n=Math.round((deckLevel-base)/.327),rise=(deckLevel-base)/(n*2),d=4.1/n
    for(const s of [-1,1]){
      const start=s<0?base:deckLevel
      m.box(.945*s,start-.071,2.955,1.798,.142,1.038,sand,STONE)
      for(let k=0;k<n;k++){
        const y=start-(k+.5)*s*rise,z=2.437-(k+.5)*d
        m.box(.932*s,y-.092,z,1.81,.184,d+.004,concrete,STONE)
        m.box(.932*s,y+.005,z+s*(.022-d/2),1.793,.011,.034,iron,STEEL)
      }
      for(const x of [.085*s,1.714*s]){
        for(let j=0;j<=4;j++){
          const t=j/4,y=start+(mid-start)*t,z=2.437-4.1*t
          m.tube([x,y-.096,z],[x,y+.946,z],.022,.022,zinc,6,STEEL)
        }
        m.tube([x,start+.946,2.437],[x,mid+.946,-1.663],.036,.036,zinc,9,STEEL,false)
      }
    }
    m.box(0,cap-.259,-2.74,1.834,.106,.192,0xffefcf,LIGHT)
  })
}

function tops(m:Batch){
  const Y=deckLevel
  const rect=(x:number,z:number,r:number,b:number)=>m.box((x+r)/2,Y-.135,(z+b)/2,r-x,.27,b-z,concrete,STONE)
  rect(-7.02,-1.982,44.552,4.922)
  rect(48.486,-1.982,80.56,4.922)
  rect(-7.02,4.922,80.56,rampStart)
  rect(-7.02,rampStart,rampWest,63.869)
  rect(-.107,63.869,rampWest,67.79)
  rect(rampEast,rampStart,80.56,67.79)
  rect(rampWest,rampEnd,rampEast,67.79)
  rect(10.46,67.79,80.56,98.228)
  rect(10.46,98.228,73.672,102.17)
  const W=rampWest,E=rampEast,N=rampStart,S=rampEnd
  m.quad([W,Y,S],[E,Y,S],[E,rampLevel(N),N],[W,rampLevel(N),N],concrete,STONE)
  m.box(36.736,17.211,65.543,17.219,3.693,.103,shade,STONE)
  for(const [x,z,w,d] of deckStops){
    const h=x===27.975||x===45.485?5.145:1.72
    m.box(x,Y+1.196-h/2,z,w,h,d,sand,STONE)
    m.box(x,Y+1.194,z,w+.016,.048,d+.016,0xc7beb2,STONE)
  }
}
function stalls(m:Batch){
  const gold=0xe8c54b
  for(const {u,v,a,sloped} of bays){
    const stripe=(s:number)=>local(u,v,a,s,0)
    for(const s of [-1,1]){
      const [x,z]=stripe((a?1.3965:1.433)*s)
      const y=sloped?rampLevel(z):deckLevel
      m.box(x,y+.008,z,.086,.012,5.228,gold,PAINT,a)
    }
  }
  for(const u of [31.079,42.357]){
    const x=u<37?u-2.539:u+2.539
    for(let k=0;k<18;k++){
      const z=12.711+2.783*k,y=rampLevel(z)
      m.box(x,y+.057,z,.234,.146,1.487,shade,STONE)
    }
  }
}
function planters(m:Batch,close:boolean){
  const rand=random(5175),Y=deckLevel
  for(const [x,z] of deckPots){
    m.box(x,Y+.39,z,11,.78,2.4,0xbbaa90,STONE)
    m.box(x,Y+.796,z,10.76,.065,2.157,0x5a4832,SOIL)
    for(const s of [-1,1]){
      m.box(x,Y+.847,z+1.134*s,11,.16,.132,sand,STONE)
      m.box(x+s*5.437,Y+.849,z,.126,.155,2.144,sand,STONE)
    }
    if(close)for(let k=0;k<150;k++){
      const u=x+10.119*(rand()-.5),v=z+1.74*(rand()-.5)
      const size=.034+rand()*.086,h=.128+rand()*.292
      m.tube([u,Y+.822,v],[u+rand()*.14-.07,Y+.814+h,v+rand()*.143-.073],size,.012,rand()<.323?0x8a9843:0x47632f,4,0,false)
    }
  }
  for(const [x,z] of deckMasts){
    m.tube([x,Y,z],[x,Y+.672,z],.171,.171,concrete,10,STONE)
    m.tube([x,Y+.652,z],[x,Y+6.532,z],.079,.05,iron,8,STEEL)
    for(const s of [-1,1]){
      m.box(x+.328*s,Y+6.442,z,.658,.12,.312,iron,STEEL)
      m.box(x+.437*s,Y+6.379,z,.388,.036,.29,0xc3c7bc,LIGHT)
    }
  }
}
export function parkingShell(m:Batch,detail:number){
  const [x,z]=deckPoint(0,0)
  m.frame(x,0,z,deckAngle,()=>{
    tops(m)
    for(const [x,z] of gridSupports)m.box(x,16.363,z,.502,4.941,.692,concrete,STONE)
    stairBoxes(m,detail!==0)
    if(detail===2){
      stalls(m)
      for(const u of [-6.662,...crossRows,80.164]){
        const end=u<0?63.68:97.957
        const x=u===28.15?27.785:u===45.48?45.68:u
        m.box(x,18.618,(end+5)*.5,.57,.369,end-5,shade,STONE)
      }
      for(let n=0;n<37;n++){
        const z=1.1+n*2.673
        for(const [x,u] of [[n<24?-6.83:10.799,27.7],[45.93,79.956]]){
          if(n===0&&x>40||n>=36&&x>40)continue
          m.box((x+u)/2,18.659,z,u-x,.315,.198,shade,STONE)
          if(n%4===1)m.box((x+u)/2,18.461,z,1.228,.06,.137,0xffefcc,LIGHT)
        }
      }
    }
    planters(m,detail===2)
  })
}
