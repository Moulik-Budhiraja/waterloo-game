import {mlPlate,mlLocal,mlPoint,mlLower,mlSteps,mlTop,mlCourt,mlBase,mlYaw} from '../src/languages-plan.ts'
import {clamp,smooth} from '../src/geo.ts'
export function languagesMap(blocks,streets,areas){
  const ml=blocks.find(b=>b.ref==='ML')
  ml.survey=ml.p
  ml.p=mlPlate(1).map(p=>mlPoint(...p))
  ml.entries=mlLower.map(([u,v])=>mlPoint(u,v))
  ml.entries.push(mlPoint(-.96,32.934))
  const {left,right,start,end}=mlSteps
  const xy=(u,v)=>mlPoint(u,v).map(t=>Math.round(100*t)/100)
  // Replace the stair centreline drawn over the porch. The changing
  // ground datum occurs beyond the canopy, not at the door.
  const close=(p,u,v)=>{const [x,z]=mlLocal(...p);return Math.hypot(u-x,v-z)<.79}
  for(const w of streets){
    if(w.type==='steps'&&w.p.some(p=>close(p,.2,33.7))){
      w.p=[xy(-.317,start),xy(-.317,end)]
      w.w=right-left
    }else if(w.type==='foot'){
      w.p=w.p.map(p=>close(p,.2,37.8)?xy(-.317,end):close(p,-30.9,23.7)?xy(-30.22,24.497):
        close(p,-4.2,12.9)?xy(-5.749,13.212):close(p,4.6,13.1)?xy(3.829,13.212):
        close(p,16,14)?xy(18.126,16.104):p)
    }
  }
  areas.push({type:'paved',surface:'concrete',p:[[left,33],[right,33],[right,end+.16],[left,end+.16]].map(p=>xy(...p))})
  areas.push({type:'paved',surveyed:true,surface:'paving_stones',p:[[-5.96,40.874],[4.02,40.89],[7.131,44.482],[6.27,45.34],[8.27,48.216],[3.372,53.352],[-3.977,53.357],[-4.756,47.817],[-6.718,47.61]].map(p=>xy(...p))})
  streets.push({type:'foot',surface:'concrete',w:1.947,p:[xy(-20.023,16.1),xy(-20.023,12.37),xy(-17.12,11.2)]})
}
export function languagesGrade(field,ix,trees){
  // Preserve the berm below the first-floor ribbon windows. Laser heights
  // under the porch are deliberately lower than the independent deck.
  for(let i=-66;i<=-11;i++)for(let j=28;j<=87;j++){
    const [x,z]=mlLocal(i*2,j*2)
    const k=ix(i,j)
    if(Math.abs(x+.96)<11&&z>31&&z<48){
      const force=smooth(10,4.11,Math.abs(x+.96))*smooth(47,43,z)*smooth(31,33,z)
      const y=mlCourt-.033-.265*clamp(39.07-z,0,5.256)
      field[k]+=(y-field[k])*force
    }
    if(z>8.7&&z<20&&x> -26&&x<23){
      const f=smooth(4.2,1.1,Math.abs(z-13.617))*smooth(25,20,Math.abs(x+.9))
      field[k]+=(mlBase-.061-field[k])*f
    }
  }
  for(let j=trees.length-1;j>=0;j--){
    const [x,z]=mlLocal(trees[j][0],trees[j][1])
    if(z>32.621&&z<44.87&&x> -5.18&&x<10.45)trees.splice(j,1)
  }
}
