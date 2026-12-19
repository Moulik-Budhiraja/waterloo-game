// This descriptor is injected into the isolated catalogue only.
export default {
  id:'probe-ui',requires:['ui-framework'],
  setup(ctx){
    const ui=ctx.get('ui-framework'),inputs=[]
    let resolve,reject
    const register=()=>ui.register(ctx.id,{id:'offer',kind:'prompt',slot:'action',capture:'controls',title:'Elevator',
      command(e){inputs.push(e);return new Promise((yes,no)=>{resolve=yes;reject=no})}})
    let remove=register()
    // Retain each layer while toggling opacity so Chrome does not rerasterize antialiased edges.
    for(const id of ["hud","place","credit","crosshair","lift","overlay"])document.getElementById(id).style.willChange="opacity"
    window.fixture={inputs,finish(error){if(error)reject(error);else resolve()},
      remove(){remove()},restart(){remove();remove=register()},
      present(revision){return ui.present(ctx.id,'offer',{title:'Elevator',revision})},
      dismiss(){return ui.dismiss(ctx.id,'offer')},
      hide(value){
        for(const id of ['hud','place','credit','crosshair','lift','overlay'])
          document.getElementById(id).style.opacity=value?'0':''
      }}
    ctx.onCleanup(()=>{remove();delete window.fixture})
    return {}
  }
}
