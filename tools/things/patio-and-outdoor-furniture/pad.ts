// Standalone capture fallback for machines without a supported full city build.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {catalogue,item,models} from '../../../src/things/patio-and-outdoor-furniture/catalogue.ts'
import {inspection} from '../../../src/things/patio-and-outdoor-furniture/inspection.ts'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92
renderer.setSize(1060,648);document.body.appendChild(renderer.domElement)
const scene=new T.Scene(),sun=new T.DirectionalLight(0xffedc9,2.7)
sun.position.set(-3,6,4);scene.add(sun,new T.HemisphereLight(0xeaf5ff,0xb6aea8,1.7))
const camera=new T.PerspectiveCamera(55,1060/648,.03,300),p=new T.Vector3(),chase={camera,yaw:0}
const loader=new GLTFLoader(),body=(await loader.loadAsync('/assets/student.glb')).scene
const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.018})
body.traverse(o=>{if(o instanceof T.Mesh)o.material=fabric})
const rows=await Promise.all(models.flatMap(n=>[0,1].map(async f=>(await fetch(`/assets/things/${item}/${n}-${f}/manifest.json`)).json())))
const defs=[...catalogue(rows).values()]
const qa=inspection(async()=>defs,new AbortController().signal,{group:body})
Object.assign(window,{walk:{scene,renderer,p,chase},patioQA:qa})
// Test shell only: dispatch Playwright keyboard edges to the isolated resolver.
for(const type of ['keydown','keyup'] as const)window.addEventListener(type,e=>{
 if(['KeyE','Space','KeyW'].includes(e.code))qa.key(e.code,e.type==='keydown',e.repeat)
})
