import {publishInstances} from './instance-updates.ts'
import * as T from 'three'
import {cleared} from './edge-stones.ts'
import {Batch,BARK,tint} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {canopy,youngWidth} from './canopy.ts'
import {Grid,clamp,random} from './geo.ts'
import type {Plan} from './layout.ts'
const tau=2*Math.PI
const greens=[0x8bb342,0xb5ca52,0x709345,0xaac649,0x8fae3f,0x688c42,0x7ea76a,0x99ac39,0x89a345,0x759856]
const autumn=[0xf99119,0xd99d2f,0xcd5726,0xe8be32,0xd96d23]
const needles=[0x4b7855,0x608964,0x54845d,0x456857,0x73926d]
const up=new T.Vector3(0,1,0)
const P=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

function card(b:Batch,c:T.Vector3,axis:T.Vector3,angle:number,w:number,h:number,col:T.Color,kind:number,normal:T.Vector3,ao=.72){
  const side=P(Math.cos(angle),0,Math.sin(angle)).multiplyScalar(w*.5)
  const stem=axis.clone().normalize().multiplyScalar(h*.5)
  const a=c.clone().sub(side).sub(stem),d=c.clone().sub(side).add(stem)
  const e=c.clone().add(side).sub(stem),f=c.clone().add(side).add(stem)
  const u=kind%2*.5,v=kind>1?0:.5
  b.quad(a.toArray(),e.toArray(),f.toArray(),d.toArray(),col,0,[u+.003,v+.003,u+.497,v+.497],normal.toArray(),ao,1.07)
}
export function specimen(kind:number,variant:number,quality:number,hazel=false){
  const trunk=new Batch(),leaves=new Batch(),rand=random(1881+kind*77+variant*2911)
  const pine=kind===2, height=10
  const lean=(rand()-.5)*.72, radius=(pine?.125:.184)*(1+rand()*.16)
  const base=pine?.65:2.49+rand()*.993
  const segments=quality===0?8:4,sides=quality===0?10:5
  // Share each horizontal ring across the bend. Duplicate only the UV wrap.
  for(let i=0;i<=segments;i++){
    const t=i/segments,y=i===0?-.26:i===1?.65:height*(i-1)/(segments-1)*(pine?.96:.78)
    const z=i===0?0:.09*Math.sin(i+variant)
    const r=radius*(i===0?1.75:1.08-t**1.6)
    for(let j=0;j<=sides;j++){
      const angle=tau*(j%sides)/sides,xn=Math.sin(angle),zn=Math.cos(angle)
      const k=trunk.positions.length/3
      // Bark repeats every 1/.77 metres around the stem.
      trunk.add([lean*t+r*xn,y,z+r*zn],[xn,0,zn],0xc4b9aa,BARK,j/sides/.77,y+.26,.8)
      if(i&&j){
        const below=k-sides-1
        trunk.indices.push(below-1,below,k-1,below,k,k-1)
      }
    }
  }
  const stemCount=trunk.positions.length/3
  if(!quality)for(let i=0;i<5;i++){
    const angle=tau*i/5+rand()*.29
    // Only the fifth root of the Hazel house tree reaches the approach.
    const reach=hazel&&!pine&&i===4?.40:.54
    trunk.tube([0,.67,0],[reach*Math.cos(angle),-.028,reach*Math.sin(angle)],.111,.059,0xb1a391,7,BARK)
  }
  const branchStart=trunk.positions.length/3
  if(pine){
    for(let j=0;j<16;j++){
      const y=base+(9.20-base)*j/16
      const span=(1-j/17)*2.25+.24
      const n=quality===0?10:quality===1?6:4
      for(let k=0;k<n;k++){
        const a=(k+.35*j)*tau/n+rand()*.54,s=Math.sin(a),c=Math.cos(a)
        const length=span*(.73+rand()*.34)
        const o=P(lean*y/10,y+.12,0),v=P(c*length,.24+rand()*.25,s*length)
        if(!quality&&j%2===0)trunk.tube(o.toArray(),o.clone().add(v.clone().multiplyScalar(.84)).toArray(),.027,.006,0x9b8063,4,BARK,false)
        card(leaves,o.clone().addScaledVector(v,.54),v,a+1.57,1.62+.39*length,1.24*length+.69,tint(0xffffff,(.68+rand()*.4)*(.75+.35*j/16)),2,P(c,.56,s).normalize(),.51)
      }
    }
    for(let i=0;i<3;i++)card(leaves,P(lean,9.01,0),up,i*pi/3,1.42,2.72,new T.Color(0xf1f4df),2,up)
  }else{
    const branchCount=kind===0?14:12
    const broad=(1+rand()*.25)*(kind===1?.81:1)
    const branches:{p:T.Vector3,r:number,a:number,dir:T.Vector3}[]=[]
    for(let i=0;i<branchCount;i++){
      const a=(i*2.3999+rand()*.51)
      const y=base+(i/branchCount)*3.64
      const origin=P(lean*(y/8),y,.034)
      const s=Math.sin(a),c=Math.cos(a)
      const len=(2.65+rand()*.95)*broad*(1-.47*(i/branchCount)**2)
      const apex=4.59+4.21*i/branchCount+rand()*.814
      const mid=P(c*len*.39+lean*.48,y+(apex-y)*.47,s*len*.39)
      const end=P(c*len+lean*.7,apex,s*len)
      const width=radius*(.58-.31*i/branchCount)
      if(quality<2){
        trunk.tube(origin.toArray(),mid.toArray(),width,width*.72,0xb7a791,quality?4:7,BARK,false)
        trunk.tube(mid.toArray(),end.toArray(),width*.77,.028,0xcab79f,quality?4:6,BARK,false)
      }
      for(let j=0;j<3;j++){
        const turn=a+(j-1)*(.89+rand()*.56)
        const point=mid.clone().lerp(end,j===1?.9:.37+rand()*.34)
        const tip=point.clone().add(P(Math.cos(turn)*(.72+rand()*.58),.28+rand()*.96,Math.sin(turn)*(.72+rand()*.58)))
        if(!quality)trunk.tube(point.toArray(),tip.toArray(),.041,.009,0xa9927b,5,BARK,false)
        branches.push({p:tip,r:1+rand()*.38,a:turn,dir:tip.clone().sub(P(0,5,0)).normalize()})
      }
    }
    branches.push({p:P(lean,8.55,0),r:1.55,a:0,dir:up})
    const n=quality===0?15:quality===1?6:2
    for(const {p,r,a,dir} of branches)for(let j=0;j<n;j++){
      const az=a+j*2.4+rand(),v=rand()*2-1
      const axis=P(Math.cos(az)*Math.sqrt(1-v*v),v,Math.sin(az)*Math.sqrt(1-v*v)).normalize()
      axis.lerp(dir,.16);axis.y-=.109
      const pos=p.clone().addScaledVector(axis,(.44+rand()*.63)*r)
      const lum=(.81+rand()*.49)*clamp((pos.y-1.5)/6,.39,1.09)
      const cardSize=r*(quality===0?1.59:quality===1?2.28:3.24)
      const normal=axis.clone().multiplyScalar(.47).add(dir).addScaledVector(up,.16).normalize()
      const stem=axis.clone().lerp(up,.18).normalize()
      card(leaves,pos,stem,az+Math.PI*.5+(rand()-.5)*1.0,cardSize*(.84+rand()*.39),cardSize*1.1,tint(0xfffce8,lum),kind,normal,.58)
    }
  }
  const wood=trunk.geometry()
  const bough=new Uint8Array(wood.attributes.position.count)
  if(hazel&&pine)bough.fill(1,branchStart)
  wood.setAttribute('bough',new T.BufferAttribute(bough,1))
  return {stemCount,wood,leaf:leaves.geometry()}
}
const pi=Math.PI
// Leaves between the lens and the player open around the head, shoulders and
// backpack. The opening has the same outline on screen at any depth, and its
// rim is stippled. Leaves and wood right beside the lens fade as well, so a
// lens inside a crown sees out. The camera arm can pass a young tree's stem,
// so its wood opens in front of the player too, over a narrower outline that
// also clears the marked low conifer branches. Shadows are unchanged.
const sightline=(wood:boolean)=>`
  #include <alphatest_fragment>
  if(sitter.w>.002){
    vec3 head=(viewMatrix*vec4(sitter.xyz,1.)).xyz,leaf=-vViewPosition;
    float reach=length(head),along=dot(leaf,head)/reach,close=1.-smoothstep(1.5,1.9,length(leaf));
    if(along>0.&&along<reach-.12){
      vec3 away=leaf*reach/along-head,down=-viewMatrix[1].xyz;
      down-=head*dot(down,head)/(reach*reach);
      away-=down*clamp(dot(away,down)/max(.001,dot(down,down)),0.,.72);
      float open=1.-smoothstep(${wood?'.29,.39':'.36,.59'},length(away));
      open=sitter.w*${wood?'max(open*slim,close)':'max(open,close)'};
      if(open>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
    }
  }`
type Stand={bark:T.InstancedMesh,crown:T.InstancedMesh,capacity:number,index:number,slots:(Instance|undefined)[],visible:Set<Instance>,spans:number[]}
type Instance=Readonly<{sx:number,sz:number,x:number,z:number,y:number,h:number,variant:number,type:number,turn:number,col:T.Color,near?:Stand}>
const mat=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),scale=new T.Vector3()
export class Woods {
  group=new T.Group()
  grid=new Grid<Instance>(42)
  layers:Stand[][]=[]
  time:{value:number}
  sitter={value:new T.Vector4()}
  constructor(plan:Plan,gfx:Graphics){
    const tex=gfx.textures.canopy
    this.time=gfx.time
    const leaves=new T.MeshLambertMaterial({map:tex,vertexColors:true,alphaTest:.43,side:T.DoubleSide,alphaToCoverage:true})
    leaves.shadowSide=T.DoubleSide
    leaves.onBeforeCompile=s=>{
      s.uniforms.age=this.time
      s.uniforms.sitter=this.sitter
      s.uniforms.breeze=gfx.air.wind
      s.uniforms.nightLeaf=gfx.air.twilight
      s.uniforms.frost=gfx.air.snowpack
      s.vertexShader='uniform vec2 breeze;uniform float age;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 anchor=instanceMatrix[3].xyz;
        float t=1.7*age+anchor.x*1.4+anchor.z;
        float h=clamp(position.y*.1,0.,1.);
        transformed.x+=h*(sin(t+position.x)*.045+sin(t*.47+position.z)*.063);
        transformed.z+=h*sin(t*1.13+position.y)*.039;
        transformed.xz+=h*h*(.022+.012*sin(t*.698+position.z))*breeze;`)
      s.fragmentShader='uniform float nightLeaf,frost;uniform vec4 sitter;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',sightline(false)).replace('#include <normal_fragment_maps>',`
        normal*=faceDirection;
        #include <normal_fragment_maps>
      `).replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*vec3(.201,.255,.096)*(1.-nightLeaf*.956);
        outgoingLight=mix(outgoingLight,vec3(.549,.615,.675)*(1.-nightLeaf*.832),frost*.442);
        #include <opaque_fragment>`)
    }
    // Stems, roots and branches all use the same bark finish.
    const wood=gfx.material('bark'),shade=wood.onBeforeCompile
    wood.onBeforeCompile=(s,r)=>{
      shade.call(wood,s,r)
      s.uniforms.sitter=this.sitter
      s.vertexShader='attribute float bough;varying float slim;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        slim=max(bough,step(length(instanceMatrix[0].xyz),${(youngWidth+.0001).toFixed(4)}));`)
      s.fragmentShader='uniform vec4 sitter;varying float slim;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',sightline(true))
    }
    const stand=(type:number,variant:number,lod:number,hazel=false)=>{
      const tree=specimen(type,variant,lod,hazel)
      const capacity=hazel?1:lod===0?128:lod===1?250:1296
      const bark=new T.InstancedMesh(tree.wood,wood,capacity)
      const crown=new T.InstancedMesh(tree.leaf,leaves,capacity)
      // Wood and foliage always use the same pose. Three can bind the
      // same matrix buffer for both while colours stay with the leaves.
      crown.instanceMatrix=bark.instanceMatrix
      for(const mesh of [bark,crown]){
        mesh.frustumCulled=false;mesh.castShadow=lod<2;mesh.receiveShadow=true
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.count=0
      }
      crown.setColorAt(0,new T.Color())
      this.group.add(bark,crown)
      for(const attr of [bark.instanceMatrix,crown.instanceColor!]){
        attr.onUpload(()=>attr.clearUpdateRanges())
      }
      return {bark,crown,capacity,index:0,slots:[],visible:new Set<Instance>(),spans:[]}
    }
    for(let lod=0;lod<3;lod++){
      const tier:Stand[]=[]
      for(let type=0;type<3;type++)for(let variant=0;variant<2;variant++)tier.push(stand(type,variant,lod))
      this.layers.push(tier)
    }
    const rnd=random(51071)
    for(const t of plan.data.trees){
      const [x,z,h,type]=t
      if(plan.nearEntrance(x,z,.55))continue
      const colorSet=type===2?needles:rnd()<.048?autumn:greens
      const col=new T.Color(colorSet[Math.floor(rnd()*colorSet.length)]).multiplyScalar(1.04+rnd()*.32)
      const {sx,sz,angle}=canopy(t),turn=rnd()*tau
      const variant=rnd()<.5?0:1
      if(cleared(x,z))continue
      // Isolate the two close-up edits from trees sharing these meshes.
      const hazel=(x===1074&&z===-643.57)||(x===1066.89&&z===-658.98)
      const near=hazel?stand(type,variant,0,true):undefined
      if(near)this.layers[0].push(near)
      this.grid.add({x,z,h,type,sx,sz,near,y:plan.terrain.at(x,z),turn:angle??turn,variant,col},x,z)
    }
  }
  // Keep the player in view at the given strength, 0 to 1.
  reveal(head:T.Object3D,amount:number){
    const v=this.sitter.value
    if(amount>0){head.getWorldPosition(pos);v.set(pos.x,pos.y,pos.z,amount)}
    else v.w=0
  }
  update(x:number,z:number,camera:T.PerspectiveCamera){
    const forward=new T.Vector3()
    camera.getWorldDirection(forward)
    const look=Math.atan2(forward.x,forward.z), angle=Math.min(1.58,Math.atan(Math.tan(camera.fov*pi/360)*camera.aspect)+.24)
    for(const t of this.layers)for(const a of t){a.visible.clear()}
    for(const e of this.grid.around(x,z,450)){
      const dx=e.x-x,dz=e.z-z,d=dx*dx+dz*dz
      if(d>440**2)continue
      if(d>52**2&&Math.cos(Math.atan2(dx,dz)-look)<Math.cos(angle))continue
      const lod=d<32**2?0:d<86**2?1:2
      const a=lod===0&&e.near?e.near:this.layers[lod][2*e.type+e.variant]
      if(a.visible.size<a.capacity)a.visible.add(e)
    }
    for(const tier of this.layers)for(const a of tier){
      // The two opaque meshes draw the same set of trees. Keep a surviving
      // tree in its old row so losing one branch of the view doesn't move
      // every tree farther along the list.
      const {slots,visible,spans}=a
      a.index=slots.length=visible.size
      spans.length=0
      for(let i=0;i<a.index;i++){
        const tree=slots[i]
        if(tree&&!visible.delete(tree))slots[i]=undefined
      }
      let slot=0
      for(const e of visible){
        while(slots[slot])slot++
        slots[slot]=e
        const end=spans.length-1
        // One slightly longer upload costs less than a call for each row.
        if(end<0||slot>spans[end]+4&&end<15)spans.push(slot,slot+1)
        else spans[end]=slot+1
        pos.set(e.x,e.y-.065,e.z);q.setFromAxisAngle(up,e.turn)
        scale.set(e.sx,e.h*.1,e.sz)
        mat.compose(pos,q,scale)
        a.bark.setMatrixAt(slot,mat)
        a.crown.setColorAt(slot,e.col)
      }
      for(const mesh of [a.bark,a.crown]){
        mesh.count=a.index;mesh.visible=a.index>0
      }
      if(spans.length){
        publishInstances(a.bark.instanceMatrix,a.index)
        publishInstances(a.crown.instanceColor!,a.index)
      }
    }
  }
}

// Keep the full prefix for another renderer or a skipped frame. The view
// that consumed the previous version needs just the rows that changed.
export function treeView(woods:Woods,draw:()=>void){
  const seen=new WeakMap<T.InstancedBufferAttribute,number>()
  const pending:T.InstancedBufferAttribute[]=[],counts:number[]=[]
  function stage(attr:T.InstancedBufferAttribute,batch:Stand){
    const span=attr.updateRanges[0]
    if(!span||span.start!==0||attr.updateRanges.length!==1)return
    counts[pending.length]=span.count
    const {spans}=batch
    if(spans.length&&seen.get(attr)===attr.version-1){
      span.start=spans[0]*attr.itemSize
      span.count=(spans[1]-spans[0])*attr.itemSize
      for(let i=2;i<spans.length;i+=2)attr.addUpdateRange(spans[i]*attr.itemSize,(spans[i+1]-spans[i])*attr.itemSize)
    }
    pending.push(attr)
  }
  return ()=>{
    for(const layer of woods.layers)for(const b of layer){
      if(!b.index)continue
      stage(b.bark.instanceMatrix,b)
      stage(b.crown.instanceColor!,b)
    }
    try{draw()}finally{
      for(let i=0;i<pending.length;i++){
        const attr=pending[i]
        if(!attr.updateRanges.length)seen.set(attr,attr.version)
        else{
          attr.updateRanges.length=1
          const span=attr.updateRanges[0]
          span.start=0;span.count=counts[i]
        }
      }
      pending.length=0
    }
  }
}
