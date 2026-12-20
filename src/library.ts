import {threshold as recordThreshold} from './things/room-plates/inventory.ts'
import {Room} from './room.ts'
import {Batch,BRICK,BOARD,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint} from './mesh.ts'
import {amber,book,cup,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {local,type Pt} from './geo.ts'

export function hanging(r:Room,title:string,x:number,z:number,a:number,w=3.62,y=2.88,bg=ink,fg=ivory){
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,y,0,w,.465,.085,bg)
    r.label(title,0,y,.046,w-.08,.42,0,bg,fg)
    r.label(title,0,y,-.046,w-.08,.42,pi,bg,fg)
    for(const dir of [-1,1])r.m.post(dir*w*.381,y+.221,0,Math.max(.02,r.headroom(x,z)-y-.221),.012,0x3e4541,5)
  })
}
export function core(r:Room,x:number,z:number,w:number,d:number,a=0,title='STAIRS',col=0xbdb4a6,frontDoor=true){
  const {m,h}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,h/2,0,w,h,d,col,PLASTER,0,.56)
    m.box(0,.086,0,w+.058,.172,d+.058,ink)
    m.box(0,h-.085,0,w+.077,.17,d+.077,tint(col,.68))
    for(const side of frontDoor?[0,pi]:[pi])m.frame(0,0,0,side,()=>{
      m.box(0,1.122,d/2,1.29,2.244,.153,ink)
      m.box(0,1.073,d/2+.093,1.152,2.14,.097,0x875936,WOOD)
      m.box(-.17,1.564,d/2+.146,.43,.724,.016,ink)
      m.face(-.17,1.564,d/2+.158,.374,.654,0x475867,GLASS)
      m.box(.41,1.016,d/2+.183,.158,.429,.033,silver,STEEL)
      m.box(.34,1.06,d/2+.222,.222,.039,.049,ink)
      m.box(0,.14,d/2+.154,1.159,.257,.016,0x999993,STEEL)
      recordThreshold(r,'core',0,0,d/2,0,1.29,title,-1)
      if(w>2.15)r.plate(title,.862,1.512,d/2,0,ink,ivory)
    })
  })
  r.block(x,z,w+.05,d+.05,a,h);r.reserve(x,z,w+.35,d+.34,a)
}
export function studyCluster(r:Room,x:number,z:number,count=4,a=0){
  r.prop('round',x,z,a)
  r.block(x,z,1.73,1.73,a,.92,false)
  for(let i=0;i<count;i++){
    const b=a+i*2*pi/count
    r.prop('chair-'+(i===1?'yellow':'blue'),...local(x,z,b,0,-.71),b)
  }
  if(r.rnd()>.36)book(r.m,x,.773,z,a+.16,teal)
  cup(r.m,x+.22,.782,z+.134)
}
export function desk(r:Room,x:number,z:number,w:number,a:number,title:string,c=oak,persons=1){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.463,0,w,.921,.887,c,WOOD)
    m.box(0,.102,0,w+.022,.204,.922,ink)
    m.box(0,1.033,.316,w,.313,.248,c,PLASTER)
    m.box(0,1.206,.334,w+.111,.047,.382,0xcbcbc5,STONE)
    m.box(0,.921,-.196,w,.066,.713,ivory,PLASTER)
    m.box(0,.693,.456,w-.084,.021,.016,0xffdc89,LIGHT)
    r.label(title,0,.754,.481,Math.min(3.4,w-.136),.564,0,ink,ivory,'uw')
    m.box(w*.38,1.318,.286,.238,.188,.098,0x7d3230)
    book(m,w*.31,1.229,.344,-.08,red)
    book(m,w*.306,1.274,.344,-.03,teal)
  })
  r.block(x,z,w,.937,a,1.27,false)
  const n=Math.max(1,Math.floor(w/2.417))
  for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    r.prop('display',...local(x,z,a,u,-.185),a+pi,.969)
    r.prop('chair-grey',...local(x,z,a,u,-.848),a)
  }
  for(let i=0;i<persons;i++)r.patron('counter',...local(x,z,a,(-.58+i*1.97),-.794),a)
  hanging(r,title,x,z,a,Math.min(4.59,w),Math.min(r.h-.594,2.934),ink,0xffedbc)
}
