import {Batch,STEEL,UPHOLSTERY} from './mesh.ts'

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
