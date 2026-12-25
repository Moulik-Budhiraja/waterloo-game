import {Group,Vector3,type Object3D} from 'three'
// Existing GLB rods from tools/cycle-models.py. Turn around the steering
// tube, leaving the wheel's own local X axis free for spoke rotation.
export function fork(model:Object3D){
 const pivot=new Group()
 pivot.position.set(0,1.03,-.39)
 const rods=[37,40,78,81,...Array.from({length:12},(_,i)=>66+i)]
 for(const name of ['bikeFront','bikeLight','Cone','bikeBag',...rods.map(i=>'Cylinder0'+i)]){
  const part=model.getObjectByName(name)!
  if(!part)continue
  part.position.sub(pivot.position)
  pivot.add(part)
 }
 model.add(pivot)
 return pivot
}
export function grip(hand:Vector3,angle:number){
 const pivot=new Vector3(0,1.03,-.39)
 return hand.sub(pivot).applyAxisAngle(new Vector3(0,1,0),angle).add(pivot)
}
