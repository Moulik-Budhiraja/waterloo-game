import {example,add,point,snapshot,save} from '../placement-data/examples.mjs'
const owner='ladders-and-fire-escapes',family='access',files=example(owner,family)
add(files,'pse',{...snapshot,locator:'382735686 / sevenUpper / service screen',retrieved:'2026-12-29'},'survey',
 [{id:'screen',geometry:point([175.672901,-350.587951]),properties:{}}],1,
 {id:'pse-screen',variant:'plain',support:{kind:'absolute',y:38.7575},yaw:-2.645226,
 attributes:{parent:'382735686',level:'plant',status:'survey-only',upper:42.486}})
Object.assign(files.family.coverage[0],{gaps:['Engineering screen only. Other roofs unsurveyed.'],
 geometry:{type:'Polygon',coordinates:[[[174,-352],[177,-352],[177,-349],[174,-349],[174,-352]]]}})
delete files.city
save('.',owner,family,files)
