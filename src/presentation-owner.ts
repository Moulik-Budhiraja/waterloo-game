// Interpolated poses are temporary, but wearable choices belong to the walker.
const owners=new WeakMap<object,object>()
export function presentationOwner(pose:object){return owners.get(pose)??pose}
export function linkPresentation(pose:object,walker:object){owners.set(pose,walker)}
