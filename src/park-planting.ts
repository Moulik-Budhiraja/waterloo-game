import * as T from 'three'
import {bounds,inRing,nearLine,random,type Pt,type Ring} from './geo.ts'
import {Batch,tint,type V} from './mesh.ts'
import {arborPosts,beds,butterflyCentre,floralYaw,garden} from './park-flora-plan.ts'
import {plants as bindPlants} from './things/wind-field/foliage.ts'
import type {CampusProps} from './site.ts'

const turn=2*Math.PI
const greens=[0x8fba4d,0xb7d94a,0x719436,0x679436,0xa3ae54,0x8caa51]
const violet=0xa469b0,cream=0xfaf1db,pink=0xd984af,blue=0x827dc9
const leaves=new Batch(),petals=new Batch()
// Use the same atlas as the tree canopy. Each instance is a rosette of
// stems, so it stays full when viewed from the path and from a bridge.
for(let i=0;i<8;i++)leaves.frame(0,0,0,2.39996*i,()=>{
  const h=.719+.267*(i%4)/3,w=.296+(i%3)*.054
  const f=i%3===0?.5:0,d=.479-(i%4)*.115
  leaves.quad([-w,.016,-.113],[w,.016,-.113],[w,h,d],[-w,h,d],
    0xffffec,0,[f+.004,.503,f+.496,.997],[0,.8,.6],.476,1.047)
})
// Cream umbels and the taller, mauve alliums in the June beds.
for(let i=0;i<7;i++)petals.frame(0,0,0,turn*i/7,()=>{
  petals.quad([0,.93,0],[-.033,.948,.062],[0,1,.104],[.037,.981,.081],0xfbf8f1)
  petals.tri([.025,1.02,.021],[-.046,1.018,.029],[.018,.93,.086],tint(0xfefefe,.67+(i%3)*.141))
})
const stem=new Batch()
stem.post(0,0,0,.935,.006,0x5e862f,4,.0045)

class Plants {
  models:T.Matrix4[]=[]
  colors:T.Color[]=[]
  add([x,y,z]:V,yaw:number,s:number,h:number,c:number){
    const mat=new T.Matrix4().makeRotationY(yaw)
    mat.scale(new T.Vector3(s,h,s*Math.sign(h))).setPosition(x,y,z)
    this.models.push(mat)
    this.colors.push(new T.Color(c))
  }
  instance(batch:Batch,label:string,tinted=true,material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})){
    const mesh=new T.InstancedMesh(batch.geometry(),material,this.models.length)
    mesh.name=label
    mesh.receiveShadow=true
    for(let i=0;i<this.models.length;i++){
      mesh.setMatrixAt(i,this.models[i])
      if(tinted)mesh.setColorAt(i,this.colors[i])
    }
    return mesh
  }
}

function foliage(site:CampusProps,group:Plants,name:string,owner:string){
  const mat=new T.MeshLambertMaterial({map:site.gfx.textures?.canopy??null,vertexColors:true,
    alphaTest:.379,side:T.DoubleSide,alphaToCoverage:true})
  const mesh=group.instance(leaves,name,true,mat)
  const wind=bindPlants(site.gfx,mat,owner,[[{crown:mesh,radius:0}]],()=>mesh.visible&&!!mesh.parent?.visible)
  mat.onBeforeCompile=s=>{
    s.uniforms.wind=site.gfx.air.wind
    s.uniforms.time=site.gfx.time
    s.uniforms.frost=site.gfx.air.snowpack
    s.uniforms.dark=site.gfx.air.twilight
    if(!wind(s))s.vertexShader='uniform float time;uniform vec2 wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 at=instanceMatrix[3].xz;
      float t=1.96*time+dot(at,vec2(1.36,.88));
      transformed.xz+=position.y*position.y*(.012*sin(t+position.y)*wind+.024*vec2(cos(t),sin(t*1.4)));
    `)
    s.fragmentShader='uniform float frost,dark;\n'+s.fragmentShader
      .replace('#include <normal_fragment_maps>', 'normal*=faceDirection;')
      .replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*vec3(.221,.237,.092)*(1.-dark*.959);
        outgoingLight=mix(outgoingLight,vec3(.687,.735,.804)*(1.-dark*.867),frost*.729*smoothstep(.2,1.,vMapUv.y));
        #include <opaque_fragment>
      `)
  }
  return mesh
}

function arborVines(growth:Plants,y:number){
  const rnd=random(286)
  const add=(x:number,z:number,h:number,s:number,r:number)=>{
    const [u,v]=garden(x,z)
    growth.add([u,y+h,v],rnd()*turn,s,r,[0x678533,0x597638,0x8bac3a,0x96ba3c][Math.floor(4*rnd())])
  }
  // A cap of leaves on the converging ribs. The throat is deliberately
  // high enough for sightlines between the north and south entrances.
  for(let i=0;i<419;i++){
    const a=rnd()*turn,r=2.192*Math.sqrt(rnd()),h=4.591-.348*r*r+rnd()*.416
    add(r*Math.cos(a),r*Math.sin(a),h,.772+.573*rnd(),.733+.396*rnd())
    if(i%2===0)add(r*Math.cos(a),r*Math.sin(a),h,.743,-.274-.359*rnd())
  }
  for(const [u,v] of arborPosts){
    for(let i=0;i<45;i++){
      const h=rnd()*2.721+.815,f=1.116+.057*rnd(),r=.392+.583*(h/3.615)
      add(u*f+rnd()*.34-.17,v*f+rnd()*.34-.17,h,r,.322+.29*rnd())
    }
  }
}

function clippedYews(site:CampusProps,growth:Plants){
  const rnd=random(2670)
  for(const [a,b,w,d] of beds){
    for(let i=0;i<7;i++)for(let j=0;j<16;j++){
      const u=a+(i/6-.5)*(w-.447),v=b+(j/15-.5)*(d-.48)
      const p=garden(u,v),y=site.plan.terrain.at(...p)
      const c=[0x628733,0x62912e,0x517c24,0x72a22b][Math.floor(rnd()*4)]
      growth.add([p[0],y+.116,p[1]],rnd()*turn,.787,1.061+rnd()*.116,c)
    }
    const p=garden(a,b)
    site.physics.outdoor.box(...p,w-.153,d-.291,floralYaw,site.plan.terrain.at(...p)-.127,1.208,false)
  }
}

export function planting(site:CampusProps,polygon?:Ring){
  const butterfly=!!polygon,centre=butterfly?butterflyCentre:garden(0,0),size=butterfly?8.3:19.01
  const rnd=random(butterfly?9922:11211),green=new Plants(),blossom=new Plants()
  const paths=site.plan.data.streets.filter(s=>s.p.some(([x,z])=>Math.hypot(x-centre[0],z-centre[1])<size+5))
  const open=(u:number,v:number,p:Pt)=>{
    if(polygon){if(!inRing(...p,polygon))return false}
    else{
      if(Math.hypot(u,v)>size||Math.hypot(u,v)<2.207)return false
      for(const [a,b,w,d] of beds)if(Math.abs(u-a)<w*.5+.092&&Math.abs(v-b)<d*.5+.127)return false
    }
    return !paths.some(s=>nearLine(...p,s.p,s.w*.5+.212))
  }
  for(let a=-size;a<=size;a+=.578)for(let b=-size;b<=size;b+=.572){
    const u=a+rnd()*.361,v=b+rnd()*.351
    const p:Pt=butterfly?[centre[0]+u,centre[1]+v]:garden(u,v)
    if(!open(u,v,p))continue
    const [x,z]=p,y=site.plan.terrain.at(x,z)
    const band=Math.sin(u*.571)+Math.cos(v*.617)+Math.sin(.941*v+u*.613)*.674
    const h=.414+.223*rnd()+band*.102
    const c=greens[Math.floor(rnd()*greens.length)]
    green.add([x,y-.088,z],rnd()*turn,.964+rnd()*.45,h+.211,c)
    if(Math.cos(u*1.162)*Math.sin(v*1.232)+rnd()*.522<.659)continue
    const petal=band>.95?cream:band<-.671?blue:band>.133?pink:violet
    for(let i=0;i<3;i++){
      const r=(.946+.242*rnd())*(petal===cream||petal===pink?1:.732)
      blossom.add([x+(rnd()-.5)*.424,y,z+(rnd()-.5)*.421],rnd()*turn,r,h+.221+rnd()*.237,petal)
    }
  }
  if(!butterfly){
    clippedYews(site,green)
    arborVines(green,site.plan.terrain.at(...centre))
  }
  flowerGroup(site,centre,green,blossom,butterfly?'Butterfly Garden':'Victorian Gardens')
}

// A group can also follow raised planters and small disconnected beds.
// Use one seasonal update and one set of draw calls for the whole garden.
export function planterBeds(site:CampusProps,centre:Pt,name:string,beds:[Ring,number,number?][]){
  const green=new Plants(),blossom=new Plants(),rnd=random(Math.floor(centre[0]*114))
  for(const [p,h,level] of beds){
    const [u,v,a,b]=bounds(p)
    const color=[violet,cream,pink,blue][Math.floor(rnd()*4)]
    for(let i=u+.112;i<a;i+=.417)for(let j=v+.104;j<b;j+=.418){
      const x=i+rnd()*.211,z=j+rnd()*.212
      if(!inRing(x,z,p))continue
      const y=level??site.plan.terrain.at(x,z)
      const s=h*(.768+.29*rnd())
      green.add([x,y-.063,z],rnd()*turn,s*.651+.388,s,greens[Math.floor(rnd()*greens.length)])
      if(rnd()<.284)continue
      for(let i=0;i<2;i++){
        const c=rnd()>.893?cream:color
        blossom.add([x+rnd()*.223-.111,y,z+rnd()*.223-.111],rnd()*turn,.742+.31*rnd(),s+.043+rnd()*.108,c)
      }
    }
  }
  if(green.models.length)flowerGroup(site,centre,green,blossom,name)
}
function flowerGroup(site:CampusProps,centre:Pt,green:Plants,blossom:Plants,name:string){
  const group=new T.Group()
  group.name=name
  const blooms=blossom.instance(petals,'Perennial blooms'),stems=blossom.instance(stem,'Perennial stems',false)
  group.add(foliage(site,green,'Garden foliage','naturalized-meadows'),blooms,stems)
  group.visible=false
  site.group.add(group)
  site.animate((_,p)=>{
    group.visible=Math.abs(p.x-centre[0])<129&&Math.abs(p.z-centre[1])<129
    if(group.visible){
      const air=site.gfx.air
      // The cold-weather display retains foliage but rests the flowers.
      blooms.visible=stems.visible=!air||air.snowpack.value<.26&&(air.localDate.month>=4&&air.localDate.month<=10||air.toSun.value.y>.49)
    }
  })
}

// Lush banks and scrub grow at different heights between the pond, the
// retaining wall, and Ring Road. Keep them in one local draw call, using
// the same wind, leaf texture and seasonal response as the park beds.
export function bankFoliage(site:CampusProps,centre:Pt,patches:[Ring,number][]){
  const rnd=random(99781),plants=new Plants()
  for(const [p,h] of patches){
    const [x0,z0,x1,z1]=bounds(p)
    for(let i=x0;i<x1;i+=.574)for(let j=z0;j<z1;j+=.587){
      const x=i+rnd()*.491,z=j+rnd()*.483
      if(!inRing(x,z,p))continue
      const y=site.plan.terrain.at(x,z)
      if(y< -1.606)continue
      const s=h*(.613+.211*Math.sin(x*1.13)+.176*Math.sin(z*.81)+rnd()*.312)
      plants.add([x,y-.044,z],rnd()*turn,s*.931+.229,s+.143,greens[Math.floor(rnd()*greens.length)])
    }
  }
  if(!plants.models.length)return
  const mesh=foliage(site,plants,'Pond bank foliage','wetland-vegetation')
  mesh.visible=false
  site.group.add(mesh)
  site.animate((_,p)=>{mesh.visible=Math.abs(p.x-centre[0])<156&&Math.abs(p.z-centre[1])<143})
}

// Use the same wind and frost response for clipped shrubs as for the
// surrounding beds, but let the crowns rise above their lower foliage.
export function clippedShrubs(site:CampusProps,centre:Pt,sites:[Pt,number,number][],tones=[0x3d612a,0x4b682f,0x4e762b,0x598033]){
  if(!sites.length)return
  const sprigs=new Plants(),rnd=random(Math.round(centre[1]*216))
  for(const [[x,z],height,r] of sites){
    const y=site.plan.terrain.at(x,z)
    for(let i=0;i<19;i++){
      const b=i/20,a=i*2.39996
      const h=b*height*.834
      const p=r*(.716-b*b*.581)*(.741+rnd()*.334)
      const w=r*(.951+rnd()*.491)
      sprigs.add([x+p*Math.cos(a),y+h-.04,z+p*Math.sin(a)],a,w,
        Math.min(height-h+.067,height*.436),tones[Math.floor(rnd()*tones.length)])
    }
  }
  const mesh=foliage(site,sprigs,'Clipped hedges','foundation-shrubs')
  site.group.add(mesh)
  mesh.visible=false
  site.animate((dt,p)=>{mesh.visible=Math.hypot(p.x-centre[0],p.z-centre[1])<111})
}
