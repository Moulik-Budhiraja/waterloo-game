import {PAINT,STEEL,UPHOLSTERY,WOOD,type Batch,type V} from './mesh.ts'

const shell=0x303135,foot=0x25272b,arm=0x2c2c2e,maple=0xf3d597
const fire=0xc25a37

function pad(m:Batch,w:number,h:number,z:number,depth:number,tone:number,kind:number){
  // The back tilts away from the pan. Taper the shoulders in two
  // sections and carry the plastic lip around the visible edges.
  const lines=[[.386,w],[h-.069,w],[h-.021,w-.018],[h,w-.057]]
  const p=(j:number,s:number,d:number):V=>{
    const [y,u]=lines[j]
    return [u*s,y,z-(y-.405)*.193+d]
  }
  for(let i=0;i<3;i++){
    m.quad(p(i,-1,depth),p(i,1,depth),p(i+1,1,depth),p(i+1,-1,depth),tone,kind)
    m.quad(p(i,1,0),p(i,-1,0),p(i+1,-1,0),p(i+1,1,0),tone,kind)
    for(const s of [-1,1]){
      const a=s===1?depth:0,b=depth-a
      m.quad(p(i,s,a),p(i,s,b),p(i+1,s,b),p(i+1,s,a),tone,kind)
    }
  }
  m.quad(p(3,-1,depth),p(3,1,depth),p(3,1,0),p(3,-1,0),tone,kind)
}

export function biologyCushion(m:Batch){
  // Coordinates relative to the hinge, with the seat down.
  m.box(0,-.006,.081,.419,.091,.409,shell,PAINT)
  m.box(0,-.005,.298,.393,.089,.038,shell,PAINT)
  m.box(0,-.005,.319,.359,.087,.026,shell,PAINT)
  m.box(0,.064,.134,.419,.069,.371,fire,UPHOLSTERY)
  m.box(0,.055,.322,.383,.082,.052,fire,UPHOLSTERY)
  m.box(0,.037,.352,.346,.081,.026,fire,UPHOLSTERY)
  for(const s of [-1,1])m.tube([s*.203,0,0],[s*.239,0,0],.041,.041,arm,6,STEEL)
}

export function biologySeat(m:Batch){
  pad(m,.226,.971,-.228,.065,shell,PAINT)
  pad(m,.206,.957,-.163,.057,fire,UPHOLSTERY)
  for(const s of [-1,1]){
    m.box(s*.237,.187,-.062,.033,.371,.178,foot,STEEL)
    m.box(s*.236,.026,-.065,.061,.051,.282,foot,STEEL)
  }
  // The pale cheeks sit under shared armrests and dark foldaway tablets.
  m.box(-.242,.405,-.051,.032,.439,.344,maple,WOOD)
  m.box(-.242,.282,.119,.034,.166,.054,maple,WOOD)
  m.box(-.242,.604,.016,.042,.052,.41,arm,PAINT)
  m.box(.248,.399,-.051,.047,.454,.341,maple,WOOD)
  m.box(.247,.281,.126,.046,.203,.068,maple,WOOD)
  m.box(.246,.604,.016,.054,.049,.416,arm,PAINT)
  m.box(.245,.632,.021,.055,.022,.365,arm,PAINT)
  m.box(.242,.584,.198,.068,.034,.068,0x68615a,STEEL)
  m.box(.213,.412,.172,.03,.269,.171,0x403e3c,STEEL)
}

export function biologyTask(m:Batch){
  const blue=0x267b8d,tubing=0xacaeaf
  m.box(0,.391,.012,.427,.043,.413,foot,STEEL)
  m.box(0,.433,.014,.452,.057,.443,blue,PAINT)
  m.box(0,.415,.234,.424,.061,.028,blue,PAINT)
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      m.tube([s*.198,.397,d*.139],[s*.235,.087,d*.209],.019,.02,tubing,6,STEEL)
      m.box(s*.235,.069,d*.209,.041,.049,.04,shell,STEEL)
      m.tube([s*.235-.027,.037,d*.221],[s*.235+.027,.037,d*.221],.038,.038,foot,7,PAINT)
    }
    m.tube([s*.207,.407,-.171],[s*.216,.726,-.225],.017,.019,tubing,6,STEEL)
    m.box(s*.197,.642,-.21,.049,.334,.035,blue,PAINT)
  }
  for(let i=0;i<10;i++){
    const y=.498+i*.029
    m.box(0,y,-.192-i*.004,.36,.022,.028,blue,PAINT)
  }
  m.box(0,.806,-.231,.431,.067,.031,blue,PAINT)
  m.box(0,.844,-.226,.402,.014,.03,blue,PAINT)
}
