import {surface} from './things/reach-and-press/surfaces.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {local,random,type Pt} from './geo.ts'
import {Batch,SOIL,STEEL,STONE,TILE,tint,type V} from './mesh.ts'
import {aluminium,charcoal,fixture} from './park-kit.ts'
import {innId,counterY,counterFront,counterPitch,innFrame,inn,innHeight,innMaples,innRisers,innTables,innYaw,patio,patioStairs,patioUV,patioYaw,paverY,pavingWeight} from './park-inn-plan.ts'
import type {CampusProps} from './site.ts'

const patioCentre=patio(-10.077,-5.016)
const steel=0x525759,curb=0xd2cabc
const level=([u,v]:Pt)=>paverY(u,v)

function paving(site:CampusProps,m:Batch){
  // Use the same sample positions for the visible cut edges and the
  // walking surface. The thin outer lip tapers into the heightfield.
  const grid=(start:number,end:number)=>{
    const values=[...innRisers]
    for(let t=innRisers[0]-.617;t>start;t-=.617)values.unshift(t)
    for(let t=innRisers[2]+.617;t<end;t+=.617)values.push(t)
    return [start,...values,end]
  }
  const table=(u:number,v:number,s:number,t:number):V=>{
    const h=site.plan.terrain.at(...patio(u,v))
    const f=pavingWeight(u,v)
    return [u,innHeight(u+.001*s,v+.001*t,h)-.025+.041*f,v]
  }
  const xs=grid(-28.5,3.85),zs=grid(-15.35,3.511)
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const [a,b]=[xs[i-1],xs[i]],[c,d]=[zs[j-1],zs[j]]
    const l=table(a,d,1,-1),r=table(b,d,-1,-1),s=table(b,c,-1,1),t=table(a,c,1,1)
    const upper=a>=innRisers[0]||c>=innRisers[0]
    m.quad(l,r,s,t,upper?0xc8c4ba:0xa09d99,upper?STONE:TILE,[a*1.78,d*2.315,b*1.78,c*2.315])
    if(innRisers.includes(a)&&c<=a)m.quad(l,t,table(a,c,-1,1),table(a,d,-1,-1),curb,STONE)
    if(innRisers.includes(c)&&a<=c)m.quad(t,s,table(b,c,-1,-1),table(a,c,1,-1),curb,STONE)
  }
}
function terraceRails(site:CampusProps,m?:Batch){
  for(const [u,v] of patioStairs){
    const rot=v===0?0:Math.PI*.5
    for(const s of [-1,1]){
      const p=(d:number)=>local(u,v,rot,s*1.378,d)
      const at=(d:number,up:number):V=>{
        const [x,z]=p(d)
        return [x,innHeight(x,z,0)+up,z]
      }
      const a=at(-.588,.949),b=at(.747,.949)
      if(!m){
        site.physics.outdoor.line(patio(...p(-1.041)),patio(...p(1.12)),.034,a[1]-1.024,b[1]+.07)
        continue
      }
      const tube=(a:V,b:V)=>m.tube(a,b,.027,.027,aluminium,9,STEEL)
      tube(a,b)
      for(const [d,q,t] of [[-.588,a,-1.028],[.747,b,1.206]] as const){
        tube(q,at(t,.949));tube(at(t,.949),at(t,.805));tube(at(t,.805),at(d,.805))
        tube(q,at(d,-.085))
      }
    }
  }
}

function treeWells(site:CampusProps,m?:Batch){
  const rng=random(497)
  for(const [u,v] of innMaples){
    const t=v>u?0:Math.PI*.5
    const y=innHeight(u,v,0),h=innHeight(v>u?u:.565,v>u?.565:v,0)+.073
    if(!m){
      if(h-y>.207)site.physics.outdoor.box(...patio(u,v),1.78,1.78,patioYaw,y-.063,h-y+.121,false)
      continue
    }
    m.frame(u,0,v,t,()=>{
      m.box(0,y+.029,0,1.622,.138,1.648,0x6b543c,SOIL)
      for(const side of [-1,1]){
        m.box(.879*side,h-.35,0,.141,.7,1.863,curb,STONE)
        m.box(0,h-.35,.864*side,1.672,.7,.143,curb,STONE)
      }
      m.box(0,(y+h)*.5-.049,0,1.643,h-y,1.604,0x806245,SOIL)
      // The young maples still have watering bags and twin stakes.
      m.post(0,h-.064,0,.622,.214,0x375934,9,.103)
      for(const side of [-1,1]){
        m.tube([side*.283,h-.133,0],[side*.342,h+1.789,0],.027,.021,0xbf986e)
        m.tube([side*.342,h+1.513,0],[0,h+1.486,0],.017,.022,charcoal)
      }
      for(let i=0;i<12;i++){
        const a=rng()*Math.PI*2,x=.582*Math.cos(a),z=.602*Math.sin(a)
        const c=tint(0xa4a35a,.472+rng())
        for(let j=0;j<7;j++){
          const t=rng()*Math.PI*2,r=.088+rng()*.159
          const a:V=[x-.042,h-.073,z-.023],b:V=[x+.042,h-.073,z+.023]
          const p:V=[x+r*Math.cos(t),h+.193+rng()*.206,z+r*Math.sin(t)]
          m.tri(a,b,p,c);m.tri(b,a,p,c)
        }
      }
    })
  }
  const p=(a:number,r:number):Pt=>{
    const d=1.89+r
    if(a<4)return [-4.303+(4.303-2.698)*a/4,-.798+r]
    if(a>12)return [-.808+r,-2.688-(4.723-2.688)*(a-12)/4]
    return [-2.698+d*Math.sin((a-4)*Math.PI/16),-2.688+d*Math.cos((a-4)*Math.PI/16)]
  }
  const height=1.682
  for(let i=1;i<=16;i++){
    const a=i-1,b=i
    if(!m){
      site.physics.outdoor.line(patio(...p(a,0)),patio(...p(b,0)),.867,1.104,height,false)
      continue
    }
    const tile=(a:number,r:number,y:number):V=>{
      const [x,z]=p(a,r)
      return [x,y,z]
    }
    m.quad(tile(a,.761,height-.069),tile(b,.761,height-.069),tile(b,-.761,height-.069),tile(a,-.761,height-.069),0x65543f,SOIL)
    for(const [r,c] of [[-.867,-.726],[.716,.868]]){
      m.quad(tile(a,c,height),tile(b,c,height),tile(b,r,height),tile(a,r,height),curb,STONE)
      m.quad(tile(a,r,.995),tile(b,r,.995),tile(b,r,height),tile(a,r,height),curb,STONE)
      m.quad(tile(b,c,.995),tile(a,c,.995),tile(a,c,height),tile(b,c,height),curb,STONE)
    }
    for(let k=0;k<43;k++){
      const t=a+(b-a)*rng(),r=rng()*1.383-.671
      const c=tint(0x9b9754,.43+rng())
      const A=tile(t,r-.033,height-.146),B=tile(t,r+.033,height-.146)
      const C=tile(t+rng()*1.29-.61,r+rng()*.392-.18,height+.085+rng()*.41)
      m.tri(A,B,C,c)
      m.tri(B,A,C,c)
    }
  }
}

function table(site:CampusProps,index:number){
  const p=inn(...innTables[index]),yaw=innYaw+(index<5?-.19:index===5?.799:.519),y=level(patioUV(...p))
  fixture(site,p,yaw,m=>{
    for(const u of [-.793,.793]){
      for(const v of [-.682,.682]){
        m.box(u,.171,v,.057,.523,.064,steel,STEEL)
        m.box(u,.014,v,.118,.057,.123,steel,STEEL)
      }
      m.box(u,.321,0,.08,.08,1.381,steel,STEEL)
      m.box(u,.501,0,.081,.507,.092,steel,STEEL)
      m.box(u,.71,0,.087,.097,.757,steel,STEEL)
    }
    for(const [v,w,n,h] of [[-.682,1.841,4,.458],[.682,1.841,4,.458],[0,2.284,10,.792]]){
      m.box(0,h-.037,v,w,.052,n*.08,charcoal,STEEL)
      for(let j=0;j<n;j++)m.box(0,h,v+(j-(n-1)*.5)*.08,w,.031,.063,steel,STEEL)
    }
  },y)
  site.physics.outdoor.box(...p,1.966,1.556,yaw,y-.206,1.104)
  site.picnic(p[0],y,p[1],yaw)
}
const sunshade=(t:number,r:number)=>inn(-5.25-r*Math.sin(t),19-r*Math.cos(t))
const roofEdges=[.372,.675,.951]
function sunScreen(site:CampusProps){
  const p=sunshade(.677,14.41),h=3.637
  for(const t of roofEdges)for(const r of [13.281,15.996]){
    const q=sunshade(t,r)
    site.physics.outdoor.circle(...q,.094,.438,h-.285)
  }
  site.gfx.air?.add(p[0],h-.111,p[1],6.8,.627,true)
  site.add(...p,m=>{
    const pt=(a:number,r:number,y:number):V=>{
      const [x,z]=sunshade(a,r)
      return [x,y,z]
    }
    const beam=(a:V,b:V,r:number,c=charcoal)=>m.tube(a,b,r,r,c,4,STEEL)
    for(const a of roofEdges){
      for(const r of [13.281,15.996]){
        beam(pt(a,r,.422),pt(a,r,h),.114)
        beam(pt(a,r,h-.683),pt(a,r===13.281?r+.589:r-.589,h),.047)
      }
      beam(pt(a,12.484,h),pt(a,16.247,h),.132)
    }
    for(let i=0;i<35;i++){
      const a=.358+i*.017611
      for(const r of [12.535,14.423,16.162]){
        beam(pt(a,r,h),pt(a+.018,r,h),.115)
        if(r===14.423)beam(pt(a,r,h-.076),pt(a+.018,r,h-.076),.021,0xf4d6ab)
      }
      beam(pt(a,12.454,h+.114),pt(a,16.222,h+.114),.067,steel)
    }
  })
}
export function innCourt(site:CampusProps){
  const [x,z]=patio(0,0)
  terraceRails(site)
  treeWells(site)
  site.add(...patioCentre,m=>m.frame(x,0,z,patioYaw,()=>{
    paving(site,m)
    terraceRails(site,m)
    treeWells(site,m)
  }))
  for(let i=0;i<innTables.length;i++)table(site,i)
  sunScreen(site)
  for(const [i,label,product] of [[-1,boardText('city.counter.get-a-cold-drink'),'drink'],[0,boardText('city.counter.get-ice-cream'),'cone'],[1,boardText('city.counter.get-a-burger'),'burger']] as const){
    const [a,b]=innFrame(counterPitch*i,counterFront+.273)
    const y=paverY(...patioUV(a,b))
    const point=site.serve(a,y,b,label,product)
    const base=site.plan.layouts.find(l=>l.b.id===innId)?.b.base
    if(base!==undefined)surface(undefined,point,a,base+counterY+.058,b,innYaw,.12,.12,{flat:true})
    site.gfx.air?.add(a,y+2.546,b,5.169,.595,true)
  }
}
