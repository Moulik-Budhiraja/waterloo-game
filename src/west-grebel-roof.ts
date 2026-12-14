import {segments,type Ring} from "./geo.ts"
import {Batch,GLASS,ROOF,SLATS,STEEL,STONE,type V} from './mesh.ts'
import {iron,trim} from './west-shell.ts'
import {gOrigin,gYaw,gChapel,gPeak,gRidge,gKitchen,gPorch,gProjection,gWing,gAtrium,
  gLibraryTop,gMusicTop,gAtriumTop,gElev} from './west-grebel-plan.ts'

const porcelain=0xe7e5df,dark=0x303a43,pebble=0xb3a084,edge=0xa5a5a5,steel=0x757e80

// The west residence is a sequence of folded concrete gables with
// a continuous dark ventilation strip over the central passage.
function residence(m:Batch,near:boolean){
  const {start,end,top,low,pitch}=gRidge
  for(let i=0;i<22;i++){
    const x=-67.716+i*pitch,l=Math.max(start,x-pitch*.5),r=Math.min(end,x+pitch*.5)
    for(const k of [-1,1]){
      const z=k<0?-7.386:8.293,t=.469+k*.491
      const a=Math.max(z,t),b=Math.min(z,t)
      if(x>l)m.quad([l,low,a],[x,top,a],[x,top,b],[l,low,b],porcelain,ROOF)
      m.quad([x,top,a],[r,low,a],[r,low,b],[x,top,b],porcelain,ROOF)
      const f=k<0?-6.732:7.64
      if(near){
        for(const u of [l,r]){
          if(Math.abs(u-x)<.1)continue
          m.tube([x,top-.101,z],[u,low-.101,z],.117,.117,porcelain,5,STEEL)
          m.tube([x,top-.139,f],[u,low-.139,f],.093,.093,porcelain,5,STEEL)
          m.tube([u,low-.1,z],[u,low-.1,t],.073,.073,trim,5,STEEL)
        }
        m.box(x,top-.435,f+.049*k,.071,.682,.093,porcelain,STEEL)
      }
      if(k===1){
        if(x>l)m.tri([l,low-.03,f],[x,low-.03,f],[x,top-.088,f],0x485464,GLASS)
        m.tri([x,low-.03,f],[r,low-.03,f],[x,top-.088,f],0x485464,GLASS)
      }else{
        if(x>l)m.tri([x,top-.088,f],[x,low-.03,f],[l,low-.03,f],0x485464,GLASS)
        m.tri([x,top-.088,f],[r,low-.03,f],[x,low-.03,f],0x485464,GLASS)
      }
    }
  }
  const w=end-start,x=(start+end)/2
  m.box(x,13.316,.458,w,.186,1.078,dark,SLATS)
  m.box(x,13.492,.458,w,.105,.382,steel,STEEL)
  for(let j=0;j<9;j++)m.box(start+1.925+j*9.1,13.632,.461,1.432,.342,.878,edge,SLATS)
  m.box(13.911,14.003,.405,10.112,1.24,14.425,0xd5d4cd,SLATS)
  m.box(13.911,14.662,.405,10.063,.081,14.466,porcelain,ROOF)
  // Roof of the 2021 kitchen addition, with its light monitor and
  // screened mechanical enclosure towards the loading court.
  m.slab(gKitchen,7.992,0x817d70,ROOF)
  m.box(-10.095,8.317,13.529,11.957,.675,3.499,porcelain,SLATS)
  m.box(-10.095,8.692,13.529,12.094,.102,3.526,porcelain,ROOF)
  m.box(.087,8.521,18.324,9.91,1.102,6.33,steel,SLATS)
  for(const k of [-1,1])m.box(.087,8.957,18.324+k*3.157,10.046,.397,.21,porcelain,STEEL)
  m.box(.508,9.384,18.571,6.241,.623,3.843,0xe2e4e0,STEEL)
  for(const x of [-1.465,.412,2.347])m.post(x,9.676,18.317,.153,.745,dark,11,.745,STEEL)
  m.box(-12.356,7.699,-9.196,25.104,.323,5.143,0x424b4d,ROOF)
  m.box(9.185,7.771,-8.212,19.495,.335,3.424,0x424b4d,ROOF)
}
function chapel(m:Batch){
  const u=gPeak
  // Hexagonal walls and two straight roof planes meeting over the nave.
  const peakA:V=[u,14.097,-9.42],peakB:V=[u,14.097,-27.218]
  for(const k of [-1,1]){
    // 1,461 west and 1,557 east roof returns give the two slopes.
    const x=u+9.327*k,eave=14.097-(k<0?.37964:.38176)*9.327
    const a:V=[x,eave,-12.032],b:V=[x,eave,-24.024]
    // Both slopes project past the stone. Keep a visible soffit when
    // the camera is underneath the overhang on the two uphill walks.
    const lower=([x,y,z]:V):V=>[x,y-.123,z]
    const ring=k<0?[a,peakA,peakB,b]:[peakA,a,b,peakB]
    m.quad(ring[0],ring[1],ring[2],ring[3],k<0?0x3a4148:0x434954,ROOF)
    m.quad(lower(ring[3]),lower(ring[2]),lower(ring[1]),lower(ring[0]),0x51493d,STEEL)
    m.tube(a,b,.166,.166,iron,5,STEEL)
    m.tube(a,peakA,.156,.156,dark,5,STEEL)
    m.tube(b,peakB,.156,.156,dark,5,STEEL)
    const wall=k<0?gChapel[1][0]:gChapel[4][0]
    const one:V=[wall,10.761,-13.077],two:V=[u,10.761,-10.292],three:V=[u,13.99,-10.292]
    const far:V=[wall,10.761,-23.149],middle:V=[u,10.761,-26.455],tip:V=[u,13.99,-26.455]
    if(k<0){m.tri(one,two,three,pebble,STONE);m.tri(far,tip,middle,pebble,STONE)}
    else {m.tri(one,three,two,pebble,STONE);m.tri(far,middle,tip,pebble,STONE)}
    const head=13.997-.381*Math.abs(wall-u)
    const side:V=[wall,head,-13.077],outside:V=[wall,head,-23.149]
    m.box(wall,(head+10.607)*.5,-18.101,.255,head-10.607,10.123,pebble,STONE)
    if(k<0){m.tri(one,three,side,pebble,STONE);m.tri(far,outside,tip,pebble,STONE)}
    else {m.tri(one,side,three,pebble,STONE);m.tri(far,tip,outside,pebble,STONE)}
    const left=-27.379+3.203*k
    const base:V=[left,7.914,-12.077],back:V=[left,7.914,-6.622]
    const peak:V=[-27.379,10.282,-12.077],rear:V=[-27.379,10.282,-6.622]
    m.quad(back,rear,peak,base,dark,ROOF)
    m.quad(rear,back,base,peak,dark,ROOF)
    m.tube(base,peak,.094,.094,steel,5,STEEL)
    m.tri(base,peak,[-27.379,7.914,-12.077],0x58716d,GLASS)
    m.tri(peak,base,[-27.379,7.914,-12.077],0x58716d,GLASS)
  }
  // Foyer and stair behind the nave, recessed passage to the
  // dining room, and the unbroken lower deck under the little gable.
  m.box(-42.639,10.159,-9.187,2.974,.296,4.833,edge,ROOF)
  m.box(-37.382,10.518,-9.133,7.548,.322,4.761,edge,ROOF)
  m.box(-32.155,7.756,-9.165,3.313,.314,4.99,0x505456,ROOF)
  m.box(-33.511,9.164,-9.134,.191,2.952,4.708,pebble,STONE)
}

function penthouse(m:Batch){
  m.slab([...gWing,...gAtrium.slice(0,1)],gMusicTop,0xaeaea4,ROOF)
  const link:Ring=[...gAtrium,[18.956,1.521],[24.705,1.521],[24.705,-6.518],
    [30.777,-6.518],[30.777,-2.517],[33.442,-2.517],[33.442,-9.303]]
  m.slab(link,gAtriumTop,porcelain,ROOF)
  m.slab([gAtrium[0],gWing[0],[40.559,2.789],[31.567,2.546]],gMusicTop-.012,0xbcbcb7,ROOF)
  const tower:Ring=[...gProjection,gWing[0],[40.436,2.525],[40.436,-2.544],
    [30.827,-2.544],[30.827,-6.591],[24.694,-6.591],[24.694,1.455],[18.956,1.455]]
  m.slab(tower,gLibraryTop,0xc0bdb6,ROOF)
  for(const [i,[a,b,len,turn]] of Array.from(segments(tower,true)).entries()){
    const low=i<20?gLibraryTop:i>=25?gAtriumTop-.115:gMusicTop-.112
    const top=i<20?16.894:16.769
    m.box((a[0]+b[0])*.5,(top+low)*.5,(a[1]+b[1])*.5,len+.06,top-low,.223,porcelain,STEEL,turn)
    m.box((a[0]+b[0])*.5,top,(a[1]+b[1])*.5,len+.045,.055,.296,edge,STEEL,turn)
  }
  m.slab([...gProjection.slice(2),gWing[0],...gPorch.slice(3).reverse()],gElev[3]-.143,porcelain,STEEL,[],true)
  // Louvered enclosure over the college offices. The aerial and laser
  // place the fans on the parking side of the court, above the sign.
  m.box(39.636,17.601,13.536,3.478,2.173,10.062,0x797f84,SLATS)
  m.box(39.636,18.709,13.536,3.532,.174,10.169,0xb7b9b9,STEEL)
  for(const k of [-1,1]){
    m.box(39.584,17.514,15.956+6.79*k,5.591,2.017,.099,porcelain,SLATS)
    m.box(39.584+k*2.816,17.514,15.956,.099,2.017,13.561,porcelain,SLATS)
    for(let j=0;j<=8;j++)m.box(39.579+k*2.824,16.873,9.211+1.678*j,.158,.727,.128,steel,STEEL)
  }
  for(let j=0;j<3;j++){
    m.post(39.647,18.777,16.955-j*1.685,.173,.647,dark,14,.668,STEEL)
    m.post(39.647,18.947,16.955-j*1.685,.029,.172,edge,11,.172,STEEL)
  }
  m.box(27.125,16.758,-2.687,3.286,.501,4.596,porcelain,STEEL)
  m.box(32.013,17.142,1.117,1.127,1.25,2.185,porcelain,SLATS)
  m.box(29.124,17.184,-.227,1.135,1.341,1.205,porcelain,SLATS)
  m.box(35.472,13.283,-4.093,4.92,1.709,2.234,edge,SLATS)
  for(const [x,z,w,d] of [[22.331,-1.967,2.613,1.012],[21.836,-4.438,3.105,1.087]]){
    m.box(x,14.614,z,w,1.022,d,0xc7c6c0,SLATS)
    m.box(x,15.151,z,w+.09,.134,d+.037,0x505a63,GLASS)
  }
}

export function grebelRoof(m:Batch,near:boolean){
  m.frame(gOrigin[0],0,gOrigin[1],gYaw,()=>{
    residence(m,near)
    chapel(m)
    penthouse(m)
  })
}
