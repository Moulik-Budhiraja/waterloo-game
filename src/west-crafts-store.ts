import {Batch,MARKET,STEEL,TERRAZZO,UPHOLSTERY,PANEL,PLASTER,STACK,WOOD} from './mesh.ts'
import {gridLights,shopShell,white,graphite} from './shoproom.ts'
import {half,ivory,pi} from './furniture.ts'
import {framing,postcard} from './west-crafts-print.ts'
import type {Room} from './room.ts'

// The store lists in-person classes, framing and these departments.
// The sales floor is a playable arrangement inside the measured shell.
const red=0xb7142c,steel=0xbcbcbb,cream=0xe9dfc8,umber=0x8d5326
const thread=[0xa3253d,0xdf5032,0xe0a339,0x627743,0x9ba396,0x237b7f,0x244558,0x485f98,0x7d5085,0xce6a73]
const moulding=[0x5c3527,0x312f2f,0xa37939,0xede7dd,0x93633f,0x222026]

function brushes(m:Batch,x:number,y:number,z:number,i:number){
  m.post(x,y,z,.138,.067,0xc9bb98,8,.069)
  for(let j=0;j<6;j++){
    const u=x+(j-2.5)*.024,v=z+(j%2-.5)*.044
    m.tube([x+(u-x)*.412,y+.112,v],[u,y+.245,v],.005,.008,thread[(i+j)%thread.length],5)
    m.tube([u,y+.245,v],[u+.226*(u-x),y+.28,v],.012,.003,0x765039,5)
  }
}
function sample(m:Batch,x:number,y:number,z:number,i:number){
  const color=moulding[i%moulding.length]
  m.box(x,y,z,.377,.492,.058,color,WOOD)
  m.face(x,y,z+.032,.312,.423,ivory)
  m.face(x,y,z+.034,.229,.34,thread[(i*7)%thread.length])
  m.face(x,y,z+.036,.144,.092,white)
}
function rack(r:Room,x:number,z:number,w:number,label:string,index:number){
  const m=r.m,h=1.732+(index%2)*.168,d=.947
  r.block(x,z,d,w,0,h)
  m.box(x,.121,z,d,.217,w,0x666058)
  m.box(x,h*.5,z,d-.135,h-.13,w-.129,ivory,index%3?MARKET:STACK)
  for(const side of [-1,1]){
    const v=z+side*(w*.5-.041)
    m.box(x,h/2,v,d-.018,h,.063,white,PANEL)
    m.box(x,h-.128,v,d,.258,.117,red)
    m.box(x,.131,v,d,.054,.125,steel,STEEL)
    if(side===1)r.label(label,x,h-.13,v+.063,d-.032,.229,0,red,white)
    for(let i=1;i<6;i++){
      const y=.201+(h-.201)*i/5
      m.box(x+side*.411,y,z,.151,.033,w-.014,white)
      m.face(x+side*.489,y,z,w-.021,.026,0xe4d7bd,0,side*half)
    }
    for(let j=0;j<3;j++)m.box(x+side*.431,h*.5,z+(j-1)*w*.355,.043,h,.064,white)
    if(side===-1)continue
    if(label==='Frames'||index%4===0){
      for(let i=0;i<2;i++)for(let j=0;j<2;j++)sample(m,x+(j-.5)*.404,.504+.595*i,v+.08,index+2*i+j)
    }else if(index%4===1){
      // Long ends of the yarn skeins and their cream paper bands.
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
        const y=.349+.227*i,u=x+(j-1.5)*.217
        const c=thread[(i*2+Math.floor(j/2)+index)%thread.length]
        m.tube([u,y,v+.046],[u,y,v+.161],.102,.092,c,8,UPHOLSTERY)
        m.face(u,y,v+.163,.147,.058,cream)
      }
    }else{
      for(let i=0;i<4;i++){
        m.box(x,.262+i*.3,v+.124,.856,.023,.228,white)
        m.face(x,.4+i*.3,v+.149,.794,.234,ivory,index%2===0?STACK:MARKET)
      }
    }
  }
}
function hanging(r:Room,x:number,z:number,w:number,title:string,y=2.987){
  const {m}=r
  for(const s of [-1,1])m.post(x+s*(w*.5-.204),y,z,r.h-y,.016,graphite,5)
  m.box(x,y,z,w,.613,.071,red)
  for(const s of [-1,1])r.label(title,x,y,z+s*.038,w-.112,.567,s>0?0:pi,red,white,'shop')
}
function framingCounter(r:Room,x:number,z:number){
  const {m}=r
  r.block(x,z+.423,7.733,1.157,0,2.51)
  m.box(x,1.231,z-.108,7.719,2.449,.177,0xe4dac8,PANEL)
  m.box(x,.493,z+.491,7.689,.978,1.033,0xb18459,WOOD)
  m.box(x,.986,z+.518,7.786,.101,1.127,white,TERRAZZO)
  for(const s of [-1,1])for(let i=0;i<10;i++){
    const u=x+s*(.927+i*.267)
    for(const y of [1.338,1.867]){
      const colour=moulding[(i+Math.abs(i%3)+Number(y>1.5)*2)%moulding.length]
      m.box(u,y,z+.032,.071,.381,.104,colour,WOOD)
      m.box(u+s*.109,y+.163,z+.032,.189,.055,.104,colour,WOOD)
    }
  }
  for(const s of [-1,1])for(let j=0;j<6;j++)
    m.box(x+s*(1.532+j*.186),1.054,z+.704,.136,.019,.25,thread[(j+(s>0?4:0))%thread.length])
  for(let i=0;i<3;i++)m.box(x+.034,1.054+i*.023,z+.661,.374,.018,.213,i%2?0x486b72:white)
  framing(r,x,z)
  hanging(r,x,z+.174,4.625,'CUSTOM FRAMING')
}

function checkout(r:Room,x:number,z:number){
  const {m}=r
  for(let i=0;i<3;i++){
    const u=x+i*2.674
    r.block(u,z,.973,2.491,0,1.126)
    m.box(u,.493,z,.902,.974,2.478,0xad2133)
    m.box(u,.987,z,.971,.078,2.509,0xf3f1ed)
    m.box(u,.123,z,.905,.176,2.481,0x504746)
    r.prop('register',u,z+.513,half,1.028)
    m.box(u+.449,1.645,z-.838,.042,1.247,.041,steel,STEEL)
    m.box(u+.449,2.313,z-.838,.351,.434,.105,red)
    r.label(String(3-i),u+.449,2.313,z-.778,.306,.387,0,red,white)
    m.face(u,.511,z+1.244,.807,.65,ivory,MARKET)
  }
  r.patron('counter',x+.958,z+.401,-half)
  hanging(r,x+2.674,z+1.254,3.451,'CHECKOUT')
}

function classroom(r:Room){
  const {m}=r
  // Light partition beyond the open work table. Keep the central aisle
  // clear so the six places at each table can be approached independently.
  for(const s of [-1,1]){
    const x=9.242+s*5.112
    m.box(x,2.217,-16.334,7.164,4.433,.173,0xe8ded3,PLASTER)
    r.block(x,-16.334,7.171,.177,0,4.423)
    for(let i=0;i<3;i++)m.frame(x+(i-1)*1.616,1.791,-16.231,0,()=>{
      m.box(0,0,-.032,1.022,.731,.062,umber,WOOD)
      m.face(0,0,.003,.99,.697,ivory)
      postcard(m,(i+(s>0?1:0))%3)
    })
  }
  r.label('CLASSROOM',9.242,3.437,-16.214,3.733,.663,0,red,white,'shop')
  m.box(9.242,3.584,-16.334,3.194,1.697,.182,0xe8ded3,PLASTER)
  m.box(9.242,1.581,-28.235,4.735,1.713,.085,graphite)
  m.face(9.242,1.581,-28.184,4.646,1.625,white)
  for(let i=0;i<9;i++)sample(m,2.441+i*.607,1.563,-28.164,i)
  for(const v of [-24.849,-20.033]){
    const x=9.242
    m.box(x,.747,v,3.551,.074,1.186,0xc5a383,WOOD)
    r.block(x,v,3.561,1.172,0,.795)
    for(const s of [-1,1])for(const t of [-1,1])m.box(x+s*1.663,.351,v+t*.482,.067,.72,.067,graphite,STEEL)
    for(const s of [-1,1])for(let j=-1;j<=1;j++){
      const u=x+j*1.172,w=v+s*.882,a=s===1?pi:0
      r.prop('chair-blue',u,w,a,0,1,undefined,false)
      r.seat(u,w,a)
      r.block(u,w,.504,.488,a,.842)
      m.box(u,.791,v+s*.352,.349,.013,.225,white)
      m.box(u,.798,v+s*.183,.179,.021,.067,0x804628)
      for(let i=0;i<4;i++)m.box(u+(i-1.5)*.041,.813,v+s*.183,.034,.011,.045,thread[i*2])
    }
    for(const s of [-1,1])brushes(m,x+s*.614,.791,v,s+1)
  }
}
export function craftsStore(r:Room){
  const {m}=r
  const {door,front}=shopShell(r,4.449,-28.395,0xd0c2ad,TERRAZZO,0xf4efe7,0xf7f4ee)
  for(const [x,z,w,d,n,q] of [[0,16.861,35.815,32.833,9,9],[6.111,-7.401,22.816,13.795,6,4],[9.166,-22.28,16.418,10.42,5,3]]){
    gridLights(r,x,z,w,d,n,q,0xf9f5ef,1)
  }
  m.box(door,2.439,front-.163,4.243,.25,.202,0xcfc9c8,STEEL)
  r.carpet(door,front-2.442,4.351,3.945,0x414446)
  for(const s of [-1,1]){
    const u=door+s*1.542,z=front-2.18
    m.box(u,.826,z,.147,1.651,.514,0xc3bab1,STEEL)
    m.box(u,1.536,z,.158,.061,.521,red)
    r.block(u,z,.161,.538,0,1.661)
  }
  checkout(r,-14.637,27.872)
  framingCounter(r,7.341,25.486)
  const aisles=['Frames','Yarn','Needlework','Art supplies','Canvas','Paper','Craft tools','Beads','Storage','Decor']
  for(const [i,x] of [-15.72,-12.552,-9.384,-6.216,1.179,4.04,6.901,9.762,12.623,15.484].entries()){
    rack(r,x,16.647,8.642,aisles[i],i)
    rack(r,x,5.147,8.306,['Floral','Ribbon','Baking','Stickers','Paint','Stamps','Hobbies','Jewellery','Baskets','Seasonal'][i],i+10)
  }
  for(let i=0;i<6;i++)rack(r,1.178+i*2.854,-7.959,8.419,['Canvas','Brushes','Fabric','Sewing','Kits','Vinyl'][i],i+20)
  hanging(r,-10.586,21.026,4.641,'ART SUPPLIES')
  hanging(r,5.618,21.026,4.115,'PAPER CRAFT')
  hanging(r,13.846,21.026,4.232,'HOME DÉCOR')
  hanging(r,9.291,-4.271,4.516,'CRAFTS & HOBBIES')
  for(const x of [-17.342,17.296]){
    const a=x<0?half:-half
    for(let i=0;i<5;i++){
      const z=1.455+6.347*i
      m.frame(x,0,z,a,()=>{
        m.box(0,1.451,0,6.231,2.903,.32,ivory,PANEL)
        for(let j=0;j<8;j++)for(const y of [.551,1.209,1.866,2.523])sample(m,(j-3.5)*.74,y,.213,i+j)
      })
      r.block(x,z,6.262,.614,a,2.929)
    }
  }
  // A waist-high island near the entrance leaves lanes on both sides.
  for(const [j,z] of [18.297,6.441].entries()){
    const x=-2.398
    m.box(x,.397,z,1.461,.784,3.749,cream,PANEL)
    m.box(x,.791,z,1.563,.103,3.884,red)
    r.block(x,z,1.587,3.879,0,1.151)
    for(let i=0;i<14;i++){
      const u=x+(i%2-.5)*.648,v=z+(Math.floor(i/2)-3)*.518
      const h=.133+(i%3)*.059
      m.box(u,.845+h/2,v,.566,h,.468,thread[(i+j*3)%10],UPHOLSTERY)
      m.box(u,.846+h*.5,v,.158,h+.007,.475,white)
    }
    m.box(x,.927,z+1.74,.914,.424,.076,white)
    r.label(j?'Value packs':'New arrivals',x,.946,z+1.788,.876,.341,0,red,white,'shop')
  }
  for(const [x,z,a] of [[-7.201,14.667,half],[10.764,5.154,-half],[2.249,-9.332,-half],[-11.349,7.715,-half],
    [14.117,17.258,-half],[13.782,-7.251,-half],[-4.822,17.972,-half]]){
    r.patron('browse',x,z,a)
  }
  classroom(r)
}
