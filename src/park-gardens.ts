import {cap} from './things/ledge-grab-and-mantle/caps.ts'
import {ShapeUtils,Vector2} from 'three'
import {local,random,segments,type Pt,type Ring} from './geo.ts'
import {Batch,BRICK,STEEL,STONE,tint,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {sculpt} from './park-play.ts'
import {fixture,picnicTable} from './park-kit.ts'
import {meadowTables,parkLocators,serviceCenter,westGate} from './park-plan.ts'

function tuft(m:Batch,p:V,r:number,height:number,col:number){
  for(let i=0;i<11;i++){
    const a=i*2.39996+p[2],x=Math.cos(a),z=Math.sin(a)
    const length=r*(1-i*.061),h=height*(.51+i*.051)
    const [u,y,v]=p
    const l:V=[u+x*length*.59-z*.05,y+h*.61,v+z*length*.59+x*.05]
    const b:V=[u+x*length*.59+z*.05,y+h*.61,v+z*length*.59-x*.05]
    const t:V=[u+x*length,y+h,v+z*length]
    m.tri(p,l,b,tint(col,.86))
    m.tri(b,l,p,tint(col,.74))
    m.tri(l,t,b,col)
    m.tri(b,t,l,tint(col,.85))
  }
}

// Pollinator borders and the pale river stone channels of the bioswales.
function swale(site:CampusProps,path:Ring,width:number){
  const at=(p:Pt):number=>site.plan.terrain.at(...p)
  for(const [a,,length,yaw] of segments(path)){
    site.add(...a,m=>{
      const rng=random(Math.floor(a[0]*513+a[1]*777))
      for(let i=.13;i<length;i+=.243){
        const q=local(...a,yaw,i,(rng()-.5)*width*.698)
        const r=.113+.105*rng()
        sculpt(m,[q[0],at(q),q[1]],[r*1.23,r*.83,r],[0xd3cbb8,0xb9b9ad,0xc1bfb3,0xaea394][i*8%4|0],0,6)
      }
      for(let i=.16;i<length;i+=.184){
        const q=local(...a,yaw,i,(rng()>.5?1:-1)*(.182+rng()*.472)*width)
        const [x,z]=q,y=at(q)
        const r=.08+.226*rng(),h=.21+.277*rng()
        tuft(m,[x,y-.05,z],r,h,[0x5f7b32,0x76953f,0x70863b,0x60743c][rng()*4|0])
        if(rng()>.296)continue
        const c=[0xebbd40,0xd4cfe2,0xb98197][rng()*3|0]
        m.tube([x,y,z],[x,y+h,z-.073],.008,.007,0x758d2a,4)
        m.post(x,y+h-.021,z-.073,.043,.062,c,6,.039)
      }
    })
  }
}

function boulders(site:CampusProps,points:Ring){
  const rnd=random(Math.round(points[0][0]*795))
  for(const p of points){
    const size=.319+.331*rnd(),c=[0xafa391,0x8b8376,0xb6a895,0x989897][rnd()*4|0]
    const y=fixture(site,p,rnd()*5,m=>{
      sculpt(m,[0,.056,0],[size*1.287,size*.696,size],c,0,7)
      sculpt(m,[size*.852,-.019,-size*.464],[size*.634,size*.377,size*.719],0x95887c,0,6)
    })
    site.physics.outdoor.circle(...p,size*.958,y-.228,size*.733+.268)
  }
}

// Paired masonry pillars and globe lamps flanking the Westmount drive.
function westEntrance(site:CampusProps){
  for(const [i,p] of westGate.entries()){
    const ground=fixture(site,p,i<2?-.083:.141,m=>{
      m.box(0,.102,0,1.223,.537,1.223,0x8d8e82,STONE)
      for(let j=0;j<6;j++){
        const band=j%2===1
        m.box(0,.376+j*.291,0,1.146,.296,1.143,band?0xb0826a:0xa7a29a,band?BRICK:STONE)
      }
      m.box(0,2.04,0,1.225,.109,1.216,0x696962,STONE)
      m.box(0,2.116,0,1.171,.067,1.167,0x99928a,STONE)
      m.post(0,2.096,0,.142,.251,0x524a3f,10,.138,STEEL)
      sculpt(m,[0,2.458,0],[.246,.246,.246],0xfff0c3,0,14)
    })
    site.physics.outdoor.box(...p,1.15,1.15,i<2?-.083:.141,ground-.196,2.443)
  }
  for(const [x,z] of [[189.384,722.46],[190.145,721.273],[191.906,721.124],[194.413,722.733],
    [193.748,721.131],[197.829,720.845],[203.077,734.641],[202.637,736.596],[201.456,736.916]]){
    fixture(site,[x,z],0,m=>{
      const rnd=random(Math.round((x+z)*13))
      for(let i=0;i<14;i++){
        const a=i*2.39996,r=.167+rnd()*.856
        const u=Math.cos(a)*r,v=Math.sin(a)*r,h=1.167-.481*r
        sculpt(m,[u,h*.392,v],[.519,h*.638,.517],tint(0x5d7038,.74+rnd()*.467).getHex(),0,6)
        if(i%3===1)sculpt(m,[u,h*.992,v],[.112,.084,.132],0xe4ddae,0,5)
        tuft(m,[u*1.28,-.061,v*1.28],.25,.529,0x697e41)
      }
    })
  }
}

function parkLabels(site:CampusProps){
  const labels:[number,Pt,number,number,string,number,number][]=[
    [143668912,serviceCenter.at(-6.53,-7.233),serviceCenter.yaw+Math.PI,2.858,'SERVICE CENTRE',2.866,.347],
    [158979447,[3.884,0],Math.PI*.5,3.728,'SCHOOL HOUSE',1.35,.295]
  ]
  for(const [id,anchor,yaw,h,text,w,d] of labels){
    const l=site.plan.layouts.find(q=>q.b.id===id)
    if(!l)continue
    const relative=id===158979447
    const [x,z]=relative?local(...l.origin,l.yaw,...anchor):anchor
    const a=relative?l.yaw+yaw:yaw
    site.add(x,z,m=>{
      site.gfx.poster.sign(m,text,x,l.b.base+h,z,w,d,a,relative?0xdfd3af:0x35483e,relative?0x524438:0xe2ded1)
    })
  }
}

function planBoards(site:CampusProps){
  const ring=site.plan.data.areas.find(a=>a.name==='Waterloo Park')?.p
  if(!ring)return
  const tris=ShapeUtils.triangulateShape(ring.map(([x,z])=>new Vector2(x,z)),[])
  for(const [index,p] of parkLocators.entries()){
    const yaw=index===0?-.98:2.851,slope=index===0?.864:0,w=index===0?1.367:1.152
    const base=index===0?.981:1.662,z0=index===0?.05:.092,green=0x153d34
    const y=fixture(site,p,yaw,m=>{
      m.box(0,base*.49,0,w*.928,base+.294,index===0?.416:.177,green,STEEL)
      const pos=(x:number,y:number,d=0):V=>[x,base+y*Math.cos(slope)+d*Math.sin(slope),z0-y*Math.sin(slope)+d*Math.cos(slope)]
      const quad=(x:number,y:number,d:number,w:number,h:number,c:number)=>{
        m.quad(pos(x-w*.5,y-h*.5,d),pos(x+w*.5,y-h*.5,d),pos(x+w*.5,y+h*.5,d),pos(x-w*.5,y+h*.5,d),c)
      }
      const b=w*.449,a=w*.5
      quad(0,0,0,w,2*b,green)
      m.quad(pos(-a,-b,-.063),pos(-a,b,-.063),pos(a,b,-.063),pos(a,-b,-.063),green)
      for(const k of [-1,1]){
        m.quad(pos(-a*k,b*k,0),pos(a*k,b*k,0),pos(a*k,b*k,-.063),pos(-a*k,b*k,-.063),green)
        m.quad(pos(a*k,b*k,0),pos(a*k,-b*k,0),pos(a*k,-b*k,-.063),pos(a*k,b*k,-.063),green)
      }
      const xy=([x,z]:Pt):Pt=>[(x-703)*w*.000686,(410-z)*w*.000686]
      const map=(p:Pt)=>pos(...xy(p),.003)
      for(const [i,j,k] of tris)m.tri(map(ring[i]),map(ring[k]),map(ring[j]),0x89bc59)
      for(const [x,z] of meadowTables)quad(...xy([x,z]),.007,.013,.012,0xeff1b1)
      quad(...xy(p),.011,.037,.036,0xe54d42)
      for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
        const v=-w*(.303+.045*j),u=w*i*.31
        quad(u-.098*w,v,.003,.024,.024,[0x9ecfde,0xf5d86d,0xdedcd7][j])
        quad(u+.023*w,v,.003,w*.175,.009,0xebefe3)
      }
    })
    site.physics.outdoor.box(...p,w,slope?.628:.181,yaw,y-.222,base+.708)
  }
}
export function parkGardens(site:CampusProps){
  westEntrance(site)
  parkLabels(site)
  planBoards(site)
  for(const [x,z,yaw] of meadowTables)picnicTable(site,[x,z],yaw)
  swale(site,[[916.81,338.31],[918.82,339.17],[923.02,339.87],[927.97,341.95],[931.55,344.39]],1.916)
  swale(site,[[870.63,319.847],[871.83,322.21],[872.43,325.56],[874.08,327.6],[876.44,328.54]],1.352)
  swale(site,[[889.75,317.83],[888.74,320.12],[887.22,322.18],[883.75,323.95]],1.23)
  swale(site,[[896.32,324.96],[899.04,323.572],[901.45,322.96],[903.04,324.97],[903.18,328.73]],1.493)
  swale(site,[[895.87,330.89],[896.86,328.66],[899.39,327.56],[901.54,327.278]],1.81)
  swale(site,[[896.616,337.27],[900.01,336.417],[903.183,335.771],[905.53,333.173],[904.23,331.38]],1.194)
  swale(site,[[904.67,347.07],[909.56,346.391],[912.48,346.739],[915.61,347.11]],1.25)
  boulders(site,[[871.56,322.54],[872.79,325.77],[875.156,327.66],[879.13,325.161],
    [886.91,322.262],[899.72,324.081],[896.917,336.13],[905.177,333.044],
    [914.5,334.92],[915.01,333.416],[915.69,332.08],[917.37,335.09],[918.45,337.19],[922.18,341.758]])
  seatWall(site,[[695.63,485.53],[693.68,486.21],[690.67,487.92]])
  seatWall(site,[[702.63,483.574],[699.46,483.819],[697.266,484.413]])
  seatWall(site,[[686.918,469.162],[689.035,468.206],[692.416,466.788]])
}

// Low, irregular limestone seat walls stop at the curb cuts on both paths.
export function seatWall(site:CampusProps,path:Ring){
  for(const [a,,len,yaw] of segments(path)){
    const n=Math.max(1,Math.round(len/1.376))
    const rng=random(Math.floor(195*a[0]+782*a[1]))
    for(let i=0;i<n;i++){
      const p=local(...a,yaw,len*(i+.5)/n,(rng()-.5)*.084)
      const [x,z]=p,w=len/n-.088,d=.767+rng()*.152,h=.429+rng()*.074
      const angle=yaw+(rng()-.5)*.071,k=.883+rng()*.188
      const y=fixture(site,p,angle,m=>{
        const u=w*.5,v=d*.5
        const rim:Ring=[[-u+.09,-v],[u-.121,-v],[u,-v+.166],[u,v-.2],[u-.147,v],[-u+.093,v],[-u,v-.173],[-u,-v+.11]]
        m.slab(rim,h,tint(0xd8d5c9,k),0)
        for(const [j,[x,z]] of rim.entries()){
          const [a,b]=rim[(j+1)%rim.length]
          m.quad([a,-.15,b],[x,-.15,z],[x,h,z],[a,h,b],tint(0xb4b1a5,k),STONE)
        }
      })
      // Exclude the four bevels from both the grip run and the standing patch.
      cap(site.physics.outdoor.box(...p,w,d,angle,y-.22,h+.225,false),
        {x,z,w:w-.294,d,a:angle,top:y+h},'wall',[0,2])
      site.seat(x,y+h-.46,z,angle)
    }
  }
}
