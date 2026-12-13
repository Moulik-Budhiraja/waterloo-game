import {Room} from './room.ts'
import {Batch,BOARD,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {amber,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {hanging} from './library.ts'
import {local,type Pt} from './geo.ts'

export function circle(m:Batch,x:number,z:number,r:number,c:number,y=.046,start=0,end=2*pi,w=.061){
  const n=Math.ceil((end-start)*r*2.33)+16
  for(let i=0;i<n;i++){
    const a=start+(end-start)*(i+.5)/n
    m.horizontal(x+r*Math.sin(a),y,z+r*Math.cos(a),r*(end-start)/n*1.054,w,c,0,a)
  }
}
export function basketball(r:Room,x:number,z:number,a:number,varsity=false){
  const m=r.m
  const plank=varsity?0xf5cf99:0xe0b27a
  const line=varsity?0x27221e:ivory
  const key=varsity?0x242527:0xa37d40
  const paint=(title:string,u:number,v:number,w:number,d:number,angle:number,paper:number)=>{
    const {poster}=r.gfx
    if(!poster.tile)poster.sign(m,title,0,0,0,w,d,0,paper,ivory,'art')
    else m.horizontal(u,.079,v,w,d,paper,60,angle,poster.tile(title,paper,ivory,'art'))
  }
  r.reserve(x,z,34,20.6,a)
  m.frame(x,0,z,a,()=>{
    m.horizontal(0,.018,0,varsity?33.374:30.36,varsity?20.74:18.41,varsity?plank:0xc59768,BOARD)
    m.horizontal(0,.02,0,varsity?30.933:29.72,16.24,ink)
    m.horizontal(0,.022,0,28.24,15.21,line)
    m.horizontal(0,.024,0,28.108,15.075,plank,BOARD)
    m.horizontal(0,.034,0,.069,15.056,line)
    if(varsity)paint('Warriors crest field',0,0,4.203,4.119,0,plank)
    else {
      circle(m,0,0,1.79,ivory)
      m.post(0,.043,0,.031,1.674,ink,27)
      for(let k=0;k<3;k++)m.horizontal((k-1)*.56,.079,(k-1)*.166,.409,1.648,k===0?0xffe379:k===1?0xffd246:amber,0,-.167)
    }
    for(const s of [-1,1])m.frame(0,0,0,s===1?0:pi,()=>{
      const hoop=12.488
      if(varsity){
        m.horizontal(11.128,.025,0,5.922,5.616,amber)
        paint(s>0?'WATERLOO endzone':'WARRIORS endzone',14.79,0,7.778,1.106,-half,ink)
      }
      m.horizontal(11.153,.027,0,5.81,4.902,ivory)
      m.horizontal(11.19,.029,0,5.735,4.772,key,varsity?0:BOARD)
      circle(m,8.276,0,1.826,line)
      circle(m,hoop,0,6.734,line,.046,pi,2*pi)
      circle(m,hoop,0,1.253,ivory,.047,pi,2*pi)
      for(const dir of [-1,1])m.horizontal(13.25,.035,dir*6.734,1.554,.069,line)
      if(varsity){
        for(const j of [-1,1])for(let k=0;k<4;k++)m.horizontal(8.997+k*1.135,.038,j*2.577,.089,.314,key)
        m.box(15.673,.18,0,2.004,.329,1.691,ink)
        m.box(15.638,.357,0,1.857,.044,1.521,silver)
        m.tube([16.121,.38,0],[14.994,3.396,0],.103,.082,ink,8)
        m.tube([14.871,2.329,0],[13.304,3.499,0],.05,.069,ink,8)
        m.box(13.389,4.386,0,.373,.759,.938,0x14171a)
        r.label('24',13.185,4.391,0,.72,.674,-half,0x111419,0xf66040)
      }
      m.box(15.013,1.963,0,.174,3.934,.285,ink)
      m.box(15.062,1.129,0,.655,2.222,1.059,0x303b42,PLASTER)
      m.box(14.257,3.487,0,2.345,.176,.254,silver)
      m.box(12.974,3.41,0,.114,1.073,1.811,0xacc6c2,GLASS)
      m.box(12.911,2.878,0,.136,.076,1.902,ink)
      for(const j of [-1,1]){
        m.box(12.901,3.333,j*.31,.042,.538,.053,ivory)
        m.box(12.903,3.319+j*.258,0,.047,.045,.648,ivory)
      }
      m.box(12.823,3.061,0,.226,.046,.12,red)
      circle(m,hoop,0,.236,0xdd4627,3.053,0,2*pi,.047)
      for(let j=0;j<12;j++)for(const s of [-1,1])m.tube([hoop+.219*Math.cos(pi*j/6),3.04,.219*Math.sin(pi*j/6)],[hoop+.141*Math.cos(pi*(j+s)/6),2.68,.141*Math.sin(pi*(j+s)/6)],.006,.006,ivory,4,0,false)
    })
  })
  for(let i of [-1,1])r.block(...local(x,z,a,i*(varsity?15.564:15.074),0),varsity?2.19:.726,varsity?1.482:1.077,a,3.946)
}
