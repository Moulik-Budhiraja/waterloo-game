// This descriptor is injected into the isolated catalogue only.
export default {
  id:'probe-ui',requires:['ui-framework'],
  setup(ctx){
    const ui=ctx.get('ui-framework'),inputs=[]
    let resolve,reject,off
    const def={id:'levels',kind:'menu',slot:'menu',capture:'blocking',title:'Dana Porter Library',initial:'2',
      command(e){inputs.push(e);return new Promise((yes,no)=>{resolve=yes;reject=no})}}
    const menu=(revision,skip=[])=>{
      off??=ui.register(ctx.id,def)
      return ui.present(ctx.id,'levels',{revision,title:revision===2?'Dana Porter Library Dana Porter Library':'Dana Porter Library',
        text:skip.length===8?'No floors available':'Select floor',selected:'2',
        items:fixture.labels.filter(id=>!skip.includes(id)).map(id=>({id,label:id,icon:'missing',disabled:id==='3'?'Unavailable':undefined}))})
    }
    ctx.onCleanup(()=>off?.())
    const register=()=>ui.register(ctx.id,{id:'offer',kind:'prompt',slot:'action',capture:'controls',title:'Elevator',
      command(e){inputs.push(e);return new Promise((yes,no)=>{resolve=yes;reject=no})}})
    let remove=register()
    // Retain each layer while toggling opacity so Chrome does not rerasterize antialiased edges.
    for(const id of ["phonePanel","hud","place","credit","crosshair","lift","overlay"])document.getElementById(id).style.willChange="opacity"
    window.fixture={inputs,ui,menu,duplicate:()=>ui.register(ctx.id,def),unmount(){off?.();off=undefined},finish(error){if(error)reject(error);else resolve()},
      remove(){remove()},restart(){remove();remove=register()},
      present(revision){return ui.present(ctx.id,'offer',{title:'Elevator',revision})},
      dismiss(){return ui.dismiss(ctx.id,'offer')},
      hide(value){
        for(const n of document.querySelectorAll('.ui-menu'))n.style.opacity=value?'0':''
        for(const id of ['phonePanel','hud','place','credit','crosshair','lift','overlay'])
          document.getElementById(id).style.opacity=value?'0':''
      }}
    ctx.onCleanup(()=>{remove();delete window.fixture})
    return {}
  }
}
