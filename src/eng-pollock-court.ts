import {half,pi} from './furniture.ts'
import {BRICK,LIGHT,PAINT,ROOF,STEEL,STONE,type Batch,type V} from './mesh.ts'
import type {Pt} from './geo.ts'
import {pollock} from './eng-south-plan.ts'
import {edgeFrame} from './layout.ts'

const buff=0xb2a797,white=0xdedcda,metal=0x514e49,shade=0x484249
export const portalPiers=[
  [134.318,287.292,140.093,287.942],
  [133.107,300.136,138.932,300.756]
]

// The fourth floor crosses the drive at a different depth from the two
// floors below it. The outer edge of the roof projects farther still.
export function pollockDrive(m:Batch,detail:boolean){
  const end=300.756,start=277.648,w=end-start,z=(start+end)/2,base=12.434
  m.box(138.967,12.874,293.994,11.883,.891,13.559,0xbdb7a8,STONE)
  m.box(133.475,12.919,z,1.037,.996,w,white,STONE)
  m.box(133.535,13.784,z,.687,1.064,w,white,STONE)
  m.box(132.999,17.051,z,1.286,2.456,w,white,STONE)
  m.box(133.254,16.001,z,1.208,.126,w,0xa19c94,STONE)
  // Cap and soffit on the return beside the circular stair.
  const arc=pollock.outline(1).filter(([x,z])=>x>127.49&&x<129.621&&z>276.864&&z<280.97)
  const drum=[...arc,[132.451,280.962] as Pt,[132.451,276.872] as Pt]
  m.slab(drum,14.542,0xd4d0cd,ROOF)
  for(const {x,z,yaw:a,length:d} of edgeFrame(drum)){
    m.face(x,13.901,z,d+.023,1.263,buff,BRICK,a)
    m.box(x,14.543,z,d+.025,.087,.127,white,STEEL,a)
  }
  for(const [j,[x,t,u,v]] of portalPiers.entries()){
    const x0=(x+u)/2,z0=(t+v)/2
    m.box(x0,(base+1.354)/2,z0,u-x,base-1.316,v-t,j?0xd3c9b8:buff,j?STONE:BRICK)
    m.box(x0,1.641,z0,u-x+.062,.502,v-t+.061,0x998c80,STONE)
    if(!detail)continue
    if(j){
      m.box(135.377,7.388,t-.04,.098,7.572,.083,metal,STEEL)
      m.box(135.859,11.181,t-.04,1.073,.082,.085,metal,STEEL)
      m.box(136.483,11.174,t-.119,.272,.246,.223,metal,STEEL)
      m.box(136.483,11.059,t-.207,.229,.067,.123,0xffeac1,LIGHT)
      m.box(x-.038,6.898,z0,.271,11.228,.771,white,STONE)
    }else{
      m.box(x-.073,6.755,z0,.209,.257,.259,metal,STEEL)
      m.box(x-.18,6.7,z0,.041,.104,.185,0xfff5ce,LIGHT)
      m.box(x-.057,5.771,z0,.062,.238,.268,0xa6a09a,STEEL)
    }
  }
  if(!detail)return
  for(let j=0;j<=12;j++){
    const v=start+j*w/12
    m.box(132.347,17.058,v,.021,2.438,.016,0xaaa59e)
    m.box(133.182,13.76,v,.024,1.08,.017,0xaaa59e)
  }
  for(const [x,y,d] of [[132.357,18.268,.312],[133.182,14.302,.551],[133.621,15.871,.4]])
    m.box(x,y,z,d,.046,w+.088,metal,STEEL)
  for(const u of [135.051,141.307])for(const v of [289.373,293.687,298.032]){
    m.box(u,12.404,v,.402,.038,.424,metal,STEEL)
    m.box(u,12.377,v,.29,.022,.31,0xffebca,LIGHT)
  }
  // First-floor masonry above the lower yard and the glazed bands
  // behind it. The front terrace at the C&D has no elevated metal rail.
  m.box(133.634,5.981,283.655,3.367,.414,5.364,buff,BRICK)
  m.box(133.675,6.189,283.658,3.483,.081,5.422,white,STONE)
  m.box(135.288,9.384,284.096,.541,1.371,6.382,white,STONE)
  m.box(135.376,10.557,284.096,.197,.941,6.382,0x6b6156,STEEL)
  for(const y of [9.989,11.04])m.box(135.217,y,284.096,.166,.047,6.382,metal,STEEL)
  for(let i=1;i<5;i++)m.box(135.169,10.517,280.961+i*1.254,.074,1.066,.061,metal,STEEL)
  // Platform between the square pylon and the stair drum.
  m.box(126.409,10.301,275.872,4.222,.417,1.831,white,STONE)
  m.box(126.394,10.704,276.747,4.218,.503,.187,white,STONE)
  m.box(124.381,10.713,275.911,.217,.521,1.849,white,STONE)
  m.box(127.393,10.036,275.839,.421,.096,.367,metal,STEEL)
  m.box(127.393,9.972,275.839,.29,.049,.274,0xfff0c1,LIGHT)
  for(const u of [124.528,128.373]){
    m.box(u,11.342,275.984,.103,.791,.12,white,STEEL)
    m.box(u,11.685,275.864,.127,.233,1.824,white,STEEL)
  }
  m.box(126.437,11.675,276.759,4.181,.26,.119,white,STEEL)
  m.box(126.476,14.297,275.991,.381,5.684,.362,0x9d917e,STONE)
  for(const q of [270.792,273.618]){
    m.box(120.763,6.322,q,.45,.16,.311,shade,STEEL)
    m.box(120.704,6.237,q,.31,.051,.27,0xfff4d4,LIGHT)
  }
}

// Early Morning Dream, as painted in the Architectural Engineering tour.
// Its bent plates flank a much thinner edge-on disk and upright shaft.
export function pollockSculpture(m:Batch){
  const c=0x53318a,edge=0x392465
  m.frame(132.287,1.531,299.31,-half,()=>{
    const sheet=(a:V,b:V,u:V,v:V,col=c)=>{
      m.quad(a,b,u,v,col,PAINT)
      m.quad(v,u,b,a,col,PAINT)
    }
    const profile=(x0:number,x1:number,y:number,h:number,z:number,r:number)=>{
      let q:V=[x0,h,z]
      m.box((x0+x1)/2,y+(h-r-y)*.5,z,x1-x0,h-y-r,.055,c,PAINT)
      for(let i=1;i<=14;i++){
        const u=x0+(x1-x0)*i/14
        const p:V=[u,h-r*Math.sqrt(Math.max(0,1-((u-x1)/(x0-x1))**2)),z]
        sheet([q[0],h-r-.002,z],[u,h-r-.002,z],p,q)
        q=p
      }
    }
    profile(-.658,.307,.034,2.286,.639,1.278)
    m.box(-.598,.923,-.002,.071,1.737,1.302,c,PAINT)
    m.box(.009,.841,-.419,.8,1.655,.083,c,PAINT)
    // Folded top and a quarter-cylinder return.
    m.box(.079,3.358,-.127,.863,1.183,.069,c,PAINT)
    m.box(.471,3.428,-.002,.069,.992,.574,c,PAINT)
    m.box(.089,3.941,-.019,.87,.062,.4,c,PAINT)
    let last:V=[.793,2.523,.68]
    for(let j=1;j<=20;j++){
      const a=pi*j/20,p:V=[.175+.618*Math.cos(a),2.523+.652*Math.sin(a),.68]
      sheet(last,[last[0],last[1],-.551],[p[0],p[1],-.551],p)
      last=p
    }
    m.box(.756,1.277,.075,.094,2.566,1.227,c,PAINT)
    m.box(.138,2.521,.072,1.649,.064,1.399,c,PAINT)
    m.box(-.269,2.467,.651,1.54,.052,.178,edge,STEEL)
    m.tube([-.822,2.538,.483],[-.822,2.538,.559],.311,.311,c,24,PAINT)
    for(const z of [-.511,.59])for(const x of [-.604,.735])
      m.box(x,.062,z,.226,.112,.246,edge,STEEL)
  })
}
