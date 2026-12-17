// Approach along the aisle, then turn towards the driver's door.
// Contact must remain possible for the entire time spent opening the car.
export class Approach {
  distance=0
  contact=0
  step(dt:number,unattended:boolean,clear:(u:number,v:number)=>boolean){
    if(!unattended){
      this.distance=this.contact=0
      return false
    }
    const next=Math.min(5,this.distance+dt*1.45)
    for(let d=this.distance;d<next;d+=.09){
      if(!clear(-1.41,d-5)){this.contact=0;return false}
    }
    if(!clear(-1.41,next-5)){this.contact=0;return false}
    this.distance=next
    if(next===5)this.contact+=dt
    return this.contact>=1.2
  }
}
