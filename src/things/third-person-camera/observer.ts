import type {Chase} from '../../camera.ts'

type Subject={group:{visible:boolean},model:{visible:boolean}}
type View=Pick<Chase,'ordinary'|'visible'|'reason'>

// An eye-level camera hides the student's own head and body. That decision
// belongs only to that lens. A vehicle or activity hiding the group wins.
export function observerVisible(actor:Subject,view:View){
  return actor.group.visible&&(actor.model.visible||view.ordinary&&!view.visible&&view.reason==='eye')
}

export function observerDraw<T>(actor:Subject,view:View,draw:()=>T){
  const previous=actor.model.visible
  actor.model.visible=observerVisible(actor,view)
  try{return draw()}finally{actor.model.visible=previous}
}
