import {BufferAttribute,BufferGeometry,Color,DoubleSide,Mesh,MeshBasicMaterial,MeshStandardMaterial,
  Object3D,ShapeUtils,Vector2,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {jig,type Design} from './stencil.ts'
import type {toolpath} from './router.ts'
import {sample,type Point} from './path.ts'

type Profile={vertices:Vector3[],colour:Color}
type Profiles=Record<string,Profile>
export async function profiles(signal:AbortSignal){
  const response=await fetch('/assets/things/laser-cutting-and-cnc/acrylic.glb',{signal})
  if(!response.ok)throw Error('Missing acrylic profiles')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const profiles:Profiles={}
  scene.updateMatrixWorld()
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    const g:BufferGeometry=o.geometry,p=g.getAttribute('position'),index=g.index
    const vertices=Array.from({length:index?.count??p.count},(_,i)=>
      new Vector3().fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(o.matrixWorld))
    profiles[o.name]={vertices,colour:o.material.color.clone()}
    g.dispose();o.material.dispose()
  })
  const chip=await fetch('/assets/things/laser-cutting-and-cnc/chip.glb',{signal})
  if(!chip.ok)throw Error('Missing wood profile')
  const wood=await new GLTFLoader().parseAsync(await chip.arrayBuffer(),'')
  wood.scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    const g:BufferGeometry=o.geometry,p=g.getAttribute('position'),index=g.index
    profiles.Chip={vertices:Array.from({length:index?.count??p.count},(_,i)=>
      new Vector3().fromBufferAttribute(p,index?index.getX(i):i)),colour:new Color(0xdab884)}
    g.dispose();o.material.dispose()
  })
  signal.throwIfAborted()
  for(const name of ['Blank','Edge','Pin','Mist','Vent','Chip'])if(!profiles[name]?.vertices.length)throw Error('Missing '+name)
  return profiles
}

// Two fixed buffers per mounted laser, including cut walls, pin and vapour.
// Geometry is in the cabinet's frame, independent of the sliding cross rail.
function batch(parent:Object3D,material:MeshStandardMaterial|MeshBasicMaterial,capacity:number){
  const geometry=new BufferGeometry(),mesh=new Mesh(geometry,material)
  const pos=new BufferAttribute(new Float32Array(capacity*3),3)
  const tint=new BufferAttribute(new Float32Array(capacity*4),4)
  geometry.setAttribute('position',pos);geometry.setAttribute('color',tint)
  material.forceSinglePass=true
  mesh.renderOrder=-1
  parent.add(mesh)
  let count=0
  return {
    mesh,
    start(){count=0},
    vertex(x:number,y:number,z:number,c:Color,alpha:number){
      pos.setXYZ(count,x,y,z);tint.setXYZW(count++,c.r,c.g,c.b,alpha)
    },
    end(){
      if(count>capacity)throw Error('Cut budget exceeded')
      geometry.setDrawRange(0,count)
      mesh.visible=count>0
      pos.needsUpdate=tint.needsUpdate=true
      if(count&&material instanceof MeshStandardMaterial)geometry.computeVertexNormals()
      geometry.computeBoundingSphere()
    },
    dispose(){mesh.removeFromParent();geometry.dispose();material.dispose()}
  }
}

export function surface(scene:Object3D,profiles:Profiles){
  const options={transparent:true,vertexColors:true,side:DoubleSide,depthWrite:false}
  const material=new MeshStandardMaterial({...options,roughness:.12})
  const stock=batch(scene,material,5100)
  const effects=batch(scene,new MeshBasicMaterial({...options,toneMapped:false}),720)
  const {Blank,Edge,Pin,Mist,Vent}=profiles
  const extent=(key:'x'|'z')=>Math.max(...Blank.vertices.map(v=>Math.abs(v[key])))
  const corners=[...new Map(Blank.vertices.map(v=>[[v.x,v.z].join('/'),{x:v.x/extent('x'),z:v.z/extent('z')}])).values()]
    .sort((a,b)=>Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x))
  const face=new Color(),edge=new Color(),mist=new Color()
  const point=(v:Point)=>new Vector2(v.x,v.z)
  // Keep grain in sheet coordinates, and flute pitch independent of the
  // number of vertices needed for a particular opening.
  const finish={value:0},bottom={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.cutFinish=finish
    shader.uniforms.cutBottom=bottom
    shader.vertexShader='varying vec3 cutPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncutPosition=position;')
    shader.fragmentShader='varying vec3 cutPosition; uniform float cutFinish, cutBottom;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(cutFinish==3.0 && diffuseColor.b>.20){
        float layer=floor((cutPosition.y-cutBottom)*500.);
        diffuseColor.rgb=mix(vec3(.701,.479,.231),vec3(.413,.220,.084),mod(layer,2.));
      }else if(cutFinish==1.0 || cutFinish==3.0){
        vec2 p=cutPosition.xz/.5;
        diffuseColor.rgb*=.97+.03*sin(125.*p.y+3.*sin(30.*p.y+4.*p.x)+.3*sin(33.*p.x));
      }else if(cutFinish==2.0 && diffuseColor.r<.3){
        diffuseColor.rgb*=.78+.22*cos((cutPosition.x+cutPosition.z)*1570.7963);
      }`)
  }
  let base=0,top=0,lip=0,alpha=1
  let outside:Point[]=[]
  function wall(a:Point,b:Point,cut:boolean,sign:number){
    const l=Math.hypot(b.x-a.x,b.z-a.z)
    if(l<1e-12)return
    for(const v of Edge.vertices){
      const q=v.x>0?b:a
      stock.vertex(q.x,v.y>.001?top:base,q.z,cut?edge:face,cut?1:Math.max(.65,alpha))
    }
    if(cut&&lip)for(const v of Edge.vertices){
      const q=v.x>0?b:a,k=v.y>.001?sign*lip/l:0
      stock.vertex(q.x-(b.z-a.z)*k,top+.00001,q.z+(b.x-a.x)*k,edge,1)
    }
  }
  function plate(border:Point[],...holes:Point[][]){
    const loops=holes.filter(h=>h.length>=3)
    const points=border.concat(...loops)
    const triangles=ShapeUtils.triangulateShape(border.map(point),loops.map(h=>h.map(point)))
    for(const tri of triangles){
      for(const i of tri)stock.vertex(points[i].x,base,points[i].z,face,alpha)
      for(const i of tri.reverse())stock.vertex(points[i].x,top,points[i].z,face,alpha)
    }
    for(const loop of [border,...loops]){
      const sign=Math.sign(ShapeUtils.area(loop.map(point)))*(loop===border?1:-1)
      loop.forEach((v,i)=>wall(v,loop[(i+1)%loop.length],loop!==outside,sign))
    }
  }
  const instance=(p:Profile,x:number,y:number,z:number,scale=1,opacity=1,colour=p.colour)=>{
    for(const v of p.vertices)effects.vertex(x+v.x*scale,y+v.y*scale,z+v.z*scale,colour,opacity)
  }
  let last=''
  function draw(path:ReturnType<typeof sample>,loaded:boolean,residue:boolean,visible:boolean,shelf=false,held=false){
    const {inner,outer,fraction,hole,stock:s}=path
    const key=[s.id,path.phase,fraction,path.contact,path.wisps[0]?.alpha,loaded,residue,visible,shelf,held,JSON.stringify(hole)].join('/')
    if(key===last)return
    last=key
    stock.start();effects.start()
    if(visible&&!held)instance(Vent,0,1.055,-.4)
    if(visible&&(loaded||residue||shelf)){
      const w=s.size[0]/2000,d=s.size[1]/2000
      outside=corners.map(v=>({x:v.x*w,z:v.z*d}))
      base=held?0:shelf?.385:.9755
      top=base+s.size[2]/1000
      stock.mesh.position.z=shelf&&!held?.37:0
      lip=s.lip
      face.set(s.face);edge.set(s.edge);mist.set(s.mist)
      alpha=s.id==='acrylic'?.35:1
      finish.value=s.id==='birch'?1:s.id==='card'?2:0
      if(material.transparent!==(alpha<1)){
        material.transparent=alpha<1;material.depthWrite=alpha===1;material.needsUpdate=true
      }
      material.roughness=s.roughness
      if(shelf)plate(inner.slice(0,4),hole)
      else if(!fraction&&!residue)plate(outside,hole)
      else if(residue||fraction===1||inner.length===5&&Math.abs(inner[4].z-inner[0].z)<1e-10){
        plate(outside,fraction===1?outer.slice(0,-1):outer)
        if(!residue)plate(inner.slice(0,4),hole)
      }else plate(outside,[...outer,...inner.slice().reverse()],hole)
      if(path.contact)instance(Pin,path.x,top,path.z)
      for(const v of path.wisps)instance(Mist,v.x,v.y,v.z,v.diameter/.006,v.alpha,mist)
    }
    stock.end();effects.end()
  }
  function routed(path:ReturnType<ReturnType<typeof toolpath>>,shape:Design,loaded:boolean,residue:boolean,shelf:boolean,held=false){
    const {inner,outer,fraction,holes,plugs,origin,rough}=path
    stock.start();effects.start()
    if(loaded||residue||shelf){
      const thin=shape.material==='thin-birch-ply',w=thin?.3:.5,d=thin?.15:.3
      outside=corners.map(v=>({x:v.x*w,z:v.z*d}))
      base=held?0:shelf?.385:.976
      top=base+(thin?.003:shelf&&shape.product===jig?.006:.012)
      stock.mesh.position.z=held?0:shelf?(origin?.675:.25):origin
      lip=.0004;alpha=1
      face.set(0xcda776);edge.set(0xdab884)
      bottom.value=base;finish.value=3
      if(material.transparent){material.transparent=false;material.depthWrite=true;material.needsUpdate=true}
      material.roughness=.58
      const complete=inner.length===5&&Math.hypot(inner[4].x-inner[0].x,inner[4].z-inner[0].z)<1e-9
      if(shelf)plate(inner.slice(0,4),...holes)
      else if(residue||fraction===1||complete){
        plate(outside,fraction===1?outer.slice(0,-1):outer)
        if(!residue)plate(inner.slice(0,4),...holes)
      }else if(rough){
        // The first pass leaves a continuous six millimetre floor. The
        // second pass removes only the part of that floor already swept.
        const high=top,low=base
        top-=.006
        if(fraction)plate(outside,[...outer,...inner.slice().reverse()])
        else plate(outside)
        base=top;top=high
        if(rough.inner.length===5){
          plate(outside,rough.outer.slice(0,-1));plate(rough.inner.slice(0,4))
        }else plate(outside,[...rough.outer,...rough.inner.slice().reverse()])
        base=low
      }else if(!fraction)plate(outside,...holes)
      else plate(outside,[...outer,...inner.slice().reverse()],...holes)
      for(const plug of plugs)plate(plug)
      for(const chip of path.chips){
        for(const p of profiles.Chip.vertices){
          const c=Math.cos(chip.a),s=Math.sin(chip.a)
          effects.vertex(chip.x+p.x*c-p.z*s,chip.y+p.y,chip.z+origin+p.x*s+p.z*c,profiles.Chip.colour,1)
        }
      }
    }
    stock.end();effects.end()
  }
  return {draw,routed,drawEmpty(){stock.mesh.visible=effects.mesh.visible=false},dispose(){effects.dispose();stock.dispose()}}
}
