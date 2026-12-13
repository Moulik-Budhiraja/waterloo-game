// Engineering 5 and 7 have a frit pattern on the glazing. The two halves
// of a chevron span four panes horizontally and half a storey vertically.
import {Batch,BRICK,GLASS,LIGHT,SLATS,STEEL,STONE,tint} from './mesh.ts'
import {random,clamp} from './geo.ts'
import type {Layout,Edge} from './layout.ts'
const metal=0xb6bfc1,blueGray=0x708595,black=0x293036
const FRIT=29,NORTH=30,SOUTH=31,OVERHEAD=32
export function engineeringFrame(m:Batch,l:Layout,e:Edge,near:boolean,h:number) {
  const {b}=l,w=e.length,id=l.edges.indexOf(e),seven=b.ref==='PSE',six=b.ref==='E6',H=b.h-h,W=w*.5
  if(e.party){
    m.face(0,h+H/2,.001,w,H,0x939c9e)
    return
  }
  const randomize=random(id+632)
  if(six){
    const step=H/Math.max(1,b.levels-1)
    const n=Math.max(1,Math.round(w/1.047)),pw=w/n
    m.face(0,h+H*.5,-.046,w,H,0x868e8d,STEEL)
    for(let j=0;j<n;j++) {
      const col=[0xa4a8a5,0xa8aaa6,0xbfc0bc,0xbcbbb8,0xbcbab5,0xb9b8b0,0xc3c1b9,0xabaca6]
      const x=-W+(j+.5)*pw
      for(let f=0;f<b.levels-1;f++){
        const y=h+f*step
        const painted=col[Math.floor(randomize()*col.length)]
        const isGlass=([2,4,8].includes(id)&&f>=1&&j>0&&j<n-1)||
          ([0,6,9].includes(id)&&(j%3===1||((j+5*f+3*id)%13===4||randomize()>.875)))||
          (id===3&&(j===1||j===n-2)&&f!==2)
        const high=isGlass?blueGray:painted
        m.face(x,y+.418,.003,pw-.024,.814,painted,0)
        m.face(x,y+step*.5+.416,.003,pw-.024,step-.866,high,isGlass?GLASS:0,0,isGlass?[.14,.26,1.46,3.368]:undefined,.904,1)
        if(isGlass) {
          m.box(x,y+step*.523,.02,pw,.041,.039,0x53585b)
          m.box(x,y+.858,.037,pw,.057,.098,0x6a7276)
        }
      }
    }
    for(let j=1;j<b.levels-1;j++)m.box(0,h+j*step,.018,w,.056,.125,0x889190,STEEL)
  }else{
    const height=seven?12:8
    const n=Math.max(1,Math.round(w/6.04))
    const pure=seven&&(id===0||id===2||id===6||id===9)||!seven&&id===3
    const kind=seven&&id===4?SOUTH:seven&&id===8?NORTH:!seven&&[5,6].includes(id)?OVERHEAD:FRIT
    m.face(0,h+H/2,-.013,w,H,pure?0x6e9fae:0xc5c8c9,pure?GLASS:kind,0,[0,0,pure?w:n,pure?H:height])
    const count=n*4,dx=w/count
    for(let j=0;j<=count;j++) {
      const x=-W+j*dx
      m.box(x,h+H/2,.009,near?.041:.026,H,.052,pure?0x506571:0x97a2a4)
    }
    for(let j=0;j<height;j++){
      const y=h+j*H/height
      m.box(0,y,.018,w,.05,.084,pure&&j%2===0?0x526670:0xaeb8ba)
      if(j%2===0&&!pure){
        m.box(0,y-.053,.022,w,.084,.07,0xd0d1cc)
        m.box(0,y+.032,.021,w,.037,.055,0x838e91)
      }
      if(pure&&j%2===0&&near)m.box(0,y+.083,.05,w,.149,.128,0x576973)
    }
    const bay=(x:number,y:number,width:number,depth:number)=>{
      m.box(x,y,.078,width,depth,.16,black)
      m.face(x,y,.171,width-.25,depth-.21,0x243744,GLASS)
      const cols=Math.max(1,Math.round(width/1.51))
      for(let j=1;j<cols;j++)m.box(x+width*(j/cols-.5),y,.208,.087,depth,.129,0x637176,STEEL)
      for(const side of [-1,1])m.box(x+side*(width/2-.048),y,.127,.102,depth,.33,metal,STEEL)
    }
    if(seven&&id===5){
      bay(W-1.99,h+.34*H,3.81,.68*H)
      bay(-W+w*.277,h+.4*H,1.716,.80*H)
    }
    if(seven&&id===7)bay(-W+2.132,h+H*.34,4.224,H*.68)
    if(!seven&&id===0)bay(-W+.64*w,h+.482*H,1.588,.96*H)
    if(!seven&&id===6)bay(-W+3.07,h+H*.46,6.12,H*.92)
  }
  m.box(0,b.h-.056,.038,w+.041,.18,.145,metal,STEEL)
}
export function engineeringRoof(m:Batch,l:Layout){
  const {b,origin,yaw}=l
  m.frame(origin[0],b.base+b.h,origin[1],yaw,()=>{
    if(b.ref==='PSE'){
      m.box(.11,1.8,7.46,67.63,3.62,21.392,0x292f36,SLATS)
      m.box(.11,3.632,7.46,67.92,.26,21.354,0x6f7578,STEEL)
      for(let j=0;j<=35;j++)m.box(-33.53+j*1.921,1.899,-3.236,.064,3.53,.132,0x3a4144)
      for(const x of [-33.741,33.976])for(let j=0;j<=12;j++)m.box(x,1.818,-3.079+j*1.753,.177,3.57,.061,0x444c53)
      for(let j=0;j<8;j++){
        m.box(-33.41+j*8.47,.38,30.8,3.976,.765,10.62,0x5d6f74,GLASS)
        for(let i=0;i<6;i++)m.box(-33.41+j*8.47,.804,25.6+i*2.08,4.028,.14,.105,metal)
      }
    }else if(b.ref==='E5'){
      m.box(-.68,1.261,1.26,68.141,2.537,19.67,0x383a3b,SLATS)
      m.box(-.68,2.58,1.26,68.231,.12,19.758,0x848788)
      for(const x of [5.3,12.24]){
        m.box(x,3.6,-4.941,5.64,2.69,6.24,0x888d8c,SLATS)
        m.post(x,4.95,-4.941,.67,2.07,black,15)
      }
    }else{
      m.box(2.36,1.94,-.38,29.75,3.88,22.8,0x575d60,SLATS)
      for(let j=0;j<3;j++){
        m.box(11.46-j*10.62,4.62,.2,5.31,1.793,6.611,0x717779,STEEL)
        m.post(11.46-j*10.62,5.54,.2,.576,1.72,black,19)
      }
    }
  })
}
