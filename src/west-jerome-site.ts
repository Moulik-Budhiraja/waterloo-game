import {local,type Ring} from './geo.ts'
import {GLASS,LIGHT,ROOF,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import {drawSteps,stepRails} from './site-stairs.ts'
import type {CampusProps} from './site.ts'
import {fixture,bench,picnicTable} from './park-kit.ts'
import {flags} from './west-flags.ts'
import {footLamp,planting,bikeStand} from './west-gardens.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {sjWorld,sjOrigin,sjSteps,sjYaw} from './west-jerome-plan.ts'

const ash=0xaea392,canopy=0xcecdc6,oak=0x946445,forest=0x225441,metal=0x515356
function campus(site:CampusProps,x:number,z:number,build:(m:Batch)=>void){
  site.add(...sjWorld(x,z),m=>m.frame(sjOrigin[0],0,sjOrigin[1],sjYaw,()=>build(m)))
}
function pillar(site:CampusProps,x:number,z:number,top:number,r=.118,c=canopy){
  const p=sjWorld(x,z),ground=site.plan.terrain.at(...p)
  fixture(site,p,sjYaw,m=>{
    m.post(0,-.169,0,top-ground+.169,r,c,9,r,STEEL)
    m.post(0,-.116,0,.257,r*1.417,ash,9,r*1.417,STONE)
  },ground)
  site.physics.outdoor.circle(...p,r,ground-.125,top-ground+.116)
}
function lights(site:CampusProps,x:number,z:number,h=4.274){
  footLamp(site,sjWorld(x,z),sjYaw,h)
  const [u,v]=sjWorld(x,z)
  site.gfx.air?.add(u,site.plan.terrain.at(u,v)+h-.05,v,9.391,.948,true)
}
function flagpole(site:CampusProps){
  const p=sjWorld(8.913,-80.508)
  const y=fixture(site,p,sjYaw,m=>{
    m.post(0,-.324,0,.869,.331,0x9a9d99,10,.289,STONE)
    m.post(0,.532,0,8.037,.087,0xbbbbb8,7,.043,STEEL)
    m.post(0,8.569,0,.102,.089,iron,7,.062,STEEL)
    m.box(0,7.526,0,2.171,.079,.069,trim,STEEL)
    for(const k of [-1,1]){
      m.tube([.059*k,8.291,0],[1.051*k,7.548,0],.009,.009,trim,4)
      m.tube([1.051*k,7.478,0],[.059*k,5.737,0],.009,.009,trim,4)
      m.post(1.051*k,6.695,0,.807,.017,trim,5)
      m.post(k*.094,.528,-.058,7.841,.009,trim,4)
    }
  })
  site.physics.outdoor.circle(...p,.271,y-.332,10.027)
  flags(site,p,y,sjYaw,[
    {design:1,x:.068,y:8.451,z:.032,w:1.917,a:-.483},
    {design:4,x:-1.051,y:7.487,z:0,w:1.617,a:-.877},
    {design:6,x:1.051,y:7.487,z:0,w:1.672,a:-.533}
  ],[{x:0,z:0,base:.532,h:8.037,r:.087,top:.043}])
  const mark=sjWorld(18.928,-93.732),bg=0xe0dece
  const h=fixture(site,mark,sjYaw-.437,m=>{
    m.box(0,.589,0,2.767,1.58,.537,0x57514a,STONE)
    for(const s of [0,pi])m.frame(0,1.004,0,s,()=>{
      m.box(0,0,.279,2.553,.637,.016,bg,LIGHT)
      site.gfx.poster.sign(m,'ST. JEROME’S',.261,.114,.293,1.713,.189,0,bg,forest)
      site.gfx.poster.sign(m,'U N I V E R S I T Y',.267,-.126,.293,1.671,.118,0,bg,forest)
      m.tri([-1.211,.177,.293],[-.982,-.217,.293],[-.753,.177,.293],forest)
      m.tri([-1.125,.148,.294],[-.985,.022,.294],[-.836,.148,.294],0xe9bc46)
    })
  })
  site.physics.outdoor.box(...mark,2.782,.574,sjYaw-.437,h-.231,1.623)
  for(const x of [11.829,21.837])pillar(site,x,-73.48,2.619,.072,iron)
}
function overhead(site:CampusProps){
  // The ridge beside SJ2 is above the public foot route. Slender
  // columns support a continuous lower canopy toward the library.
  campus(site,16.88,-31.51,m=>{
    m.box(16.944,5.343,-33.4,9.768,.451,16.209,canopy,STEEL)
    m.box(16.944,8.362,-33.4,9.785,.217,16.213,metal,ROOF)
    const a=12.059,b=21.832,x=16.946
    m.quad([a,8.463,-25.297],[x,8.981,-25.297],[x,8.981,-41.563],[a,8.463,-41.563],metal,ROOF)
    m.quad([x,8.981,-25.297],[b,8.463,-25.297],[b,8.463,-41.563],[x,8.981,-41.563],metal,ROOF)
    m.tri([a,8.433,-25.297],[b,8.433,-25.297],[x,8.981,-25.297],0x797d7d,STEEL)
    for(let i=0;i<3;i++){
      const w=i===0?9.752:16.228
      m.frame(i===0?x:i===1?b:a,0,i===0?-25.311:-33.428,[0,half,-half][i],()=>{
        m.box(0,6.936,0,w,2.772,.153,0x607987,GLASS)
        for(let j=0;j<=Math.round(w/1.662);j++)m.box(-w/2+j*w/Math.round(w/1.662),6.935,.061,.061,2.838,.108,metal)
        m.box(0,7.91,.079,w,.051,.094,metal)
        m.box(0,5.973,.065,w,.797,.135,0x7e8281,STEEL)
      })
    }
    for(const [u,v,w,d,h] of [[10.987,-27.499,2.41,3.761,7.698],[25.941,-26.944,8.34,2.391,7.633],
      [33.519,-28.784,7.082,5.59,7.791]]){
      m.box(u,5.067,v,w,.352,d,canopy,STEEL)
      m.box(u,(h+5.237)*.5,v,w,h-5.237,d,0x6c7677,GLASS)
      for(let j=0;j<5;j++)m.box(u+w*(j/4-.5),6.386,v+d*.5,.054,h-5.284,.145,trim,STEEL)
      m.box(u,h,v,w+.147,.166,d+.148,metal,STEEL)
    }
    for(const x of [12.253,21.604])for(let j=0;j<4;j++){
      m.box(x,4.717,-26.643-4.109*j,.251,.845,.25,canopy,STEEL)
    }
  })
  function shelter(x:number,z:number,w:number,d:number,h:number){
    campus(site,x,z,m=>{
      m.box(x,h-.187,z,w,.337,d,canopy,STEEL)
      m.box(x,h-.025,z,w+.093,.056,d+.08,0x858884,ROOF)
      const along=w>d,count=Math.ceil(Math.max(w,d)/4.716)
      for(let j=0;j<count;j++){
        const t=(j+.5)/count-.5
        m.box(x+(along?w*t:0),h-.37,z+(along?0:d*t),along?1.247:.182,.044,along?.182:1.248,0xfff1de,LIGHT)
      }
    })
    site.physics.outdoor.box(...sjWorld(x,z),w,d,sjYaw,h-.389,.38)
  }
  shelter(17.137,-30.099,10.336,18.98,4.616)
  shelter(8.868,-36.855,6.329,5.502,4.681)
  shelter(11.876,-24.46,4.291,7.663,5.339)
  shelter(21.058,-24.46,14.098,7.663,4.639)
  shelter(26.218,-2.717,3.739,35.629,4.667)
  shelter(9.958,13.07,6.644,3.972,5.386)
  shelter(18.932,13.07,11.436,3.972,4.801)
  shelter(26.954,23.432,3.97,16.296,4.583)
  shelter(27.348,38.387,4.156,13.815,3.977)
  shelter(30.429,38.395,2.198,6.104,4.248)
  for(const z of [-37.6,-32.215,-22.326])for(const x of [12.26,21.598])pillar(site,x,z,x<13&&z> -25?5.135:4.443,.133)
  for(let j=0;j<6;j++)pillar(site,24.716,-17.927+j*5.439,4.476,.083)
  for(const x of [8.422,13.725,19.029,24.334])pillar(site,x,14.639,x<13?5.176:4.595,.097)
  for(const z of [21.181,26.325,31.44,36.441,41.437])pillar(site,28.782,z,z<31.872?4.346:3.746,.103)
}

function courtyard(site:CampusProps){
  const p=sjWorld(10.782,-11.274)
  const y=fixture(site,p,sjYaw,m=>{
    m.post(0,-.143,0,.534,.778,0x91816d,17,.811,STONE)
    m.post(0,.381,0,.077,.866,0xcabfae,18,.866,STONE)
    m.post(0,.456,0,.018,.549,0x594f44,17,.519)
    for(let i=0;i<16;i++){
      if(i%4===0)continue
      m.frame(0,0,0,pi*i/8,()=>{
        m.box(0,.124,2.179,.753,.514,.394,ash,STONE)
        m.box(0,.417,2.179,.823,.063,.461,0xc8bbaa,STONE)
      })
    }
  })
  site.physics.outdoor.circle(...p,.812,y-.151,.676)
  for(let i=0;i<16;i++)if(i%4){
    const t=sjYaw+pi*i/8
    const [x,z]=local(...p,t,0,2.18)
    site.physics.outdoor.box(x,z,.769,.422,t,y-.213,.763,false)
    site.seat(x,y,z,t+pi)
  }
  for(const [x,z,a] of [[2.144,-18.003,0],[-9.055,-9.197,half]]){
    for(let j=0;j<3;j++){
      for(const k of [-1,1]){
        const p=local(x,z,a,(j-1)*2.493,k*1.568)
        const h=site.plan.terrain.at(...sjWorld(...p))
        fixture(site,sjWorld(...p),sjYaw+a,m=>m.box(0,(4.955-h)/2-.085,0,.165,5.125-h,.16,oak,WOOD))
        site.physics.outdoor.circle(...sjWorld(...p),.105,h-.077,3.976)
      }
    }
    fixture(site,sjWorld(x,z),sjYaw+a,m=>{
      for(const k of [-1,1])m.box(0,4.961,1.568*k,6.237,.236,.139,oak,WOOD)
      for(let i=-8;i<=8;i++)m.box(.371*i,5.149,0,.099,.189,3.93,oak,WOOD)
    },0)
  }
  const table=sjWorld(11.875,6.538)
  const base=fixture(site,table,sjYaw,m=>{
    m.post(0,-.114,0,.857,.088,metal,8,.076,STEEL)
    m.post(0,.704,0,.064,.71,0x999e88,12,.711,STEEL)
    m.post(0,.768,0,.103,.239,cream,10,.197)
  })
  site.physics.outdoor.circle(...table,.709,base-.147,1)
  for(let j=0;j<6;j++){
    const yaw=sjYaw+pi*j/3
    const seat=local(...table,yaw,0,1.106)
    const h=fixture(site,seat,yaw,m=>{
      m.post(0,0,0,.444,.082,iron,7,.069,STEEL)
      m.post(0,.41,0,.059,.269,iron,10,.271,STEEL)
      for(const k of [-1,1])m.post(.18*k,.416,.227,.429,.026,iron)
      m.box(0,.808,.235,.393,.164,.039,iron,STEEL)
    })
    site.physics.outdoor.circle(...seat,.242,h-.086,.941)
    site.seat(seat[0],h,seat[1],yaw+pi)
  }
  picnicTable(site,sjWorld(21.464,7.311),sjYaw,true)
  for(const [x,z,a] of [[12.27,3.354,0],[15.815,9.258,pi],[2.243,-16.572,0],[-7.748,-10.132,half],
    [37.211,21.591,-half],[46.774,33.016,-2.273],[54.357,42.125,-1.131],
    [-37.715,29.184,-.61],[-18.034,21.221,pi],[41.972,-66.218,half],[43.66,-62.557,half]])
    bench(site,sjWorld(x,z),sjYaw+a)
  for(const [x,z,a] of [[-35.615,32.316,.37],[28.982,-34.23,half],[-9.827,-34.321,0]]){
    for(let j=-2;j<=2;j++){
      const p=sjWorld(...local(x,z,a,j*.878,0))
      const h=fixture(site,p,sjYaw+a+half,bikeStand)
      site.physics.outdoor.box(...p,.694,.096,sjYaw+a+half,h-.075,.9)
    }
  }
}

export function sjSite(site:CampusProps){
  for(const flight of sjSteps){
    site.add(...flight.origin,m=>drawSteps(m,flight))
    stepRails(flight,site.physics.outdoor)
  }
  flagpole(site)
  overhead(site)
  courtyard(site)
  for(const [x,z] of [[34.359,25.229],[47.271,44.561],[50.629,21.477],[-46.327,-11.153],
      [-38.666,20.231],[-10.391,23.381],[9.317,-5.871],[22.946,-75.876]])lights(site,x,z)
  const beds:Ring[]=[
    [[-51.324,-19.352],[-45.157,-19.352],[-43.467,-16.922],[-43.21,-6.037],[-42.035,-7.789],[-42.116,-19.464]],
    [[-8.989,-19.729],[-.588,-19.699],[-.649,-18.823],[-8.561,-18.774]],
    [[6.103,-19.571],[11.786,-19.649],[11.637,-18.51],[6.383,-18.523]],
    [[29.477,21.648],[30.439,21.647],[30.462,26.583],[29.472,26.361]],
    [[37.094,22.543],[39.223,22.455],[40.025,27.324],[39.087,27.528]],
    [[33.377,47.675],[36.738,46.132],[38.432,51.32],[34.178,51.528]],
    [[-61.745,1.8],[-46.994,1.645],[-46.991,2.836],[-61.751,2.875]],
    [[-38.876,17.179],[-20.095,17.129],[-19.611,18.263],[-37.947,18.434]],
    [[53.961,50.394],[59.834,48.701],[60.377,51.89],[58.46,52.291]]
  ]
  for(const p of beds)planting(site,p.map(q=>sjWorld(...q)),3.274)
}
