import {mounted} from './things/campus-building-registry/presentation.ts'
import {publicCourt} from './health-court.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import {random} from './geo.ts'
import {hallman,hallmanYaw,healthWorld,healthYaw} from './health-plan.ts'
import {Batch,LIGHT,PAINT,SOIL,STEEL,tint} from './mesh.ts'
import type {CampusProps} from './site.ts'

function marker(m:Batch,site:CampusProps){
  const black=0x252b31,gold=0xeac336
  m.box(0,1.342,0,.669,2.862,.147,black,STEEL)
  for(const a of [0,pi])m.frame(0,0,0,a,()=>{
    const sign=(title:string,x:number,y:number,w:number,h:number,col:number)=>
      site.gfx.poster.sign(m,title,x,y,.082,w,h,0,black,col)
    sign(mounted('EXP').code!,.023,2.192,.429,.166,gold)
    for(const [j,title]of ['B.C.','Matthews','Hall',mounted('BMH').code!,'','Lyle S.','Hallman','Institute',mounted('LHI').code!].entries()){
      if(!title)continue
      const w=title.length*.042
      sign(title,w*.5-.184,1.968-j*.084,w,.071,ivory)
    }
    // Perforated yellow triangular gradient at the cap and foot.
    for(const [y,n] of [[.241,11],[2.401,4]])for(let i=0;i<n;i++)for(let j=0;j<8;j++){
      const x=-.296+j*.074,v=y+i*.077
      const col=tint(gold,.135+.883*(1-(i+.2)/n))
      m.tri([x,v,.081],[x+.067,v,.081],[x+.034,v+.064,.081],col,PAINT)
      m.tri([x+.007,v+.071,.081],[x+.073,v+.012,.081],[x+.072,v+.073,.081],col,PAINT)
    }
  })
}

function returnHoops(m:Batch){
  const metal=0xabb4bc
  for(const x of [-.319,.319])m.box(x,.023,0,.071,.045,3.083,0x74787b,STEEL)
  for(let j=0;j<5;j++){
    const z=(j-2)*.706
    m.box(0,.043,z,1.486,.049,.054,metal,STEEL)
    for(const side of [-1,1]){
      m.post(side*.696,.076,z,.745,.024,metal,7,.024,STEEL)
      for(let k=0;k<5;k++){
        const point=(a:number):[number,number,number]=>[side*(.552+.144*Math.cos(a)),.82+.144*Math.sin(a),z]
        m.tube(point(k*pi/10),point((k+1)*pi/10),.024,.024,metal,7,STEEL)
      }
    }
    m.tube([-.552,.964,z],[.552,.964,z],.024,.024,metal,7,STEEL)
  }
}

function sortingStation(m:Batch){
  const black=0x24232a
  m.box(0,.614,0,1.71,1.273,.621,black,STEEL)
  m.box(0,1.242,0,1.765,.068,.688,0x41434a,STEEL)
  for(const j of [-1,0,1]){
    const x=j*.558
    m.box(x,.594,.318,.501,1.061,.023,0x33363e,PAINT)
    m.box(x,.512,.339,.41,.479,.017,j===0?0x2869a2:0x22242a)
    m.box(x,.814,.338,.363,.132,.021,j===0?0x194675:0x646468)
    m.box(x,.993,.346,.38,.091,.028,0x111218)
    for(const k of [-1,0,1])m.box(x+k*.105,.531,.354,.078,.142,.018,0xcacbc7)
  }
}

export function healthSite(site:CampusProps,rack:(m:Batch,seed:number)=>void){
  const {plan,physics}=site
  publicCourt(site)
  function place(u:number,v:number,a:number,w:number,d:number,h:number,draw:(m:Batch)=>void){
    const [x,z]=healthWorld(u,v),y=plan.terrain.at(x,z),yaw=a+healthYaw
    if(h)physics.outdoor.box(x,z,w,d,yaw,y-.126,h+.126)
    site.add(x,z,m=>m.frame(x,y,z,yaw,()=>draw(m)))
  }
  // The freestanding black and gold sign is on the lawn beside BMH Green.
  place(...hallman(87.514,82.327),hallmanYaw+.241,.67,.149,2.785,m=>marker(m,site))
  place(...hallman(84.82,60.213),hallmanYaw,1.52,3.038,.985,returnHoops)
  place(...hallman(92.431,57.934),hallmanYaw,1.739,.66,1.278,sortingStation)
  place(...hallman(89.385,56.674),hallmanYaw,.153,.153,1.068,m=>{
    m.post(0,-.054,0,1.092,.073,0xe8e4df,10,.073,STEEL)
    m.post(0,1.013,0,.06,.078,0x373b40,10,.078,STEEL)
  })
  place(18.156,50.946,half,3.218,1.322,1.093,m=>rack(m,18493))
  place(80.721,20.69,-.045,3.218,1.322,1.093,m=>rack(m,16293))

  // The court light, planting and low mulched beds stay clear of the
  // through-walk and of the landing at the bottom of the four treads.
  place(55.701,31.694,0,.162,.162,4.293,m=>{
    m.post(0,-.055,0,4.171,.056,ink,9,.047,STEEL)
    m.post(0,4.083,0,.204,.267,ink,12,.291,STEEL)
    m.post(0,4.066,0,.022,.232,0xffedb9,12,.233,LIGHT)
    m.post(0,0,0,.236,.129,0x9e9e9a,8)
  })
  const rnd=random(16921821)
  function bed(x:number,z:number,count:number,a:number){
    for(let j=0;j<count;j++){
      const t=j*.418,u=x+t*Math.cos(a),v=z-t*Math.sin(a)
      place(u,v,a,0,0,0,m=>{
        m.post(0,-.122,0,.142,.488,0x664632,8,.412,SOIL)
        const h=.153+rnd()*.368
        const color=rnd()<.197?0x81453a:0x446832
        for(let i=0;i<6;i++){
          const f=(i+rnd()*.173)*pi/3,x=.21*Math.cos(f),z=.21*Math.sin(f)
          const c=tint(color,.6+.71*rnd())
          m.tube([x*.45,-.032,z*.45],[x,h,z],.147,.058,c,5)
        }
      })
    }
  }
  bed(40.481,19.074,16,-half)
  bed(40.277,35.517,8,-half)
  bed(44.696,31.264,11,0)
  bed(44.84,31.66,8,-half)
  bed(44.308,19.388,24,.053)
  bed(10.219,-1.033,39,0)
  bed(1.285,-1.069,15,0)
  bed(78.989,-3.927,6,0)
}
