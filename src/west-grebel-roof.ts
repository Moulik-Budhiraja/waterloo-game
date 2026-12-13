import type {Ring} from "./geo.ts"
import {Batch,GLASS,ROOF,SLATS,STEEL,STONE,type V} from './mesh.ts'
import {iron,trim} from './west-shell.ts'
import {gOrigin,gYaw,gChapel,gRidge,gKitchen,gPorch,gProjection,gWing,gAtrium,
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
  const u=-38.633
  // Hexagonal walls and two straight roof planes meeting over the nave.
  const peakA:V=[u,13.856,-9.42],peakB:V=[u,13.856,-27.218]
  for(const k of [-1,1]){
    const x=u+9.915*k,a:V=[x,10.622,-12.392],b:V=[x,10.622,-23.939]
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
    const one:V=[wall,10.761,-13.077],two:V=[u,10.761,-10.292],three:V=[u,13.744,-10.292]
    const far:V=[wall,10.761,-23.149],middle:V=[u,10.761,-26.455],tip:V=[u,13.744,-26.455]
    if(k<0){m.tri(one,two,three,pebble,STONE);m.tri(far,tip,middle,pebble,STONE)}
    else {m.tri(one,three,two,pebble,STONE);m.tri(far,middle,tip,pebble,STONE)}
    m.box(wall,10.739,-18.101,.255,.135,10.037,pebble,STONE)
    const left=-27.379+3.203*k
    const base:V=[left,7.914,-12.077],back:V=[left,7.914,-6.622]
    const peak:V=[-27.379,10.282,-12.077],rear:V=[-27.379,10.282,-6.622]
    m.quad(back,rear,peak,base,dark,ROOF)
    m.quad(rear,back,base,peak,dark,ROOF)
    m.tube(base,peak,.094,.094,steel,5,STEEL)
    m.tri(base,peak,[-27.379,7.914,-12.077],0x58716d,GLASS)
    m.tri(peak,base,[-27.379,7.914,-12.077],0x58716d,GLASS)
  }
  m.box(-39.446,10.545,-9.144,9.452,.317,4.467,edge,ROOF)
}

function penthouse(m:Batch){
  m.slab([...gWing,...gAtrium.slice(0,1)],gMusicTop,0xaeaea4,ROOF)
  m.slab([...gAtrium,[18.956,.11],[31.876,.11]],gAtriumTop,porcelain,ROOF)
  const tower:Ring=[...gProjection,gWing[0],gAtrium[0],[29.872,-6.717],[18.956,-6.717]]
  m.slab(tower,gLibraryTop,0xc0bdb6,ROOF)
  m.slab([...gProjection.slice(2),gWing[0],...gPorch.slice(3).reverse()],gElev[3]-.143,porcelain,STEEL,[],true)
  m.box(34.84,17.579,14.611,5.021,2.117,15.382,0xa8aeaf,SLATS)
  m.box(34.84,18.649,14.611,5.213,.156,15.526,porcelain,STEEL)
  m.box(36.214,17.64,1.781,8.543,2.354,6.367,porcelain,SLATS)
  m.box(27.656,17.171,-2.213,5.911,1.227,9.715,porcelain,STEEL)
  m.box(22.204,16.982,2.1,3.217,.834,9.611,0xc7c6c0,SLATS)
  for(let i=0;i<3;i++)m.box(22.204,17.418,-.728+i*2.431,2.763,.078,1.515,0x505a63,GLASS)
  for(let i=0;i<4;i++)m.post(35.234+i*1.702,18.764,1.865,.286,.707,iron,10,.747,STEEL)
}

export function grebelRoof(m:Batch,near:boolean){
  m.frame(gOrigin[0],0,gOrigin[1],gYaw,()=>{
    residence(m,near)
    chapel(m)
    penthouse(m)
  })
}
