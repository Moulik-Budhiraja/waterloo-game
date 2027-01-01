import {graphicsDetail} from './graphics-quality.ts'
import {coat} from './things/fog-and-mist/effects.ts'
import type {Tree} from './data.ts'
import * as T from 'three'
import {instanceRows} from './instance-updates.ts'
import {cleared} from './edge-stones.ts'
import {Batch,BARK,clipInstances,tint} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {plants} from './things/wind-field/foliage.ts'
import {canopy,spread,youngWidth} from './canopy.ts'
import {Grid,afterRow,clamp,random} from './geo.ts'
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
  wood.setAttribute('fineWood',new T.BufferAttribute(new Uint8Array(bough.length).fill(1,branchStart),1))
  wood.setAttribute('bough',new T.BufferAttribute(bough,1))
  const leaf=leaves.geometry()
  // Each card has four rest vertices. Keep atlas UVs for the alpha edge,
  // and measure the width and stem independently before wind or instancing.
  const positions=leaf.getAttribute('position'),metres=new Float32Array(positions.count*2)
  const corner=P(0,0,0),edge=P(0,0,0)
  for(let i=0;i<positions.count;i+=4){
    corner.fromBufferAttribute(positions,i)
    const w=edge.fromBufferAttribute(positions,i+1).distanceTo(corner)
    const h=edge.fromBufferAttribute(positions,i+3).distanceTo(corner)
    const {x,y}=corner
    metres.set([x,y,x+w,y,x+w,y+h,x,y+h],i*2)
  }
  leaf.setAttribute('leafMetres',new T.BufferAttribute(metres,2))
  return {stemCount,wood,leaf}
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
type Stand={
  radius:number,rows?:number[],overflow?:Stand,bark:T.InstancedMesh,crown:T.InstancedMesh,capacity:number,index:number
  slots:Instance[],changed:boolean,own?:Own
}
export type Instance=Readonly<{row:number,sx:number,sz:number,x:number,z:number,y:number,h:number,variant:number,type:number,turn:number,col:T.Color}>&{near?:Stand}
// The geometry, surfaces and size of a tree that shares its mesh with no other.
// It stands at grade in the same ten metre space as a specimen, so that wind,
// frost and the near lens treat it alike.
export type Own={wood:T.BufferGeometry,leaf:T.BufferGeometry,bark:T.Material,leaves:T.Material,col:T.Color,scale:T.Vector3,radius:number}
type Patch=(shader:Parameters<T.Material['onBeforeCompile']>[0])=>void
function batch(bark:T.InstancedMesh,crown:T.InstancedMesh,capacity:number,radius:number):Stand{
  // Each row describes one tree. The crown has its own wind and colour,
  // but always uses the same transform as its trunk.
  crown.instanceMatrix=bark.instanceMatrix
  crown.setColorAt(0,new T.Color())
  // Three uploads the whole buffer on creation and after context restoration.
  for(const attr of [bark.instanceMatrix,crown.instanceColor!])attr.onUpload(()=>attr.clearUpdateRanges())
  return {bark,crown,capacity,radius,index:0,slots:[],changed:false}
}
function publish(attr:T.BufferAttribute,count:number){
  instanceRows(attr,count)
  attr.needsUpdate=true
}
const mat=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),scale=new T.Vector3()
export class Woods {
  group=new T.Group()
  grid=new Grid<Instance>(42)
  detailAt?:(x:number,z:number)=>boolean
  layers:Stand[][]=[]
  time:{value:number}
  sitter={value:new T.Vector4()}
  attach!:(tree:Tree,offset:number,row:number)=>()=>void
  // Offer each new tree its own geometry, or change that of a standing tree.
  adopt?:(tree:Instance)=>Own|undefined
  bind!:(tree:Instance,own?:Own)=>void
  // The leaf and bark surfaces for such geometry.
  foliage!:(map:T.Texture,patch?:Patch)=>T.MeshLambertMaterial
  timber!:(patch?:Patch)=>T.Material
  private view?:Parameters<Woods['update']>
  constructor(plan:Plan,gfx:Graphics,streamed=false){
    const tex=gfx.textures.canopy
    this.time=gfx.time
    this.foliage=(map,patch)=>{
      const leaves=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.43,side:T.DoubleSide,alphaToCoverage:true})
      leaves.shadowSide=T.DoubleSide
      // The patch needs a program of its own.
      if(patch)Object.assign(leaves,{defines:{OWN_LEAF:1}})
      const wind=plants(gfx,leaves,'tree-framework',this.layers)
      leaves.onBeforeCompile=(s,r)=>{
        s.uniforms.age=this.time
        s.uniforms.sitter=this.sitter
        s.uniforms.breeze=gfx.air.wind
        s.uniforms.nightLeaf=gfx.air.twilight
        s.uniforms.frost=gfx.air.snowpack
        if(!wind(s))s.vertexShader='uniform vec2 breeze;uniform float age;\n'+s.vertexShader.replace('#include <begin_vertex>',`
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
        patch?.(s)
        coat(s,r)
      }
      gfx.finishes?.track(leaves,'leaves')
      // Weather would otherwise change the program of these leaves at first sight.
      gfx.surfaceStage?.track(leaves,'leaves')
      return leaves
    }
    // Every stem, root and branch uses bark. Leave the unrelated building
    // finishes out of this program while keeping the same weather and light.
    this.timber=patch=>{
      const wood=gfx.material('bark'),shade=wood.onBeforeCompile
      wood.onBeforeCompile=(s,r)=>{
        shade.call(wood,s,r)
        s.uniforms.sitter=this.sitter
        s.vertexShader='attribute float bough;varying float slim;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          slim=max(bough,step(length(instanceMatrix[0].xyz),${(youngWidth+.0001).toFixed(4)}));`)
        s.fragmentShader='uniform vec4 sitter;varying float slim;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',sightline(true))
        patch?.(s)
        coat(s,r,true)
      }
      if(patch){
        const key=wood.customProgramCacheKey
        wood.customProgramCacheKey=()=>'own-'+key.call(wood)
      }
      return wood
    }
    const leaves=this.foliage(tex),wood=this.timber()
    const stand=(type:number,variant:number,lod:number,hazel=false)=>{
      const tree=specimen(type,variant,lod,hazel)
      const capacity=hazel?1:lod===0?128:lod===1?250:1296
      const bark=new T.InstancedMesh(tree.wood,wood,capacity)
      const crown=new T.InstancedMesh(tree.leaf,leaves,capacity)
      // Allow the full crown sway at the maximum weather wind speed.
      clipInstances(bark)
      clipInstances(crown,1.1)
      for(const mesh of [bark,crown]){
        mesh.frustumCulled=false;mesh.castShadow=lod<2;mesh.receiveShadow=true
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.count=0
      }
      this.group.add(bark,crown)
      return batch(bark,crown,capacity,spread(type))
    }
    for(let lod=0;lod<3;lod++){
      const tier:Stand[]=[]
      for(let type=0;type<3;type++)for(let variant=0;variant<2;variant++)tier.push(stand(type,variant,lod))
      this.layers.push(tier)
    }
    const retire=(e:Instance)=>{
      const {near}=e
      if(!near)return
      e.near=undefined
      const tier=this.layers[0],slot=tier.indexOf(near)
      tier.splice(slot,1)
      // Detail bindings include the batch number as well as the row.
      for(let i=slot;i<tier.length;i++)tier[i].slots.length=0
      for(const mesh of [near.bark,near.crown]){
        mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()
      }
    }
    const single=(own:Own)=>{
      // The renderer and each shadow pass can skip a lone tree by its bounds.
      const meshes=[[own.wood,own.bark],[own.leaf,own.leaves]].map(([g,m])=>new T.InstancedMesh(g as T.BufferGeometry,m as T.Material,1))
      for(const mesh of meshes){mesh.castShadow=mesh.receiveShadow=true;mesh.count=0}
      this.group.add(...meshes)
      return Object.assign(batch(meshes[0],meshes[1],1,own.radius),{own})
    }
    const place=(e:Instance,own?:Own)=>{
      // Isolate the two close-up edits from trees sharing these meshes.
      const {x,z,type,variant}=e,hazel=(x===1074&&z===-643.57)||(x===1066.89&&z===-658.98)
      e.near=own?single(own):hazel?stand(type,variant,0,true):undefined
      if(e.near)this.layers[0].push(e.near)
    }
    this.bind=(e,own)=>{
      retire(e)
      place(e,own)
      // Show the change in the next frame, not at the next turn of the camera.
      if(this.view)this.update(...this.view)
    }
    const insert=(t:Tree,rnd:()=>number,row:number)=>{

      const [x,z,h,type]=t
      if(plan.nearEntrance(x,z,.55))return
      const colorSet=type===2?needles:rnd()<.048?autumn:greens
      const col=new T.Color(colorSet[Math.floor(rnd()*colorSet.length)]).multiplyScalar(1.04+rnd()*.32)
      const {sx,sz,angle}=canopy(t),turn=rnd()*tau
      const variant=rnd()<.5?0:1
      if(cleared(x,z))return
      const item:Instance={row,x,z,h,type,sx,sz,y:plan.terrain.at(x,z),turn:angle??turn,variant,col}
      place(item,this.adopt?.(item))
      this.grid.add(item,x,z)
      if(!streamed)return
      const list=this.grid.at(x,z)!
      if(list.length>1&&list[list.length-2].row>row){
        list.pop()
        list.splice(afterRow(list,row,t=>t.row),0,item)
      }
      return ()=>{
        const at=list.indexOf(item)
        if(at<0)return
        list.splice(at,1)
        if(!list.length)this.grid.cells.delete(this.grid.key(x,z))
        retire(item)
      }
    }
    this.attach=(t,offset,row)=>insert(t,random(51071+Math.imul(offset,0x6D2B79F5)),row)??(()=>{})
    if(!streamed){
      const rnd=random(51071)
      plan.data.trees.forEach((t,i)=>insert(t,rnd,i))
    }
  }
  // Keep the player in view at the given strength, 0 to 1.
  reveal(head:T.Object3D,amount:number){
    const v=this.sitter.value
    if(amount>0){head.getWorldPosition(pos);v.set(pos.x,pos.y,pos.z,amount)}
    else v.w=0
  }
  update(x:number,z:number,camera:T.PerspectiveCamera){
    this.view=[x,z,camera]
    const forward=new T.Vector3()
    camera.getWorldDirection(forward)
    const look=Math.atan2(forward.x,forward.z), angle=Math.min(1.58,Math.atan(Math.tan(camera.fov*pi/360)*camera.aspect)+.24)
    for(const t of this.layers)for(const a of t){a.index=0;a.changed=false}
    const [near,middle]=graphicsDetail().trees
    for(const e of this.grid.around(x,z,450)){
      const dx=e.x-x,dz=e.z-z,d=dx*dx+dz*dz
      const bound=this.detailAt?.(e.x,e.z)
      if(!bound&&d>440**2)continue
      if(!bound&&d>52**2&&Math.cos(Math.atan2(dx,dz)-look)<Math.cos(angle))continue
      const lod=bound||d<near**2?0:d<middle**2?1:2
      let a=e.near&&(lod===0||e.near.own)?e.near:this.layers[lod][2*e.type+e.variant]
      if(bound&&a.index>=a.capacity){
        while(a.index>=a.capacity){
          if(!a.overflow){
            const copy=(mesh:T.InstancedMesh)=>{
              // Overflow crowns have a different instance order and need their own flow attribute.
              const out=new T.InstancedMesh(mesh===a.crown?mesh.geometry.clone().deleteAttribute('plantWind'):mesh.geometry,mesh.material,a.capacity)
              out.frustumCulled=false;out.castShadow=out.receiveShadow=true
              this.group.add(out)
              return out
            }
            a.overflow=batch(copy(a.bark),copy(a.crown),a.capacity,a.radius)
            this.layers[0].push(a.overflow)
          }
          a=a.overflow
        }
      }
      if(a.index>=a.capacity)continue
      const slot=a.index++
      if(this.detailAt&&lod===0)(a.rows??=[])[slot]=e.row
      // Placement and colour are fixed at insertion. Streaming a new tree
      // at the same survey row creates a different instance.
      if(a.slots[slot]===e)continue
      a.slots[slot]=e
      a.changed=true
      const factor=e.h*.1,{own}=a
      pos.set(e.x,own?e.y:e.y-.065,e.z);q.setFromAxisAngle(up,e.turn)
      if(own)scale.copy(own.scale)
      else scale.set(e.sx,factor,e.sz)
      mat.compose(pos,q,scale)
      a.bark.setMatrixAt(slot,mat)
      a.crown.setColorAt(slot,own?.col??e.col)
    }
    for(const tier of this.layers)for(const a of tier){
      // A renderer can miss a longer view. Republish newly exposed slots
      // even if their CPU transforms happen to be unchanged.
      a.slots.length=a.index
      for(const mesh of [a.bark,a.crown]){
        mesh.count=a.index;mesh.visible=a.index>0
      }
      if(a.changed){
        if(a.own)a.bark.boundingSphere=a.crown.boundingSphere=null
        publish(a.bark.instanceMatrix,a.index)
        publish(a.crown.instanceColor!,a.index)
      }
    }
  }
}
