import {CanvasTexture,SRGBColorSpace} from 'three'
import {type Pt,type Ring} from './geo.ts'
import {porterLocal,porterOrigin,porterYaw} from './porter-plan.ts'
import {flights,landings,north,stepLine} from './arts-steps.ts'
import {northCourt,pride} from './arts-quad.ts'
import {course} from './two-row-path.ts'

// One local colour layer. The terrain still supplies the joint texture,
// footfall material, street lights, shadows and seasonal accumulation.
const left=-32,top=16,width=104,height=72,density=18
const cos=Math.cos(porterYaw),sin=Math.sin(porterYaw)
// The tables, benches and painted path stand on smooth broomed concrete, not
// on pavers. Extents are u across and v along the path, [u0,v0,u1,v1].
export const slabs:[number,number,number,number][]=[
  [-2.7,0,3.8,.6],[-2.7,.6,4.45,15.9],[-3.75,3.22,-2.7,20],[-2.7,15.9,2.35,20],[-1.2,20,2.35,22.74],
  [4.9,5.2,6.2,12.9],[4.9,14.8,6.2,17.6]
]
const pu=Math.cos(pride.a),pv=Math.sin(pride.a),num=(v:number)=>v.toFixed(5)
const malls=[[-29.44,37.25,-Math.PI*.5,3.12,23.837],[35.801,24.592,.282,6.19,52.07]]
export const commonsSample=`
  vec2 dp=mat2(${cos},${sin},${-sin},${cos})*(p-vec2(${porterOrigin.join(',')}));
  vec2 atQuad=(dp-vec2(${left}.,${top}.))/vec2(${width}.,${height}.);
  vec2 uvQuad=vec2(atQuad.x,1.-atQuad.y);
  vec2 ddx=dFdx(uvQuad),ddy=dFdy(uvQuad);
  vec2 quadX=dFdx(dp),quadY=dFdy(dp);
  if(all(lessThan(abs(uvQuad-.5),vec2(.5)))) {
    vec4 paint=textureGrad(commonsTex,uvQuad,ddx,ddy);
    vec3 relief=texture2D(paverTex,dp*vec2(.363,.213)).rgb;
    vec3 paved=paint.rgb*clamp(.608+1.218*relief.g,.57,1.34);
    vec2 court=mat2(${num(pu)},${num(pv)},${num(-pv)},${num(pu)})*(dp-vec2(${pride.p.map(num).join(',')}));
    if(court.x>-3.8&&court.x<6.3&&court.y>-12.7&&court.y<22.9) {
      float poured=0.;
${slabs.map(([a,b,c,d])=>`      poured=max(poured,step(${num(a)},court.x)*step(court.x,${num(c)})*step(${num(b)},court.y)*step(court.y,${num(d)}));`).join('\n')}
      // North court: inside all four edges of its outline.
      vec4 inside=vec4(${northCourt.map(([x,y],i)=>{
        const [u,v]=northCourt[(i+1)%4],l=Math.hypot(u-x,v-y)
        return `dot(court-vec2(${num(x)},${num(y)}),vec2(${num((y-v)/l)},${num((u-x)/l)}))`
      }).join(',')});
      poured=max(poured,step(0.,min(min(inside.x,inside.y),min(inside.z,inside.w))));
      // Broom marks run across the path. Panel joints are 3.05 m apart.
      float broom=texture2D(stoneTex,court*vec2(.21,6.3)).r*.6+texture2D(stoneTex,court*vec2(.13,2.9)+.37).r*.4;
      float brushed=mix(1.,.9+.2*broom,1.-smoothstep(5.,17.,distance(cameraPosition,vPoint)));
      paved=mix(paved,paint.rgb*(.36+.72*concreteSlabs(court+vec2(1.525,0.),3.05))*brushed,poured);
    }
    pavers=mix(pavers,paved,paint.a);
    walk=mix(walk,paved,paint.a);
${malls.map(([x,z,a,w,d])=>{
  const rows=Math.round(w/course),u=Math.cos(a),v=Math.sin(a)
  return `    {
      mat2 frame=mat2(${num(u)},${num(-v)},${num(v)},${num(u)});
      vec2 pos=frame*(dp-vec2(${num(x)},${num(z)}));
      if(abs(pos.x)<${num(w/2)}&&pos.y>=0.&&pos.y<${num(d)}){
        vec2 span=abs(frame*quadX)+abs(frame*quadY);
        vec3 unitColor=mallCourse(p,pos.y,(pos.x+${num(w/2)})*${num(rows/w)},${num(rows)},span.x,span.y);
        pavers=unitColor;walk=unitColor;
      }
    }`
}).join('\n')}
  }
`

export function drawCommons(c:CanvasRenderingContext2D){
  c.setTransform(density,0,0,density,-left*density,-top*density)
  function line(p:Ring,w:number,colour:string){
    c.beginPath()
    for(const [x,y] of p)c.lineTo(x,y)
    c.lineJoin='round';c.lineWidth=w;c.strokeStyle=colour;c.stroke()
  }
  function area(p:Ring,colour:string){
    c.beginPath()
    for(const [x,y] of p)c.lineTo(x,y)
    c.closePath();c.fillStyle=colour;c.fill()
  }
  function ring(x:number,z:number,r:number,w:number,colour:string){
    c.beginPath();c.arc(x,z,r,0,Math.PI*2)
    c.lineWidth=w;c.strokeStyle=colour;c.stroke()
  }
  const apron='#9d9891'
  area([[-29,34.15],[52,33.416],[58.07,62.916],[52.722,63.211],[50.62,60.667],
    [40.96,60.301],[30,54.873],[24.71,74.461],[4.75,78.08],[-21.167,76.345],[-30.641,60.375]],apron)
  area([[28.405,34.184],[52.11,33.267],[55.47,59.4],[43.77,58.65],[30.011,52.463]],'#85868a')
  area([[33.132,36.474],[49.285,37.24],[42.299,55.968],[29.948,50.439]],'#8f929a')
  line([[27.631,50.945],[23.117,66.185]],.529,'#d3ceb7')
  // Three stone bands run from the library to the steps by Arts Lecture Hall.
  // South of their bend they follow the spring 2026 aerial.
  const path:Ring=[[-18.071,37.01],[-9.043,45.107],[-8.681,47.066]]
  const turn:Ring=[[-8.7,94.5],[-5.3,93.1],[-1.5,91.6]]
  const start=stepLine(north)
  for(const [j,o] of flights.entries())line([...path.map(([x,z]):Pt=>[x+4.132*(j-1),z]),porterLocal(...turn[j]),porterLocal(start+o,north)],1.5,'#beb9ae')
  // Darker paving on the landings between the flights
  area(landings.map(p=>porterLocal(...p)),'#85817a')
  // The central square and the fan-shaped inlays follow the spring
  // aerial. The heads are staggered across a rectangular pitch.
  const ivory='#dbd0b3'
  line([[10.069,44.12],[5.466,61.733]],.4,'#c4c1ac')
  line([[14.281,45.214],[8.952,62.52]],.424,'#c4c1ac')
  c.fillStyle='#c5ccac';c.fillRect(-7.265,48.615,10.873,10.815)
  for(let j=0;j<6;j++)for(let i=0;i<6;i++)ring(-6.495+i*1.74+(j%2)*.848,49.43+j*1.807,.27,.167,ivory)
  const traces:Ring[]=[
    [[-3.36,34.001],[-4.51,34.941],[-6.14,34.94]],
    [[-2.744,35.719],[-3.923,36.766],[-5.98,36.766]],
    [[.357,35.167],[.424,37.096],[-.733,38.164],[-.749,39.757],[-2.514,41.673],[-2.514,43.929]],
    [[-.617,35.645],[-.617,37.105],[-1.646,38.131],[-1.672,39.876],[-3.393,41.61],[-3.394,43.96]],
    [[-1.521,35.624],[-1.521,36.83],[-2.537,37.915],[-2.601,39.231],[-4.41,41.205],[-4.585,43.723]],
    [[1.293,35.467],[1.293,37.908],[.382,38.753],[.262,41.12],[-1.428,42.652],[-1.456,48.713]],
    [[-9.704,37.23],[-7.216,39.345],[-7.216,40.28]],
    [[-5.979,38.149],[-5.303,39.42],[-5.303,42.202]],
    [[-.057,48.452],[.571,45.07],[4.157,42.181]],[[.586,59.174],[.45,60.785],[-.611,61.579],[-.611,63.453]],
    [[-.292,59.183],[-.393,60.541],[-1.417,61.305],[-1.435,64.096]],
    [[-3.78,59.29],[-3.78,63.146]],[[-2.998,59.29],[-2.998,63.996]],
    [[-3.456,66.839],[-4.629,67.69],[-4.612,70.891],[-3.23,72.275],[-3.231,73.64]],
    [[-4.503,65.145],[-5.612,66.484],[-5.667,70.072]],
    [[-10.083,67.069],[-12.341,69.212],[-12.341,72.571],[-13.644,73.755],[-13.644,77.443]],
    [[-9.031,68.584],[-9.061,70.635],[-11.474,72.654],[-11.474,78.159]],
    [[-8.246,70.408],[-8.246,71.808],[-10.618,73.779],[-10.618,77.906]],
    [[-7.285,72.512],[-7.285,73.503],[-9.661,75.732],[-9.661,77.957]]
  ]
  for(const p of traces){
    line(p,.138,ivory)
    ring(...p[p.length-1],.248,.175,ivory)
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=i*.927-3.182+(j%2)*.509,z=32.891+j*.834
    ring(x,z,.242,.183,ivory)
  }
  for(let i=0;i<3;i++)line([[-17.734,57.038+i*1.485],[-22.958,57.12+i*1.485]],.151,ivory)
  c.save()
  c.translate(...pride.p);c.rotate(-pride.a)
  // Pale concrete under the tables, stepped around the planting as in the
  // spring 2026 aerial.
  const slab='#c6bdac'
  area([[-2.7,0],[3.8,0],[3.8,.6],[4.45,.6],[4.45,15.9],[2.35,16.1],[2.35,22.7],[-1.2,22.7],[-1.2,20],[-3.75,20],[-3.75,3.25],[-2.7,3.2]],slab)
  area(northCourt,slab)
  for(const [a,b] of [[5.2,12.9],[14.8,17.6]])area([[4.9,a],[6.2,a],[6.2,b],[4.9,b]],slab)
  const colours=['#833dad','#2879cc','#3dac65','#f1d335','#f88338','#d93052']
  const w=pride.w,h=pride.d
  for(let j=0;j<6;j++){
    c.fillStyle=colours[j];c.fillRect(w*(j/6-.5),0,w/6+.021,h)
  }
  for(const [i,colour] of ['#191719','#7c462c','#55c7da','#f49db3','#f3ecde','#ffc810'].entries()){
    const d=3.49-i*.415
    area([[-.5*w,0],[.5*w,0],[.5*w,d-1.375],[0,d],[-.5*w,d-1.375]],colour)
  }
  ring(0,.483,.289,.075,'#7438a3')
  c.restore()
}

export function commonsTexture(){
  const sheet=document.createElement('canvas')
  sheet.width=width*density;sheet.height=height*density
  drawCommons(sheet.getContext('2d')!)
  const t=new CanvasTexture(sheet)
  t.anisotropy=8;t.colorSpace=SRGBColorSpace
  return t
}
