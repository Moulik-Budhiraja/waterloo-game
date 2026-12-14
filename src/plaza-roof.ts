import {BOARD,STEEL,SLATS,type Batch,type V} from './mesh.ts'

// Coordinates are relative to the north row's glazing grid at y = 7.73.
// The two hips and the café cross gable use the intersections of six
// planes fitted to classified 2018 points. The rear is a full slope too.
const west:V=[-11.658,7.262,-8.499],east:V=[10.902,7.268,-8.472]
const bend:V=[11.006,7.234,-8.368],fork:V=[12.251,6.822,-5.447]
const apron:V=[8.191,3.521,2.987],valley:V=[8.175,3.751,2.108]
const tip:V=[14.818,5.357,2.987],corner:V=[21.802,3.642,2.987]
const rear:V=[21.802,3.677,-19.384],back:V=[-19.909,3.667,-19.395]
const bevel:V=[-21.289,4.127,-17.952],rearWest:V=[-22.517,3.651,-16.671]
const forward:V=[-22.517,3.675,-.976],cut:V=[-21.015,4.161,.719]
const start:V=[-19.479,3.729,2.108]
export const plazaRoofPlates:V[][]=[
  [start,valley,bend,east,west,cut],
  [back,bevel,west,east,rear],
  [rearWest,forward,cut,west,bevel],
  [rear,east,bend,fork,corner],
  [apron,tip,fork,bend,valley],
  [tip,corner,fork]
]
const shingle=0x56423a,cap=0x3b302d,grey=0xbebfbb

function flue(m:Batch,x:number,z:number,base:number,h:number,width:number){
  const start=base-.215
  m.post(x,start,z,h-start-.482,width*.703,grey,14,width*.702,STEEL)
  m.post(x,h-.521,z,.114,width*.812,cap,16,width*.87)
  m.post(x,h-.417,z,.396,width,0xabafad,16,width,STEEL)
  m.post(x,h-.041,z,.049,width*1.076,0xe2e2dd,16,width*.891,STEEL)
}
function kitchenVents(m:Batch){
  // Slim silver stack and the wider black skirt on the iPotato end.
  m.post(-4.533,4.338,-.564,.337,.219,grey,14,.116,STEEL)
  m.post(-4.533,4.646,-.564,1.881,.098,0xe6e4e2,14,.099,STEEL)
  m.post(-4.533,4.805,-.564,.055,.11,0x8b4c44,14,.11,STEEL)
  m.post(-4.533,6.469,-.564,.06,.155,cap,14)
  m.post(-4.533,6.529,-.564,.184,.182,grey,14,.167,STEEL)
  m.box(-5.428,6.292,-4.385,.69,.854,.676,0xaaaba7,STEEL)
  m.box(-5.428,6.748,-4.385,.753,.113,.777,cap)
  m.post(-5.428,6.788,-4.385,.231,.266,grey,16,.49,STEEL)
  m.post(-5.428,7.018,-4.385,.348,.491,0xa9aca6,16,.434,STEEL)
  m.post(-5.428,7.364,-4.385,.103,.294,0xa3a9a9,16,.282,STEEL)
  m.box(-4.623,7.585,-9.088,.973,.603,.944,0x58594f,BOARD)
  m.box(-4.623,7.881,-9.088,1.272,.071,1.217,0x222522)
  m.box(-4.623,8.058,-9.088,1.302,.322,1.241,0x525443,SLATS)
  flue(m,-.927,-9.195,7.034,8.242,.491)
  m.tube([-.405,7.015,-9.12],[-.405,7.987,-9.12],.043,.043,grey,8,STEEL)
  m.tube([-.405,7.987,-9.12],[-.211,7.921,-9.12],.043,.043,grey,8,STEEL)
  flue(m,6.939,-5.803,6.321,7.548,.326)
  flue(m,3.102,-6.971,6.702,7.143,.192)
  for(const [x,z,h] of [[-2.344,-9.309,7.935],[7.967,-7.91,7.589],[-1.738,-13.424,6.161]]){
    m.post(x,h-1.239,z,1.182,.082,grey,10,.082,STEEL)
    for(let i=0;i<3;i++)m.post(x,h-.095+i*.042,z,.018,.141,cap,12,.139)
  }
  for(const x of [-11.341,-8.794,.028,1.761,4.544,7.508,9.141]){
    m.box(x,7.114,-8.777,.541,.216,.472,cap)
    m.box(x,7.231,-8.777,.614,.074,.495,0x78756d,SLATS)
    m.box(x,7.278,-8.777,.581,.058,.493,0xa09990,STEEL)
  }
  flue(m,-16.292,-11.686,6.117,7.14,.409)
  flue(m,-3.965,-12.329,5.931,7.18,.552)
  for(const [x,z,h]of[[-12.886,-15.457,5.99],[-13.896,-15.588,5.96],[-.267,-12.922,6.53],[1.364,-14.25,7.1]])
    flue(m,x,z,10.08+.332*z,h,.267)
}

export function northRoof(m:Batch,near:boolean){
  for(const plate of plazaRoofPlates){
    for(let j=1;j<plate.length-1;j++){
      const a=plate[0],b=plate[j],c=plate[j+1]
      const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
      if(up<0)m.tri(a,c,b,shingle,28)
      else m.tri(a,b,c,shingle,28)
    }
  }
  const outline=[start,valley,apron,tip,corner,rear,back,bevel,rearWest,forward,cut,start]
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i]
    m.tube(a,b,.058,.058,cap,6)
    if(i===3||i===4)continue
    m.quad([a[0],3.42,a[2]],[b[0],3.42,b[2]],b,a,0x7d6757,BOARD)
  }
  for(const [a,b]of [[west,east],[cut,west],[bevel,west],[fork,tip],[corner,fork],[east,rear],[bend,east],[bend,fork],[valley,bend]]){
    m.tube(a,b,.054,.054,0x574139,6)
  }
  if(near)kitchenVents(m)
}
