// Survey in the common SJU frame. The architectural photos are shifted
// vertically. Fit on the full virtual sensor, then crop the top 846 and
// 691 rows respectively. Tuples are [east, elevation, south, u, v].
import {fitPose} from './survey/pose.mjs'
import {sjWorld,sjLocal,sjYaw,sjOrigin,sjSurvey} from '../src/west-jerome-plan.ts'
import {sjSkin} from '../src/west-jerome-skin.ts'
import {Batch} from '../src/mesh.ts'

export const academicPhoto={
  source:'https://rjcca.b-cdn.net/uploads/projects/630/resized/1920x1080/TOR_108788_N10.jpg',
  width:1600,height:1290,crop:846,
  points:[[33.174,13.475,-72.646,338,207],[33.174,13.475,-39.453,190,446],
    [22.363,13.475,-72.646,694,284],[10.612,10.662,-72.593,964,415],
    [-6.819,10.662,-72.593,1227,455],[10.612,1.693,-72.593,964,658],
    [16.75,1.693,-70.016,796,662],[33.174,4.69,-72.646,333,545]],
  heldOut:[[-6.819,1.666,-72.593,1232,653],[10.438,12.486,-70.071,930,388],
    [33.174,4.69,-39.453,189,604],[22.363,4.69,-72.646,694,563],
    [32.31,1.693,-70.01,352,659]]
}
export const courtPhoto={
  source:'https://uwaterloo.ca/continuous-improvement/sites/default/files/uploads/images/sju_image.jpg',
  width:1200,height:1050,crop:691,
  points:[[-44.298,24.978,3.126,170,270],[-73.354,24.978,3.126,555,316],
    [-73.354,24.978,-21.037,656,123],[-102.544,24.978,-21.037,1082,219],
    [-44.298,6.403,3.126,174,514],[-73.354,6.403,3.126,555,519],
    [-73.354,6.403,-21.037,656,489],[-102.544,6.403,-21.037,1082,500]],
  heldOut:[[-51.986,7.931,-19.872,148,454],[-44.298,3.074,3.126,174,566],
    [-73.354,3.074,3.126,555,566],[-102.544,3.074,-21.037,1082,566],
    [-70.712,24.978,3.126,523,313],[-70.712,6.403,3.126,524,517]]
}
export function jeromeCamera(photo){
  const {eye,yaw,pitch,roll,focal,width,height,rms,heldRms}=fitPose(photo)
  const [x,z]=sjWorld(eye[0],eye[2])
  return {rms,heldRms,pose:{eye:[x,eye[1],z],yaw:yaw+sjYaw,pitch,roll,focal,width,height}}
}

// Independent median heights in one-metre laser cells. Include the
// loading and plant lofts rather than testing only large flat decks.
const samples={
  SWH:[[-40.5,9.5,8.9],[-35.5,5.5,8.42],[-30.5,7.5,8.65],[-26.5,3.5,8.15],[-26.5,-2.5,5.9],[-24.5,-1.5,5.96],[-22.5,-2.5,8.25],[-20.5,-.5,8.49],[-17.5,.5,8.86]],
  SJ1:[[-1.5,49.5,7.16],[.5,41.5,7.15],[3.5,42.5,7.16],[17.5,75.5,11.19],[5.5,39.5,11.16],[18.5,67.5,11.18],[22.5,63.5,11.19],[15.5,40.5,11.18],[52,75,5.19],[62,66,5.14]],
  LOU:[[60.5,40.5,3.55],[69.5,48.5,5.28],[68.5,38.5,6.28],[65.5,24.5,5.71],[74.5,42.5,5.8],[73.5,30.5,5.98],[78.5,33.5,5.16],[75.5,26.5,5.68]],
  SJ2:[[-9.5,-42.5,8.47],[-8.5,-55.5,8.35],[-1.5,-47.5,10.06],[-5.5,-66.5,10.13],[-1.5,-61.5,10.04],[8.5,-42.5,10.11],[6.5,-53.5,10.07],[4.5,-65.5,10],[6.5,-65.5,10.06],[14.5,-52.5,11.93],[32.8,-69,13.52],[30,-46,12.81]],
  RSH:[[-39.5,43.5,6.6],[-27.5,51.5,7.75],[-18.5,41.5,12.14],[-11.5,40.5,12.1],[-90.5,-4.5,24.43],[-88.5,-11.5,24.38],[-79.5,2.5,25.94],[-80.5,-6.5,24.35],[-71.5,11.5,28.95]],
  DLR:[[29.5,12.5,4.63],[37.5,8.5,4.61],[33.5,-9.5,4.64],[30.5,-20.5,4.62],[43.5,-5.5,6.01],[38.5,-29.5,4.71],[45.5,-26.5,4.54],[42.5,-34.5,4.57]],
  JRF:[[40.5,15.5,10.11],[46.5,12.5,10.45],[51.5,10.5,10.66],[55.5,4.5,10.2],[63.5,11.5,10.54],[70.5,14.5,10.19],[72.5,5.5,10.3],[80.5,12.5,10.44]]
}
export function jeromeSurvey(layout,gfx){
  const {p,ref}=sjSurvey[layout.b.id]
  return {outline:p,origin:sjOrigin,angle:sjYaw,local:sjLocal,
    build:(m,n)=>sjSkin(m,new Batch(),layout,gfx,n),
    controls:samples[ref].map(([x,z,h])=>[...sjWorld(x,z),h])}
}
