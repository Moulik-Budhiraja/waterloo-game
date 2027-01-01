// A release puts new map files under names that an open page already knows. They
// do not fit the map it has, and asking again cannot help. Compare the page, its
// map and its ground with what the server lists now.
async function replaced(version:string,plans?:Record<string,string>){
  const listed=async(url:string,differs:(text:string)=>boolean)=>{
    const r=await fetch(url+'?now='+Date.now(),{signal:AbortSignal.timeout(15000)})
    if(!r.ok||!differs(await r.text()))throw Error('Not replaced')
  }
  const build=document.getElementById('game-module')?.getAttribute('src')?.match(/main\.js\?v=\w+/)?.[0]
  // One that differs is enough, so a slow answer to another does not hold it up.
  return Promise.any([
    listed('/',page=>!!build&&!page.includes(build)),
    listed('/assets/things/world-streaming/start.json',text=>JSON.parse(text).version!==version),
    listed('/assets/things/ground-surfaces/manifest.json',text=>{
      const {pages}=JSON.parse(text)
      return !!plans&&Object.keys(plans).some(key=>pages[key]!==plans[key])
    })
  ]).then(()=>true,()=>false)
}
// Stands in front of whatever a failed map file reports to. `updated` is called once,
// when a release explains a failure. Every other failure goes on to the usual handler.
export function watchRelease(version:string,plans:()=>Record<string,string>|undefined,updated:()=>void){
  let found=false,asking:Promise<boolean>|undefined
  return (handle?:(error:unknown)=>void)=>async(error:unknown)=>{
    if(!found&&await(asking??=replaced(version,plans()).finally(()=>{asking=undefined}))&&!found){
      found=true
      updated()
    }
    if(found)console.warn(error)
    else handle?.(error)
  }
}
