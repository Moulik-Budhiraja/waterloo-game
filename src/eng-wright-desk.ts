import {STEEL,PAINT,UPHOLSTERY,type Batch,type V} from './mesh.ts'

const iron=0x383739,ivory=0xe8e6df
// Fixed cantilever seats by the windows and shorter bench at the rear doors.
// A curved, perforated shell, light pad and offset arm share a floor mount.
export function wrightSwivel(m:Batch){
  const shell=0x37373d
  m.box(.248,.362,.442,.071,.708,.079,iron,STEEL)
  m.post(.248,0,.44,.046,.099,iron,8)
  m.tube([.248,.26,.439],[0,.277,0],.04,.042,iron,7,STEEL)
  m.post(0,.226,0,.174,.042,iron,8)
  m.box(0,.401,.026,.416,.054,.41,iron,STEEL)
  m.box(0,.438,.018,.43,.058,.424,0xc6c4be,UPHOLSTERY)
  m.box(0,.469,.022,.443,.052,.427,ivory,UPHOLSTERY)
  const back=(u:number,v:number,d=0):V=>[
    u*(.232-.028*(v-.511)),v+.008*u*u,-.182-.149*(v-.478)+.058*u*u+d
  ]
  const lo=.553,hi=.847
  for(let i=0;i<8;i++){
    const x=-1+i/4,X=x+.25
    const strip=(l:number,r:number,b:number,t:number)=>{
      m.quad(back(l,b),back(l,t),back(r,t),back(r,b),shell,PAINT)
      m.quad(back(l,b,.021),back(r,b,.021),back(r,t,.021),back(l,t,.021),shell,PAINT)
    }
    strip(x,X,.443,lo)
    strip(x,X,hi,.881)
    for(let j=0;j<6;j++){
      const b=lo+j*.049,t=b+.049,s=x+.087,S=X-.087
      strip(x,s,b,t)
      strip(S,X,b,t)
      strip(s,S,b,b+.017)
      strip(s,S,b+.032,t)
      if(j===0)m.quad(back(x,.881),back(x,.881,.021),back(X,.881,.021),back(X,.881),0x66666a,PAINT)
    }
  }
  for(const x of [-1,1]){
    const d=x===1?.021:0
    m.quad(back(x,.443,d),back(x,.443,.021-d),back(x,.881,.021-d),back(x,.881,d),shell,PAINT)
  }
}

// Tables in the east block are paired with loose four-leg chairs. The blue
// ones in 1502 and the two-tone chairs in 2527 have ribbed backs.
export function wrightChair(m:Batch,style:'black'|'light'|'blue'|'two-tone'){
  const blue=style==='blue',slotted=blue||style==='two-tone',dark=style==='black'
  const pad=blue?0x246799:slotted?0x1b3452:dark?0x303036:0xd5d3ca
  const shell=blue?0x3179a5:dark?0x2b2a2e:ivory
  const metal=dark?0x414045:0xa9abac
  m.box(0,.423,.017,.443,.061,.439,shell,PAINT)
  m.box(0,.461,.026,.421,.055,.422,pad,UPHOLSTERY)
  for(const side of [-1,1]){
    const x=.204*side
    for(const s of [-1,1]){
      m.tube([x,.024,.218*s],[x*.919,.416,.142*s],.014,.015,metal,6,STEEL)
      m.post(x,0,.218*s,.029,.019,iron,6)
    }
    m.tube([x*.907,.407,-.144],[x,.678,-.181],.014,.016,metal,6,STEEL)
  }
  const face=(u:number,v:number,d=0):V=>[u*.214,v+.013*u*u,-.191-.115*(v-.553)+.054*u*u+d]
  for(let j=0;j<4;j++){
    const a=-1+j*.5,b=a+.5
    m.quad(face(a,.506),face(a,.883),face(b,.883),face(b,.506),shell,PAINT)
    m.quad(face(a,.506,.017),face(b,.506,.017),face(b,.883,.017),face(a,.883,.017),shell,PAINT)
    m.quad(face(a,.883),face(a,.883,.017),face(b,.883,.017),face(b,.883),shell,PAINT)
    if(slotted)for(let i=0;i<5;i++){
      const u=.931*a,v=.931*b,y=.557+i*.034
      m.quad(face(u,y,-.003),face(u,y+.013,-.012),face(v,y+.013,-.012),face(v,y,-.003),blue?0x20567c:0xb9b9bf,PAINT)
      m.quad(face(u,y+.013,-.012),face(u,y+.022,-.003),face(v,y+.022,-.003),face(v,y+.013,-.012),shell,PAINT)
    }
  }
}
