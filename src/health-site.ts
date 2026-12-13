import {half,ink,ivory,pi} from './furniture.ts'
import {random} from './geo.ts'
import {healthWorld,healthYaw} from './health-plan.ts'
import {Batch,LIGHT,PAINT,SOIL,STEEL,tint} from './mesh.ts'
import type {CampusProps} from './site.ts'

function marker(m:Batch,site:CampusProps){
  const black=0x252b31,gold=0xeac336
  m.box(0,1.342,0,.669,2.862,.147,black,STEEL)
  for(const a of [0,pi])m.frame(0,0,0,a,()=>{
    const sign=(title:string,x:number,y:number,w:number,h:number,col:number)=>
      site.gfx.poster.sign(m,title,x,y,.082,w,h,0,black,col)
    sign('BMH',-.043,2.115,.446,.199,gold)
    sign('B.C.',-.179,1.879,.168,.092,ivory)
    sign('Matthews',-.073,1.767,.384,.091,ivory)
    sign('Hall',-.175,1.658,.18,.091,ivory)
    // Perforated yellow triangular gradient at the cap and foot.
    for(const [y,n] of [[.241,11],[2.401,4]])for(let i=0;i<n;i++)for(let j=0;j<8;j++){
      const x=-.296+j*.074,v=y+i*.077
      const col=tint(gold,.135+.883*(1-(i+.2)/n))
      m.tri([x,v,.081],[x+.067,v,.081],[x+.034,v+.064,.081],col,PAINT)
      m.tri([x+.007,v+.071,.081],[x+.073,v+.012,.081],[x+.072,v+.073,.081],col,PAINT)
    }
  })
}

export function healthSite(site:CampusProps,rack:(m:Batch,seed:number)=>void){
  const {plan,physics}=site
  function place(u:number,v:number,a:number,w:number,d:number,h:number,draw:(m:Batch)=>void){
    const [x,z]=healthWorld(u,v),y=plan.terrain.at(x,z),yaw=a+healthYaw
    if(h)physics.outdoor.box(x,z,w,d,yaw,y-.126,h+.126)
    site.add(x,z,m=>m.frame(x,y,z,yaw,()=>draw(m)))
  }
  // The freestanding black and gold sign is on the lawn beside BMH Green.
  place(90.37,63.284,-.174,.67,.149,2.785,m=>marker(m,site))
  place(18.156,50.946,half,3.218,1.322,1.093,m=>rack(m,18493))
  place(80.721,20.69,-.045,3.218,1.322,1.093,m=>rack(m,16293))

  // The court light, planting and low mulched beds stay clear of the
  // through-walk and of the landing at the bottom of the four treads.
  place(48.795,27.727,0,.162,.162,4.293,m=>{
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
  bed(40.481,14.622,33,-half)
  bed(40.746,32.954,13,-half)
  bed(40.496,28.231,7,0)
  bed(40.681,32.982,7,0)
  bed(44.308,19.388,24,.053)
  bed(10.219,-1.033,39,0)
  bed(1.285,-1.069,15,0)
  bed(78.989,-3.927,6,0)
}
