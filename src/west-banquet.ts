import {Batch,STEEL,UPHOLSTERY,WOOD} from './mesh.ts'

// Stackable blue upholstered chairs with a rounded steel hoop back.
export function banquet(m:Batch){
  const blue=0x315376,tubing=0x696c71
  m.box(0,.448,0,.437,.079,.441,blue,UPHOLSTERY)
  m.box(0,.396,0,.424,.043,.422,tubing,STEEL)
  m.box(0,.658,-.224,.417,.269,.053,blue,UPHOLSTERY)
  for(const i of [-1,1]){
    m.tube([i*.201,.361,-.164],[i*.209,.799,-.248],.016,.016,tubing,6,STEEL)
    for(const j of [-1,1])m.tube([i*.222,0,j*.229],[i*.196,.419,j*.158],.016,.016,tubing,6,STEEL)
    m.tube([i*.217,.161,-.203],[i*.217,.161,.203],.012,.012,tubing,5,STEEL)
  }
  const end=(a:number):[number,number,number]=>[.209*Math.sin(a),.798+.135*Math.cos(a),-.248-.026*Math.cos(a)]
  for(let i=-4;i<4;i++){
    const a=end(i*Math.PI/8),b=end((i+1)*Math.PI/8)
    m.tube(a,b,.016,.016,tubing,6,STEEL,false)
    for(const k of [-1,1]){
      const dz=k*.024
      const u:[number,number,number]=[a[0],a[1]-.01,a[2]+dz],v:[number,number,number]=[b[0],b[1]-.01,b[2]+dz]
      m.quad([u[0],.776,-.247+dz],[v[0],.776,-.247+dz],v,u,blue,UPHOLSTERY)
    }
  }
}

export function chapelChair(m:Batch){
  const wood=0x664332,canvas=0x987961
  m.box(0,.45,0,.446,.073,.409,canvas,UPHOLSTERY)
  m.box(0,.406,0,.448,.049,.431,wood)
  m.box(0,.719,-.194,.419,.364,.065,canvas,UPHOLSTERY)
  for(const i of [-1,1]){
    m.tube([i*.224,.392,-.133],[i*.216,.898,-.216],.019,.021,wood,6)
    for(const j of [-1,1])m.tube([i*.213,0,j*.238],[i*.19,.408,j*.147],.018,.019,wood,6)
    m.tube([i*.21,.198,-.202],[i*.21,.198,.196],.012,.012,wood,5)
    m.tube([i*.214,.881,-.211],[i*.123,.947,-.22],.019,.021,wood,6)
  }
  m.box(0,.914,-.215,.304,.038,.078,canvas,UPHOLSTERY)
  m.box(0,.948,-.217,.261,.037,.051,wood)
}

// Dark slatted dining-room chair used in the Renison Great Hall.
export function renChair(m:Batch){
  const walnut=0x4e3529,edge=0x674734
  m.box(0,.447,0,.452,.047,.463,edge)
  m.box(0,.394,0,.429,.065,.429,walnut)
  for(const k of [-1,1]){
    for(const s of [-1,1])m.box(k*.189,.194,s*.187,.046,.389,.044,walnut)
    m.tube([k*.189,.401,-.187],[k*.221,.937,-.261],.031,.029,walnut,4)
    m.box(k*.186,.213,0,.028,.032,.374,edge)
  }
  for(let j=-2;j<=2;j++)m.tube([j*.061,.462,-.194],[j*.069,.887,-.254],.021,.018,edge,4)
  m.box(0,.897,-.252,.462,.094,.037,walnut)
}

// Rounded maple back, black folding pan and a floor-mounted spine, as
// seen from the lectern in the Vanstone Theatre.
export function vanstoneSeat(m:Batch){
  const dark=0x292b31,birch=0xdec395
  m.box(0,.025,-.03,.235,.048,.364,dark,STEEL)
  m.box(0,.242,-.085,.092,.458,.221,dark,STEEL)
  m.box(0,.414,.01,.447,.07,.461,dark,STEEL)
  m.box(0,.484,.01,.464,.106,.442,0x363337,UPHOLSTERY)
  m.box(0,.751,-.191,.464,.536,.086,birch,WOOD)
  m.box(0,1.031,-.191,.421,.071,.086,birch,WOOD)
  m.box(0,1.072,-.191,.312,.023,.086,birch,WOOD)
  for(const s of [-1,1]){
    m.box(s*.251,.339,-.044,.03,.582,.095,dark,STEEL)
    m.box(s*.251,.641,.019,.061,.051,.373,dark,STEEL)
    m.box(s*.201,.486,-.235,.051,.037,.015,0xc9c5b8,STEEL)
  }
}

// Grey perforated backs, olive seat pads and the fixed silver pivot
// below the curved worktops at United College.
export function unitedChair(m:Batch){
  const graphite=0x3d4048,steel=0x595f66
  m.box(0,.039,.112,.175,.064,.23,steel,STEEL)
  m.box(0,.223,.115,.096,.386,.103,steel,STEEL)
  m.box(0,.399,0,.419,.076,.394,graphite)
  m.box(0,.455,.014,.428,.068,.435,0x777966,UPHOLSTERY)
  for(const s of [-1,1])m.tube([.181*s,.409,-.113],[.182*s,.761,-.254],.018,.018,steel,6,STEEL)
  m.box(0,.597,-.197,.426,.16,.042,graphite)
  m.box(0,.798,-.225,.445,.276,.042,graphite)
  for(let j=-3;j<=3;j++)for(let k=0;k<4;k++){
    m.face(j*.053,.733+.047*k,-.247,.017,.014,0x73757a,STEEL,Math.PI)
    m.face(j*.053,.733+.047*k,-.203,.017,.014,0x73757a,STEEL)
  }
}
