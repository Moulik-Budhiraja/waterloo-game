import type {CampusProps} from './site.ts'
import {east,eastYaw} from './plaza.ts'
import {local} from './geo.ts'
import {PAINT,STEEL,type Batch,type V} from './mesh.ts'
import type {Signs} from './graphics.ts'

// White and red catering van in the first space outside the kitchen.
// Back of the load doors faces out toward the centre of the plaza.
export const catering={u:21.194,v:20.269,yaw:eastYaw-Math.PI/2-.023,half:.942,length:4.624}
const white=0xe9e8e4,red=0xbc2331,ink=0x211e21,rubber=0x19191d,trim=0x3d3e42,glass=0x2c3a44
const chrome=0xadaeaf,steel=0x777b82
function body(m:Batch,signs:Signs){
  // Bumper, upper hood, windshield and crown of the cargo compartment.
  // An inset upper belt lets the rear panels taper into the white roof.
  const roof=[
    [-2.237,.743,.795],[-2.063,.923,.862],[-1.441,1.037,.887],
    [-.799,1.718,.782],[-.483,1.802,.781],[1.917,1.816,.779],
    [2.161,1.767,.774],[2.244,1.661,.779]
  ]
  for(let j=1;j<roof.length;j++){
    const [z,y,x]=roof[j-1],[v,h,u]=roof[j]
    m.quad([-x,y,z],[-u,h,v],[u,h,v],[x,y,z],j===3?glass:white,PAINT)
    for(const s of [-1,1]){
      const a:V=[x*s,y,z],b:V=[u*s,h,v],c:V=[.892*s,.407,v],d:V=[.892*s,.407,z]
      const color=j>4?red:white
      if(s>0)m.quad(a,b,c,d,color,PAINT)
      else m.quad(b,a,d,c,color,PAINT)
      if(j===3){
        m.tube(a,b,.041,.041,white,6)
        m.tube([.476*s,1.057,-1.441],[.096*s,1.122,-1.39],.013,.014,ink,6)
      }
    }
  }
  m.box(0,.558,.004,1.783,.504,4.482,white,PAINT)
  m.box(0,.304,-.011,1.618,.185,4.356,ink)
  m.box(0,.407,-2.253,1.745,.251,.116,trim)
  m.box(0,.722,-2.25,.978,.237,.061,ink)
  for(let k=0;k<4;k++)m.box(0,.638+k*.053,-2.285,.95,.016,.018,steel,STEEL)
  m.box(0,.438,2.252,1.791,.276,.118,rubber)
  m.box(0,1.098,2.182,1.582,1.301,.121,red,PAINT)
  m.box(0,1.742,2.096,1.508,.055,.194,white,PAINT)
  m.box(0,1.771,2.198,.437,.049,.037,0xcf1524)
  m.box(0,.703,2.262,.434,.193,.039,ink)
  m.box(0,.709,2.282,.384,.153,.018,0xe5e3ca)
  m.box(0,.855,2.25,.469,.036,.048,steel,STEEL)
  m.box(0,.856,2.279,.139,.047,.023,0x304371)
  m.box(.23,1.126,2.265,.203,.054,.042,trim)
  m.box(.23,1.126,2.289,.141,.023,.026,rubber)
  signs.sign(m,'Aunty van',0,1.171,2.257,1.498,1.148,0,white,red,'art')
  m.box(.116,1.135,2.264,.012,1.141,.011,0x64393d)
  for(const s of [-1,1]){
    m.box(s*.791,.85,2.17,.152,.573,.183,0x922730,PAINT)
    m.box(s*.793,1.02,2.259,.12,.127,.012,0xe8decd,STEEL)
    m.box(s*.793,.767,2.265,.113,.199,.014,0xe63937)
    m.box(s*.79,.403,2.314,.132,.049,.017,0xe8262c)
    m.box(s*.677,.813,-2.212,.326,.175,.126,0xe8e8dc,STEEL)
    m.box(s*.814,.782,-2.208,.067,.097,.148,0xec961e)
    m.box(s*.953,1.096,-1.157,.137,.112,.161,trim,STEEL)
    m.box(s*1.017,1.159,-1.072,.17,.198,.11,ink)
    m.box(s*1.017,1.168,-1.012,.152,.181,.022,chrome,STEEL)
    // Angled front side window, black B-pillar and a recessed sliding door.
    const a:V=[s*.892,1.032,-1.318],b:V=[s*.812,1.618,-.784]
    const c:V=[s*.81,1.644,-.174],d:V=[s*.891,1.024,-.177]
    if(s===1)m.quad(a,b,c,d,glass,PAINT)
    else m.quad(d,c,b,a,glass,PAINT)
    m.tube(c,d,.061,.061,rubber,6)
    m.box(s*.891,.708,.054,.041,.073,4.181,trim)
    m.box(s*.91,.925,-.341,.057,.063,.217,ink)
    m.box(s*.903,.926,.081,.041,.063,.207,ink)
    m.box(s*.87,1.073,1.146,.046,.037,1.533,white)
    signs.sign(m,'Aunty side',s*.895,1.237,1.031,1.898,.951,s*Math.PI/2,white,red,'art')
    for(const v of [-1.376,1.437]){
      const cx=s*.813
      m.tube([cx-s*.118,.338,v],[cx+s*.128,.338,v],.338,.338,rubber,20)
      m.tube([cx+s*.123,.338,v],[cx+s*.14,.338,v],.229,.225,steel,16,STEEL)
      m.tube([cx+s*.135,.338,v],[cx+s*.146,.338,v],.191,.186,0x32313a,16)
      m.tube([cx+s*.144,.338,v],[cx+s*.153,.338,v],.067,.071,chrome,12,STEEL)
      for(let j=0;j<6;j++){
        const t=j*Math.PI/3
        m.tube([cx+s*.147,.338,v],[cx+s*.148,.338+.191*Math.sin(t),v+.191*Math.cos(t)],.018,.031,chrome,5,STEEL)
      }
    }
  }
}
export function cateringVan(site:CampusProps){
  const {u,v,yaw,half,length}=catering,[x,z]=east(u,v)
  const height=(s:number,t:number)=>site.plan.terrain.at(...local(x,z,yaw,s,t))
  const across=(height(.813,0)-height(-.813,0))/1.626
  const along=(height(0,1.437)-height(0,-1.376))/2.813
  const y=(height(0,1.437)+height(0,-1.376))*.5
  site.physics.outdoor.box(x,z,half*2,length,yaw,y-.151,2.071,true)
  const end=length/2-half
  site.physics.outdoor.line(local(x,z,yaw,0,-end),local(x,z,yaw,0,end),half,y-.151,y+1.89)
  site.add(x,z,m=>{
    const offset=m.positions.length
    m.frame(x,y,z,yaw,()=>body(m,site.gfx.poster))
    // The parking surface falls towards the aisle. Fit its grade through
    // the two axles and keep all four tyres against the paving.
    const dx=across*Math.cos(yaw)+along*Math.sin(yaw)
    const dz=along*Math.cos(yaw)-across*Math.sin(yaw)
    for(let i=offset;i<m.positions.length;i+=3){
      m.positions[i+1]+=dx*(m.positions[i]-x)+dz*(m.positions[i+2]-z)
      const nx=m.normals[i]-dx*m.normals[i+1],ny=m.normals[i+1],nz=m.normals[i+2]-dz*m.normals[i+1]
      const h=Math.hypot(nx,ny,nz)
      m.normals[i]=nx/h;m.normals[i+1]=ny/h;m.normals[i+2]=nz/h
    }
  })
}
