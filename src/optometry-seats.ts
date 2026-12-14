import {type Batch,STEEL,WOOD,UPHOLSTERY,PAINT} from './mesh.ts'

export function optShell(m:Batch,blue=false){
  const frame=blue?0x353537:0x808585,shell=blue?0x236d91:0x473434
  for(const s of [-1,1]){
    for(const t of [-1,1])m.tube([s*.216,.023,t*.217],[s*.198,.437,t*.168],.014,.016,frame,6,STEEL)
    m.tube([s*.195,.412,-.161],[s*.199,.813,-.254],.012,.014,frame,6,STEEL)
  }
  m.box(0,.443,0,.444,.059,.417,shell,PAINT)
  m.box(0,.709,-.209,.46,.311,.04,shell,PAINT)
  for(const s of [-1,1])m.box(.211*s,.713,-.183,.041,.294,.08,shell,PAINT,-s*.236)
  if(!blue)for(let j=0;j<5;j++)m.box(0,.624+j*.034,-.238,.376,.015,.022,0x563d38,PAINT)
}

export function optTheatreSeat(m:Batch){
  m.box(0,.213,-.031,.087,.401,.163,0x30282b,STEEL)
  m.box(0,.026,0,.239,.052,.381,0x30282b,STEEL)
  m.box(0,.391,.029,.452,.083,.416,0x995952,UPHOLSTERY)
  m.box(0,.445,.026,.447,.065,.427,0xad9292,UPHOLSTERY)
  m.box(0,.729,-.214,.487,.58,.115,0xcfc1aa,PAINT)
  m.box(0,.738,-.154,.431,.485,.108,0xb29898,UPHOLSTERY)
  m.box(0,.809,-.277,.359,.181,.031,0xb7a995,PAINT)
  m.box(0,.963,-.279,.064,.03,.027,0x303334,STEEL)
  m.box(0,.965,-.295,.028,.012,.002,0xf5dc96,PAINT)
  for(const s of [-1,1]){
    m.box(s*.229,.411,-.078,.046,.433,.36,0x753d38,WOOD)
    m.box(s*.231,.626,.012,.05,.045,.405,0xd3986c,WOOD)
  }
}

export function optSwivel(m:Batch){
  const steel=0x757a7b
  m.box(0,.406,-.01,.433,.081,.397,0x7a7a87,UPHOLSTERY)
  m.tube([0,.28,-.029],[0,.214,.488],.054,.062,steel,7,STEEL)
  m.post(0,.223,0,.201,.058,steel,7,.058,STEEL)
  for(const s of [-1,1])m.tube([s*.157,.372,-.161],[s*.16,.739,-.22],.015,.016,steel,5,STEEL)
  m.box(0,.691,-.21,.439,.268,.079,0xa2a1a7,UPHOLSTERY)
  m.box(0,.813,-.21,.355,.063,.069,0xb3b0b3,UPHOLSTERY)
}
