import {curb} from './streets.ts'
import type {CampusProps} from './site.ts'
import {boxRing,local,random,type Pt,type Ring} from './geo.ts'
import {clippedShrubs,planterBeds} from './park-planting.ts'
import {fixture,stripe} from './park-kit.ts'
import {STONE,SOIL} from './mesh.ts'
import {villageYaw,vPoint as at} from './west-luther-plan.ts'
import {arborIsland,villas,rearBay,windowDepth} from './west-villa-plan.ts'

function beds(site:CampusProps){
  const rnd=random(4789)
  const framed:[Ring,number,number?][]=[]
  const front:[Pt,number,number][]=[],back:[Pt,number,number][]=[]
  for(const t of villas)for(const b of t.bays)for(const s of [-1,1]){
    const {x,deck,half,depth}=rearBay(t,b)
    if(deck){
      const shrubs=t.point(x+s*(half-.38),depth+.829)
      framed.push([boxRing(...shrubs,2.077,1.478,t.yaw),.922])
      back.push([t.point(x+s*(half+1.31),depth-.248),2.272+.821*rnd(),.924])
    }
    if(t.style==='tall'||t.id%5===2&&rnd()<.293)continue
    const u=b.w+1.337
    const p=t.point(b.x+s*u,-windowDepth-.624)
    const y=fixture(site,p,t.yaw,m=>{
      m.box(0,-.028,0,2.491,.216,1.146,0xb7a087,STONE)
      m.box(0,.08,0,2.308,.027,.961,0x5f4430,SOIL)
    })
    const clipped=t.id===156064994&&b.x<0&&s<0||rnd()>.491
    if(clipped)front.push([local(...p,t.yaw,-s*.732,0),2.072+.757*rnd(),.757])
    front.push([local(...p,t.yaw,s*.507,-.136),.54+.314*rnd(),.641])
    framed.push([boxRing(...p,clipped?1.396:2.196,.789,t.yaw),.47,y+.056])
  }
  for(const [u,v,h,r] of [
    [-101.762,104.161,1.966,.903],[-100.591,105.27,2.328,1.076],[-99.17,106.422,1.912,1.117],
    [-102.056,111.167,1.363,1.167],[-100.419,111.615,1.791,1.118],[-98.471,112.923,2.357,1.279],
    [-97.152,114.073,1.414,1.114],[-97.898,116.17,1.387,.912],[-100.155,116.225,1.271,1.157]
  ])front.push([at(u,v),h,r])
  clippedShrubs(site,at(-122,76),front)
  clippedShrubs(site,at(-157,175),back)
  planterBeds(site,at(-153,84),'Front gardens',framed)
}

// Shallow speed cushions come in pairs, one on each side of the drive.
function streets(site:CampusProps){
  const edges:Ring[]=[
    [...arborIsland,arborIsland[0]],
    // The two ends of the oval and the walking route along the
    // drainage garden, with a gap at each marked crossing.
    [[-172.924,115.638],[-171.091,115.318],[-169.176,114.244],[-168.119,112.874],
      [-166.979,111.228],[-166.712,109.271],[-166.814,106.119]],
    [[-183.773,107.192],[-183.272,109.361],[-182.531,111.798],[-181.187,113.398],
      [-179.34,114.845],[-177.876,115.353],[-176.197,115.669]],
    [[-171.272,29.293],[-171.783,11.138],[-172.008,6.63],[-172.606,2.813],[-173.468,1.261],
      [-174.598,.301],[-176.716,-.29],[-179.752,.029],[-184.463,1.656],[-189.947,4.387],
      [-192.973,6.235],[-195.024,8.318],[-196.745,11.173],[-197.117,13.428],[-197.188,15.622],
      [-196.299,22.811]]
  ]
  for(const p of edges)curb(site,p.reverse().map(q=>at(...q)))
  const yellow=0xecc555,white=0xede8de
  for(const [u,v,a] of [
    [-199.799,24.617,.146],[-191.816,76.977,.146],[-180.833,148.447,.146],
    [-167.172,30.364,.044],[-165.078,69.82,.044],[-186.644,-.624,-.414],
    [-127.819,-9.313,-.211],[-151.761,174.425,Math.PI/2],[-123.037,174.439,Math.PI/2],
    [-81.131,-2.911,.014]
  ]){
    const centre=at(u,v),yaw=villageYaw+a
    site.add(...centre,m=>{
      for(const s of [-1,1]){
        const pt=(x:number,z:number)=>local(...centre,yaw,x*s,z)
        stripe(site,m,[pt(.426,0),pt(2.776,0)],.792,yellow,.028,.463)
        for(const x of [.763,1.424,2.079])stripe(site,m,[pt(x,-.38),pt(x,.36)],.039,0x9c7833,.031)
      }
    })
  }
  for(const [u,v,a,w] of [[-184.412,129.667,.153,6.285],[-200.751,-1.169,.49,8.416],[-107.51,-12.972,1.03,6.782]]){
    const centre=at(u,v)
    site.add(...centre,m=>{
      for(let i=0;i<Math.round(w/.868);i++){
        const x=-w*.5+.344+i*.869
        stripe(site,m,[-.999,.999].map(z=>local(...centre,villageYaw+a,x,z)),.386,white)
      }
    })
  }
  const turn=at(-82.813,-22.637)
  site.add(...turn,m=>{
    for(const [i,c] of [0xe55442,0xf39b3b,0xe4c943,0x59aa82,0x478ec5,0x885b9c].entries()){
      stripe(site,m,[-2.169,2.276].map(x=>local(...turn,villageYaw-.331,x,(i-2.5)*.361)),.364,c)
    }
  })
}
export function villaGardens(site:CampusProps){
  beds(site)
  streets(site)
}
