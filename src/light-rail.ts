import {roles} from './things/surface-weather-layer/shader.ts'
import * as T from 'three'
import type {Graphics} from './graphics.ts'
import {Batch,type V,STEEL,PAINT,LIGHT,TERMINAL,UPHOLSTERY} from './mesh.ts'
import {clamp,lerp} from './geo.ts'
import {insideRoute} from './park-ion.ts'

const pi=Math.PI,half=pi*.5,blue=0x0063bc,ice=0xeef1f3,black=0x15181f,ink=0x0c1014,body=0xe5e7e9
const cabin=0xe4e5e3,silver=0xadb3b6,chrome=0xbfc4c9,rail=0xf8bc0c,carpet=0x616365,metal=0x4f575f
export const deck=.31
// Centre offsets, half lengths and doorway positions for each articulated
// section. The two end cars are mirrored so the cabs face outwards.
// Door centres follow the black strips on both islands in the spring
// and summer aerials. The cab contours and the aisle end at the same
// bulkhead so people can pass through the outer pair of doors.
export const cars=[
  {offset:-11.467,half:3.633,door:-1.044,gap:1.079},
  {offset:-5.161,half:2.359,door:0,gap:1.516},
  {offset:0,half:2.487,door:0,gap:0},
  {offset:5.161,half:2.359,door:0,gap:1.516},
  {offset:11.467,half:3.633,door:1.044,gap:1.079}
]
export const cabWall=1.754
export const passengerEnd=cars[4].offset+cabWall
export const joints=cars.slice(1).map((c,i)=>(cars[i].offset+cars[i].half+c.offset-c.half)*.5)
export const seats=[-10.607,-8.209,-1.741,-.288,.288,1.741,8.209,10.607]
// Longitudinal seat locations in the car's own frame. The same row
// describes both the upholstery and where a rider sits relative to it.
export const seatRows=seats.map(x=>{
  const i=x< -3?0:x>3?4:2
  const facing=Math.abs(x)>3?Math.sign(x)*(Math.abs(x)>10?-1:1):Math.sign(x)*(Math.abs(x)>1?-1:1)
  return {i,u:x-cars[i].offset,facing}
})
export type Leaf={panel:T.Group,side:number,direction:number,travel:number,light:(enabled:boolean)=>void}
export type Section={object:T.Group,leaves:Leaf[]}

export function windows(street?:T.CubeTexture,air?:Graphics['air']){
  const mat=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,color:0x1f2833})
  mat.forceSinglePass=true
  if(street)roles.set(mat,'rail')
  mat.onBeforeCompile=s=>{
    if(!street)return
    s.uniforms.street={value:street}
    s.uniforms.twilight=air?.twilight||{value:0}
    s.uniforms.wetness=air?.wetness||{value:0}
    s.uniforms.toSun=air?.toSun||{value:new T.Vector3(.69,.58,.72).normalize()}
    const vary='varying vec3 glassWorld,glassNormal;\n'
    s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
      glassWorld=(modelMatrix*vec4(transformed,1.)).xyz;
      glassNormal=mat3(modelMatrix)*normal;
      #include <project_vertex>`)
    s.fragmentShader=vary+'uniform samplerCube street;uniform float twilight,wetness;uniform vec3 toSun;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(glassNormal);
      vec3 view=normalize(cameraPosition-glassWorld);
      vec3 dir=reflect(-view,n);
      float f=pow(1.-abs(dot(view,n)),3.);
      vec3 reflection=textureCube(street,dir).rgb;
      float glint=pow(max(dot(dir,toSun),0.),410.)*(1.-twilight)*(1.-wetness*.82);
      outgoingLight=outgoingLight*.286+reflection*vec3(.286,.354,.525)*(.827+f*.814)+glint;
      // A night passenger should still see out through the dark glass.
      if(gl_FrontFacing)outgoingLight+=vec3(.097,.091,.072)*(1.-f)*twilight;
      diffuseColor.a=gl_FrontFacing?.615+.263*f-.195*twilight:.122+.063*f;
      #include <opaque_fragment>`)
  }
  return mat
}
export function build(m:Batch,g:Batch,gfx:Graphics,film:T.Material){
  const group=new T.Group()
  group.add(m.mesh(gfx.walls))
  if(g.positions.length)group.add(g.mesh(film,false))
  return group
}
function decal(m:Batch,gfx:Graphics,title:string,x:number,y:number,z:number,w:number,h:number,yaw=0,bg=body,fg=0x105397){
  gfx.poster.sign(m,title,x,y,z,w,h,yaw,bg,fg,'rail')
}
function handle(m:Batch,x:number,y:number,z:number,k:number){
  m.tube([x,y,z],[x+k*.063,y+.114,z],.016,.016,rail,7)
  m.tube([x+k*.063,y+.114,z],[x+k*.228,y+.116,z],.016,.016,rail,7)
  m.tube([x+k*.228,y+.116,z],[x+k*.284,y,z],.016,.016,rail,7)
}
function pair(m:Batch,x:number,sign:number,dir:number){
  m.frame(x,deck,sign*.834,-dir*half,()=>{
    m.box(0,.193,0,.778,.38,.475,0x9ca1a6)
    m.box(0,.417,0,.832,.121,.464,0xdadad8)
    m.box(0,.814,-.223,.835,.749,.101,cabin)
    for(const k of [-1,1]){
      const u=k*.21
      m.box(u,.489,.037,.397,.061,.401,0x0648a0,48)
      m.box(u,.825,-.162,.398,.613,.079,0x084498,48)
      m.box(u,1.121,-.153,.394,.065,.082,0x083789,48)
      m.tube([u-.18,.511,-.152],[u+.18,.511,-.152],.041,.041,0x073888,7)
    }
    const k=sign*dir>0?-1:1
    handle(m,.201*k,1.136,-.211,k)
  })
}
function shortBay(m:Batch,gfx:Graphics,end:number,side:number){
  m.frame(end*1.465,deck,side*1.168,side>0?pi:0,()=>{
    const hand=end*side
    m.box(0,.181,.026,1.203,.362,.127,metal)
    m.box(0,.519,.032,1.246,.317,.138,cabin)
    m.box(0,.357,.065,1.27,.049,.084,silver,STEEL)
    for(const y of [.777,1.291])m.tube([-.599,y,.096],[.599,y,.096],.016,.016,chrome,8,STEEL)
    for(const k of [-1,1]){
      // Curved upholstered lean pads stand off the stainless guard rail.
      const x=k*.33
      const profile=(x:number,t:number):V=>[x,.78+.157*Math.sin(t),.095+.101*Math.cos(t)]
      for(let j=0;j<8;j++){
        const a=(j-4)*pi/8,b=a+pi/8
        m.quad(profile(x-.157,a),profile(x+.157,a),profile(x+.157,b),profile(x-.157,b),0x0546a1,48,[0,j*.054,.314,(j+1)*.054])
        m.tri([x+.157,.78,.089],profile(x+.157,b),profile(x+.157,a),black)
        m.tri([x-.157,.78,.089],profile(x-.157,a),profile(x-.157,b),black)
      }
      const u=k*.077
      m.tube([u,.388,.094],[u,.438,.152],.015,.015,chrome,7,STEEL)
      m.post(u,.438,.152,.806,.015,chrome,7,.015,STEEL)
      m.tube([u,1.244,.152],[u,1.291,.095],.015,.015,chrome,7,STEEL)
    }
    m.box(0,.987,.146,.136,.33,.067,black)
    m.box(0,.989,.179,.119,.313,.009,silver)
    m.box(0,1.113,.185,.117,.057,.009,0xbb302d)
    m.box(0,1.051,.185,.109,.046,.01,0x178855)
    m.box(0,.822,.174,.134,.116,.033,blue)
    for(const k of [0,1]){
      const y=.822+.124*k
      m.tube([0,y,.187],[0,y,.201],.042,.042,ink,10)
      m.tube([0,y,.201],[0,y,.209],.024,.024,k?rail:0x3185da,10)
    }
    const jamb=hand*.592
    m.box(jamb,1.093,.063,.192,1.761,.104,cabin)
    m.box(jamb,1.379,.119,.133,.249,.023,0x397456)
    m.box(jamb,1.38,.136,.101,.188,.023,0xad2728)
    m.box(jamb,1.35,.151,.047,.085,.019,0xd84c40)
    m.post(jamb,.231,.187,1.592,.019,rail,8)
    for(const y of [.235,1.823])m.tube([jamb,y,.106],[jamb,y,.186],.018,.019,chrome,7,STEEL)
    m.box(-jamb,1.127,.042,.198,1.593,.106,cabin)
    gfx.poster.sign(m,'Priority seating',-jamb,1.461,.101,.194,.052,0,0x0d3e77,cabin)
    m.box(-jamb,1.373,.102,.191,.122,.008,0x0d3e77)
    for(const x of [-jamb-.054,-jamb,-jamb+.054]){
      m.tube([x,1.401,.108],[x,1.401,.112],.011,.011,ice,6)
      m.box(x,1.361,.112,.019,.048,.007,ice)
    }
  })
}
function interior(m:Batch,gfx:Graphics,i:number,l:number,r:number,yaw:number,south:boolean){
  const mid=(l+r)*.5,len=r-l
  m.box(mid,deck-.034,0,len,.069,2.618,carpet,0,0,.84)
  m.horizontal(mid,deck+.003,0,len,2.572,0x676a6c,9)
  m.box(mid,2.741,0,len,.182,2.56,cabin)
  for(const side of [-1,1]){
    const v=side*1.199
    m.box(mid,2.584,v,len,.142,.211,cabin)
    m.box(mid,2.591,side*.851,len,.12,.482,0xd4d5d4)
    for(let j=0;j<3;j++)m.box(mid,2.628,side*(.383+j*.035),len,.051,.018,metal)
    m.box(mid,2.621,side*.566,len-.073,.081,.135,0xffcf98,LIGHT)
    m.box(mid,2.541,side*.794,len-.083,.021,.073,0xffdaad,LIGHT)
    m.rail([l+.024,2.369,side*.542],[r-.024,2.369,side*.542],.016,.016,chrome,8,STEEL)
    for(let j=0;j<3;j++){
      const x=lerp(l+.222,r-.222,j/2)
      m.tube([x,2.369,side*.542],[x,2.635,side*.536],.013,.013,chrome,6,STEEL)
    }
    for(const row of seatRows)if(row.i===i)pair(m,row.u*yaw,side,-row.facing*yaw)
    if(i===2)insideRoute(m,gfx,side,south)
    if(i===1||i===3){
      for(const end of [-1,1]){
        shortBay(m,gfx,end,side)
        for(const x of [.833,2.078])m.horizontal(end*x,deck+.006,side*.874,.077,.831,blue)
        m.horizontal(end*1.456,deck+.006,side*.464,1.32,.077,blue)
      }
    }
    for(const x of i===2?[-1.94,1.95]:i===1||i===3?[-1.914,1.917]:[-3.448,-.452]){
      const k=side*.542
      m.rail([x,deck+.053,k],[x,deck+2.097,k],.022,.022,rail,7)
      m.post(x,deck,k,.164,.031,metal,7,.031,STEEL)
      m.post(x,deck+1.995,k,.063,.032,metal,7,.032,STEEL)
      m.post(x,deck+1.052,k,.166,.036,0x344051,8)
      m.tube([x,deck+1.15,k],[x,deck+1.15,k-side*.047],.027,.027,0xab3123,9)
      m.tube([x,2.339,k],[x+(x<mid?.112:-.112),2.369,k],.028,.021,metal,7,STEEL)
      m.tube([x,2.339,k],[x,2.631,k],.017,.017,chrome,7,STEEL)
    }
  }
  if(i===2||i===0||i===4){
    for(const k of [-1,1])m.frame(k<0?l+.236:r-.236,0,0,k<0?half:-half,()=>{
      m.box(0,2.405,0,.83,.313,.091,0x24262a)
      gfx.poster.sign(m,'ION   301',0,2.395,.057,.776,.201,0,0x151a1f,0xffb035)
    })
  }
}
function doorBlade(m:Batch,g:Batch,w:number,edge:number){
  m.box(0,.463,0,w,.31,.06,0x13161b,PAINT)
  m.box(0,2.421,0,w,.178,.06,ink,PAINT)
  for(const k of [-1,1]){
    m.box(k*(w*.5-.029),1.425,0,.062,2.108,.069,black)
    m.box(k*(w*.5-.022),1.486,-.043,.041,1.775,.027,0x154983)
    m.box(k*(w*.5-.062),1.423,.038,.031,.068,.011,0xf5eee1)
  }
  m.box(0,1.433,0,w,.068,.062,ink)
  m.box(0,.47,-.034,w-.053,.273,.028,0x124c96)
  for(const y of [.628,1.433,2.326])m.box(0,y,-.035,w-.06,.032,.027,0x10427c)
  const x=edge*(w*.5-.125)
  m.tube([x,1.512,.018],[x,1.512,.044],.057,.057,black,14)
  const first=m.kinds.length
  m.tube([x,1.512,.044],[x,1.512,.053],.044,.044,0x633127,12,LIGHT)
  const count=m.kinds.length-first
  m.tube([x,1.512,.053],[x,1.512,.057],.022,.022,0xc38238,10)
  m.box(x-edge*.085,1.434,.036,.126,.044,.006,0x923323)
  m.box(0,.33,0,w+.01,.069,.069,metal,STEEL)
  g.face(0,1.475,.01,w-.08,1.917,0x9dabb9)
  for(let j=0;j<5;j++)m.box((j-2)*w/6,1.433,.033,.021,.032,.006,ice)
  // The illuminated rim travels with the leaf. Change the small vertex
  // range only when the doorway becomes usable or closes again.
  let on=false
  return (panel:T.Group,enabled:boolean)=>{
    if(enabled===on)return
    on=enabled
    const color=(panel.children[0] as T.Mesh).geometry.getAttribute('color') as T.BufferAttribute
    const value=new T.Color(on?0x34fa71:0x633127)
    for(let j=first;j<first+count;j++)color.setXYZ(j,value.r,value.g,value.b)
    color.addUpdateRange(first*3,count*3)
    color.needsUpdate=true
  }
}
function opening(m:Batch,g:Batch,x:number,z:number,w:number,h:number,glassHeight:number){
  if(w<.001)return
  const side=Math.sign(z)
  const hl=glassHeight,hh=hl-h
  m.box(x,(h+hl)/2,z,w,hh,.133,body,PAINT)
  m.box(x,hl-.031,z,w,.067,.147,ink)
  m.box(x,2.476,z,w,.178,.139,black,PAINT)
  m.box(x,2.765,z,w,.362,.136,body,PAINT)
  m.box(x,3.061,z-side*.036,w,.31,.152,blue,PAINT)
  m.box(x,3.195,z-side*.146,w,.112,.243,0x095799,PAINT)
  m.box(x,.754,z-side*.074,w,.521,.028,cabin)
  m.box(x,1.063,z-side*.06,w,.073,.069,cabin)
  const n=Math.ceil(w/1.679)
  for(let j=0;j<=n;j++){
    const pos=x+w*(j/n-.5)
    m.box(pos,1.762,z,.084,1.507,.146,ink,PAINT)
    m.box(pos,1.762,z-.075*side,.118,1.508,.031,cabin)
  }
  m.box(x,2.293,z+.032*side,w,.048,.083,ink)
  g.face(x,1.819,z+.048*side,w,1.552,ice,0,side===1?0:pi)
  for(let j=1;j<3;j++)m.box(x,1.069-j*.389,z+side*.068,w-.05,.008,.004,0x8b9198)
}
function wheels(m:Batch,x:number){
  m.box(x,.236,0,2.416,.272,2.314,0x181a20)
  for(const side of [-1,1])for(const k of [-1,1]){
    const d=x+k*.815
    m.tube([d,.281,.649*side],[d,.281,.841*side],.278,.278,metal,15,STEEL)
  }
}
function cab(m:Batch,g:Batch,gfx:Graphics,i:number,south:boolean){
  const front=(i===4)===south
  const code=south?'504':'502',destination=south?'301  Fairway':'301  Conestoga'
  // Horizontal contours of the rounded nose. The windscreen slopes back
  // continuously from the headlamp cluster to the roof fairing.
  const rearWall=cabWall+.028
  const layers=[
    [.095,3.498,1.213,2.414],[.146,3.634,1.243,2.416],[.286,3.767,1.281,2.404],
    [.492,3.797,1.308,2.383],[.504,3.797,1.308,2.38],[.811,3.781,1.317,2.31],
    [.836,3.778,1.317,2.296],[1.092,3.745,1.317,2.217],[1.142,3.737,1.317,2.196],
    [1.548,3.669,1.317,2.044],[2.343,3.476,1.311,1.722],[2.521,3.416,1.308,1.651],
    [2.742,3.331,1.298,1.547],[2.981,3.206,1.271,1.437],[3.147,3.043,1.233,1.348],
    [3.246,2.847,1.184,1.276],[3.274,2.628,1.096,1.204]
  ].map(([h,x,w,end])=>[h,x-.164,w,rearWall+.622*(end-.933)])
  const part=(j:number,t:number,d=0):V=>{
    const [h,front,w,rear]=layers[j],k=Math.abs(t)
    const x=front-(front-rear)*(.322*k*k+.678*k**5)
    return [x+Math.cos(t*half)*d,h,(Math.sin(t*half)*.608+.392*t)*w+Math.sin(t*half)*d]
  }
  for(let j=0;j<layers.length-1;j++){
    const [h,,,rear]=layers[j],[h1,,,next]=layers[j+1]
    for(let n=-16;n<16;n++){
      const a=n/16,b=(n+1)/16,k=Math.max(Math.abs(a),Math.abs(b))
      const paint=k>.937&&j>=5
      const glass=!paint&&j>=8&&j<=11&&k<.814
      const co=j<5?(j===3?0x827e7b:body):paint?blue:ink
      const batch=glass?g:m
      const begin=batch.kinds.length
      for(const [t,v] of [[b,j],[a,j],[a,j+1],[b,j+1]]){
        const pos=part(v,t)
        const p0=new T.Vector3(...part(v,t-.001)),p1=new T.Vector3(...part(v,t+.001))
        const q=new T.Vector3(...part(Math.min(layers.length-1,v+1),t)).sub(new T.Vector3(...part(Math.max(0,v-1),t)))
        const normal=q.cross(p1.sub(p0)).normalize().toArray() as V
        batch.add(pos,normal,co,PAINT,t,pos[1])
      }
      batch.indices.push(begin,begin+1,begin+2,begin,begin+2,begin+3)
    }
    for(const k of [-1,1]){
      const w=layers[j][2],w1=layers[j+1][2]
      const a:V=[rearWall,h,k*w],b:V=[rear,h,k*w],c:V=[next,h1,k*w1],d:V=[rearWall,h1,k*w1]
      const glass=h>=1.092&&h<2.521
      const mesh=glass?g:m
      const color=h<1.092?body:h>=2.742?blue:h>=2.521?body:ink
      mesh.quad(k>0?a:b,k>0?b:a,k>0?c:d,k>0?d:c,color,PAINT)
      if(glass||h>=2.521)m.tube([rear,h,k*w],[next,h1,k*w1],.05,.051,blue,7,PAINT)
    }
  }
  for(let n=-16;n<16;n++)m.quad(part(16,n/16),part(16,(n+1)/16),[cabWall+.012,3.241,(n+1)*.068],[cabWall+.012,3.241,n*.068],blue,PAINT)
  m.box(cabWall+.123,1.679,0,.124,3.062,2.515,0x353e43)
  m.box(cabWall+.036,1.114,0,.066,1.621,2.344,cabin)
  m.box(cabWall+.035,2.057,0,.036,.693,1.411,ink)
  m.face(cabWall+.011,2.052,0,1.279,.553,0x29313b,47,-half)
  m.box(2.539,.907,0,1.05,.485,2.22,0x3c4850)
  m.box(2.912,1.135,0,.333,.178,1.972,0x27333d)
  m.box(2.204,1.437,0,.243,1.067,.583,black,UPHOLSTERY)
  m.box(2.382,1.131,0,.537,.343,.518,black,UPHOLSTERY)
  m.box(3.099,2.564,0,.119,.296,1.595,ink)
  decal(m,gfx,destination,3.162,2.564,0,1.427,.189,half,ink,0xfeb548)
  for(const k of [-1,1]){
    m.box(cabWall+.077,1.775,k*1.285,.094,1.516,.087,ink)
    m.box(2.033,1.053,k*1.32,.426,.061,.017,ink)
    m.box(1.952,2.518,k*1.325,.364,.119,.013,ink)
    decal(m,gfx,code+(i===4?'A':'B'),1.947,2.506,k*1.335,.341,.115,k>0?0:pi,ink,ice)
    m.tube([2.071,.988,k*1.314],[2.071,.988,k*1.336],.041,.041,0xe58c2d,8,145)
    for(let j=0;j<3;j++){
      const t=k*(.259+j*.113)
      const [x,,z]=part(6,t),y=.966-(j===2?.023:0)
      const q=(d:number):V=>[x-.012+d,y,z+t*d*.622]
      m.tube(q(-.024),q(.02),.096,.088,black,12)
      m.tube(q(.02),q(.029),.073,.071,metal,12,STEEL)
      m.tube(q(.029),q(.033),.059,.057,j===1?front?0x782422:0xff342d:j===0&&front?0xffffde:0x6d7477,12,(j===0)===front&&j<2?145:PAINT)
    }
    m.tube(part(13,k*.463,.002),part(13,k*.463,.019),.061,.061,black,9)
    m.tube(part(13,k*.463,.019),part(13,k*.463,.025),.043,.043,front?0x17377f:0x8d1f1a,9,PAINT)
  }
  for(const offset of [0,.033]){
    m.tube(part(8,-.047-offset,.046),part(9,-.318-offset,.06),.013,.014,black,6)
  }
  for(let j=8;j<11;j++)m.tube(part(j,-.343,.048),part(j+1,-.343,.048),.018,.017,black,7)
  decal(m,gfx,'B O M B A R D I E R',3.625,.846,0,.437,.036,half,ink,ice)
  decal(m,gfx,code+(i===4?'A':'B'),3.622,.96,0,.472,.169,half,ink,ice)
  for(let i=-2;i<=2;i++)m.tube([3.61,.408,i*.169],[3.624,.408,i*.169],.015,.014,0x818689,6)
}
function pantograph(m:Batch){
  m.box(0,3.28,0,1.496,.091,1.139,metal,STEEL)
  for(const k of [-1,1]){
    const z=k*.348
    m.tube([.425,3.341,z],[-.614,4.298,z],.033,.033,metal,7,STEEL)
    m.tube([.255,3.326,z],[-.683,4.188,z],.021,.021,metal,6)
    m.tube([-.614,4.298,z],[.398,5.013,z],.031,.03,metal,7,STEEL)
    m.tube([-.658,4.191,z],[.529,5.035,z],.019,.019,metal,6)
  }
  for(const x of [.309,.569]){
    m.tube([x,5.084,-.642],[x,5.084,.642],.021,.021,ink,7)
    for(const k of [-1,1]){
      m.tube([x,5.084,k*.642],[x,4.987,k*.846],.017,.016,ink,6)
      m.tube([x,5.073,k*.293],[x,4.974,k*.293],.021,.021,metal,6)
    }
  }
}
export function section(gfx:Graphics,film:T.Material,i:number,south:boolean):Section{
  const {half:r,door,gap}=cars[i]
  const m=new Batch(),g=new Batch(),leaves:Leaf[]=[]
  const end=i===0||i===4,mirror=i===0?-1:1
  const a=-r,b=end?cabWall+.039:r,mid=(a+b)/2
  m.frame(0,0,0,i===0?pi:0,()=>g.frame(0,0,0,i===0?pi:0,()=>{
    interior(m,gfx,i,a,b,mirror,south)
    m.box(mid,.213,0,b-a,.129,2.413,ink)
    m.box(mid,2.959,0,b-a,.385,2.286,0x9fa2a3)
    m.box(mid,3.144,0,b-a,.077,2.32,0x727a7e)
    m.box(mid,3.234,0,(b-a)*.671,.15,1.782,silver,STEEL)
    for(const side of [-1,1]){
      const v=side*1.246,x=Math.abs(door)
      const panel=(l:number,r:number)=>opening(m,g,(l+r)*.5,v,r-l,.137,1.047)
      if(!gap)panel(a,b)
      else{
        panel(a,x-gap*.5);panel(x+gap*.5,b)
        m.box(x,2.522,v,gap+.087,.116,.165,ink)
        m.box(x,2.767,v,gap+.091,.35,.135,body,PAINT)
        m.box(x,3.062,v-.037*side,gap+.067,.31,.151,blue,PAINT)
        m.box(x,3.195,v-.14*side,gap+.077,.111,.249,blue,PAINT)
        m.box(x,.238,v,gap,.136,.175,ink)
        m.box(x,deck+.002,v,gap,.023,.165,rail)
        for(const k of [-1,1]){
          m.box(x+k*(gap*.5+.028),1.382,v,.049,2.09,.144,ink)
          m.box(x+k*(gap*.5+.018),1.382,v-.061*side,.058,2.094,.071,cabin)
        }
      }
      if(end){
        const yaw=side>0?0:pi
        decal(m,gfx,'ION',-.192,.839,1.319*side,.741,.371,yaw)
        decal(m,gfx,'Region of Waterloo',.91,2.729,1.337*side,1.41,.244,yaw,body,black)
        m.box(-1.537,.587,1.315*side,3.497,.014,.009,0x9a9a9a)
        for(const u of [-3.28,.208]){
          m.box(u,.371,1.315*side,.014,.428,.009,0x9a9a9a)
          m.box(u+(u<0?.079:-.079),.32,1.32*side,.036,.051,.014,silver,STEEL)
        }
      }else if(i===2)decal(m,gfx,'GRT',0,2.742,1.319*side,1.369,.343,side>0?0:pi)
    }
    if(end){cab(m,g,gfx,i,south);wheels(m,-2.051)}
    if(i===2){pantograph(m);wheels(m,0)}
  }))
  const object=build(m,g,gfx,film)
  if(gap)for(const side of [-1,1]){
    for(const k of (end?[i===0?1:-1]:[-1,1])){
      const f=new Batch(),t=new Batch(),w=end?gap:gap*.5
      let ring:ReturnType<typeof doorBlade>
      f.frame(0,0,0,side<0?pi:0,()=>t.frame(0,0,0,side<0?pi:0,()=>{ring=doorBlade(f,t,w,-k*side)}))
      const panel=build(f,t,gfx,film)
      panel.position.set(door+(end?0:k*w*.5),0,side*1.287)
      panel.userData.closed=panel.position.x
      leaves.push({panel,side,direction:k,travel:w-.037,light:enabled=>ring(panel,enabled)})
      object.add(panel)
    }
  }
  return {object,leaves}
}
export function bellows(gfx:Graphics){
  const m=new Batch()
  m.box(0,deck-.044,0,.514,.091,2.44,metal,STEEL)
  m.box(0,2.812,0,.574,.61,2.342,black)
  for(const k of [-1,1]){
    m.box(0,1.53,k*1.037,.542,2.824,.489,0x1b1c1e)
    m.box(0,1.676,k*1.319,.584,3.101,.042,0x17181b)
    for(let n=-4;n<=4;n++){
      m.box(n*.067,1.676,k*1.346,.033,3.106,.072,0x35363b)
    }
    for(let n=-3;n<=3;n++){
      m.box(n*.062,1.493,k*.794,.024,2.203,.033,n%2===0?silver:metal,STEEL)
      m.box(n*.062,2.497,0,.025,.034,1.765,metal,STEEL)
    }
    m.tube([0,deck+.082,k*.766],[0,deck+.683,k*.766],.02,.02,silver,6,STEEL)
  }
  return m.mesh(gfx.walls)
}
