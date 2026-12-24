// When a tyre starts and stops skidding. `slip` is the value the vehicle
// handling spec defines: 1 is the peak of the tyre and 1.2 is a skid.
export const dt=1/120
const start=1.2,stop=1,samples=3,quiet=Math.round(.1/dt)

export function createSkid(){
  let above=0,below=0,active=false
  return {
    get active(){return active},
    // One call per solver step. Undefined means the wheel is off the ground.
    step(slip:number|undefined):'skid-start'|'skid-end'|undefined{
      if(!active){
        above=slip!==undefined&&slip>start?above+1:0
        if(above<samples)return
        active=true;above=below=0
        return 'skid-start'
      }
      below=slip!==undefined&&slip<stop?below+1:0
      if(slip!==undefined&&below<quiet)return
      active=false;below=0
      return 'skid-end'
    }
  }
}
