// Inventory actual architecture submissions, without changing the live atlas or writing to source.
import {globSync,readFileSync} from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {local} from '../../../../src/geo.ts'
import {data,plan,ground,phys} from '../../../../tests/world.mjs'
import {Architecture} from '../../../../src/buildings.ts'
import {currentTenant} from '../../../../src/shops-plan.ts'
import {load} from '../../wishlist.mjs'

const atlas=JSON.parse(readFileSync('public/assets/signs.json','utf8'))
const layouts=plan.layouts.filter(l=>l.b.shop)
const group=items=>Object.fromEntries(Object.entries(Object.groupBy(items,x=>x)).map(([k,v])=>[k,v.length]))
const consumers=load().filter(i=>i.deps.includes('business-signage-family')).map(i=>i.id).sort()
console.log({date:data.date,shops:data.shops.length,names:new Set(data.shops.map(x=>x.name)).size,
  layouts:layouts.length,doors:layouts.reduce((n,l)=>n+l.doors.length,0),
  styles:group(layouts.map(l=>currentTenant(l.b)?.style??'other')),tiles:Object.keys(atlas).length,
  consumers:consumers.length,ids:consumers})
for(const near of [true,false]){
  const faces=[],notices=[]
  let target,layoutId
  const poster={sign(m,text,x,y,z,w,h,yaw=0,bg=0x182126,fg=0xfffcf3,style='plain',sub=''){
    target.push({id:layoutId,text,x,y,z,w,h,style,atlas:[text,bg,fg,style,sub].join('|') in atlas})
  }}
  const arch=new Architecture(plan,{poster,walls:new MeshBasicMaterial(),air:{}})
  for(const l of layouts){
    layoutId=l.b.id
    target=faces
    const {panels}=arch.make(l,near)
    target=notices
    for(const panel of panels)panel.notice?.({face(){},box(){}},poster)
    if(near&&l.b.id===2100280106){
      const e=l.edges.find(e=>e.door)
      const probes=[]
      for(const u of [-2.28,-1.72])for(const v of [.51,.99,1.89,2.79]){
        const [x,z]=local(e.x,e.z,e.yaw,u,v),y=ground.at(x,z)
        probes.push([u,v,+y.toFixed(4),ground.surface(x,z),phys.blocked(x,y+.2,z)])
      }
      let blocked=0
      const cover=[]
      for(let i=0;i<=56;i++)for(let j=0;j<=180;j++){
        const [x,z]=local(e.x,e.z,e.yaw,-2.28+i/100,.99+j/100)
        cover.push(ground.surface(x,z))
        if(phys.blocked(x,ground.at(x,z)+.2,z))blocked++
      }
      console.log({strip:group(cover),blocked})
      console.log({probes,base:l.b.base,height:l.b.h,edge:e,faces:faces.filter(f=>f.id===l.b.id)})
    }
  }
  const open=faces.filter(x=>x.text==='OPEN')
  console.log({near,faces:faces.length,byStyle:group(faces.map(x=>x.style)),open:open.length,
    openUnits:new Set(open.map(x=>x.id)).size,notices:notices.length,
    absent:[...faces,...notices].filter(x=>!x.atlas).map(x=>x.text)})
}

// Include direct imports, detached builders and QA selectors even when no retail face is requested.
const patterns={
  frontage:/\b(fuelSkin|forecourts|currentTenant|retailEntries|shopProps|surveyedFront|shopNotices|streetFront|streetReturnGlass|lesterFront|universityFront|universityRoof|northFacade|northReturn|cornerFacade|arcadeFacade|marketFront|stationFront|albertShopFront|lindenGlass|eastCover|lazeezNotices)\b/,
  architecture:/\bArchitecture\b|\barch\.(make|doors|live|update|viewCast)|\/buildings\.ts/,
  lettering:/signs\.(json|webp)|\bSigns\b|\bposters\.webp|\/(signage|city-marks|plaza-decals|plaza-signs|shop-art|shop-logos|shop-marks|shops-check|posters)\.mjs/,
  selection:/EYE OPENER CAFÉ|NOW TEA|Now Tea|2100280106|MANNA’S|\bshop106\b|\bLazeez hours\b/
}
const hits=new Map(Object.keys(patterns).map(key=>[key,[]]))
for(const path of globSync('{src,tools,tests}/**/*.{ts,mjs,js,py}').sort()){
  if(path.includes('/spec-business-signage-family/'))continue
  const source=readFileSync(path,'utf8')
  for(const [role,pattern] of Object.entries(patterns))if(pattern.test(source))hits.get(role).push(path)
}
for(const [role,files] of hits)console.log(role,files.length,files.join(' '))
