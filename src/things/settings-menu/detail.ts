import type {Option} from '../../map-settings.ts'
import {details,type DetailKey} from '../../graphics-quality.ts'
import {literal,ref,type StaticKey,type TextService} from '../localized-text-system/index.ts'
import type {Display} from './display.ts'

type Shown=readonly {value:string,word?:StaticKey,percent?:number}[]
const auto='settings-menu.choice.auto',on='settings-menu.motion.on',off='settings-menu.motion.off'
const shares=(...all:number[]):Shown=>all.map(n=>({value:String(n),percent:n/100}))
const either:Shown=[{value:'on',word:on},{value:'off',word:off}]
type Line={key:DetailKey,choices:Shown,note?:StaticKey,still?:true,desk?:true,usual?:string}
// In the order of the screen. `still` marks what the paused picture cannot show
// and `desk` what a phone never varies. A row with a `usual` choice is the same
// in every quality, so it has nothing to follow.
const lines:readonly Line[]=[
  {key:'scene',choices:shares(50,67,75,85,100),note:'settings-menu.scene.note'},
  {key:'edges',choices:[{value:'light',word:'settings-menu.edges.light'},{value:'two',word:'settings-menu.edges.two'},{value:'four',word:'settings-menu.edges.four'}]},
  {key:'shadows',desk:true,choices:[{value:'low',word:'settings-menu.level.low'},{value:'medium',word:'settings-menu.level.medium'},
    {value:'high',word:'settings-menu.level.high'},{value:'highest',word:'settings-menu.level.highest'}]},
  {key:'shadow-rate',still:true,choices:[{value:'every',word:'settings-menu.shadow-rate.every'},{value:'second',word:'settings-menu.shadow-rate.second'},
    {value:'fourth',word:'settings-menu.shadow-rate.fourth'}],note:'settings-menu.shadow-rate.note'},
  {key:'contacts',usual:'on',choices:either,note:'settings-menu.contacts.note'},
  {key:'reflections',still:true,choices:[{value:'street',word:'settings-menu.reflections.street'},{value:'people',word:'settings-menu.reflections.people'}]},
  {key:'sunbeams',choices:either},
  {key:'bounce',choices:either,note:'settings-menu.bounce.note'},
  {key:'glare',usual:'on',choices:either},
  {key:'rain',choices:shares(25,50,75,100)},
  {key:'snow',choices:shares(25,50,75,100)},
  {key:'grass',usual:'full',choices:[{value:'none',word:'settings-menu.grass.none'},{value:'sparse',word:'settings-menu.grass.sparse'},{value:'full',word:'settings-menu.grass.full'}]},
  {key:'trees',usual:'normal',choices:[{value:'low',word:'settings-menu.level.low'},{value:'normal',word:'settings-menu.level.normal'}],note:'settings-menu.trees.note'},
  {key:'people',still:true,choices:[{value:'few',word:'settings-menu.people.few'},{value:'some',word:'settings-menu.people.some'},{value:'many',word:'settings-menu.people.many'}]},
  {key:'rooms',still:true,choices:[{value:'near',word:'settings-menu.rooms.near'},{value:'far',word:'settings-menu.rooms.far'}],note:'settings-menu.rooms.note'},
  {key:'pace',usual:'real',still:true,choices:[{value:'real',word:'settings-menu.pace.real'},{value:'smooth',word:'settings-menu.pace.smooth'}],note:'settings-menu.pace.note'}
]
export function detailOptions(text:TextService,host:Display):Option[]{
  return lines.filter(line=>!line.desk||!host.coarse).map((line,i):Option=>({
    id:'settings-menu.'+line.key,section:'graphics',order:20+i,type:'choice',default:line.usual??'auto',
    label:ref(`settings-menu.${line.key}.title`),preview:line.still?undefined:'world',
    choices:[...line.usual?[]:[{value:'auto',label:ref(auto)}],...line.choices.filter(c=>Object.hasOwn(details[line.key],c.value)&&!(host.coarse&&c.value==='four'))
      .map(({value,word,percent})=>({value,get label(){return word?ref(word):literal(text.format('percent',percent!))}}))],
    note:line.note?()=>ref(line.note!):undefined,
    apply:value=>host.setDetail(line.key,String(value))
  }))
}

export function limitOption(host:Display):Option{
  return {
    id:'settings-menu.frame-limit',section:'graphics',order:15,type:'choice',default:'none',label:ref('settings-menu.frame-limit.title'),
    choices:[{value:'none',label:ref('settings-menu.frame-limit.none')},...['60','30','20'].map(value=>({value,label:literal(value)}))],
    note:()=>ref('settings-menu.frame-limit.note'),
    apply:value=>host.setLimit(value==='none'?0:Number(value))
  }
}

// How the finished picture is shown. The browser does this after the game has
// drawn, on both the scene and the copy of it in Settings.
type Look={brightness:number,contrast:number,colour:number,filter:Filter}
const filters=['none','protan','deutan','tritan','grey'] as const
type Filter=typeof filters[number]
type Matrix=readonly number[]
// What each kind of colour vision keeps of linear light (Machado, 2009), and
// where the lost part is moved so that it can still be told apart.
const kept:Readonly<Record<'protan'|'deutan'|'tritan',Matrix>>={
  protan:[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998],
  deutan:[.367322,.860646,-.227968,.280085,.672501,.047413,-.01182,.04294,.968881],
  tritan:[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.3039]
}
const moved:Readonly<Record<keyof typeof kept,Matrix>>={
  protan:[0,0,0,.7,1,0,.7,0,1],deutan:[0,0,0,.7,1,0,.7,0,1],tritan:[1,0,.7,0,1,.7,0,0,0]
}
export function correction(kind:keyof typeof kept):number[]{
  const lost=kept[kind].map((v,i)=>+(i%4===0)-v),shift=moved[kind]
  return lost.map((_,i)=>{
    const row=Math.floor(i/3),column=i%3
    return +(i%4===0)+[0,1,2].reduce((sum,k)=>sum+shift[row*3+k]*lost[k*3+column],0)
  })
}
export function pictureStyle({brightness,contrast,colour,filter}:Look){
  const parts=[brightness!==1&&`brightness(${brightness})`,contrast!==1&&`contrast(${contrast})`,colour!==1&&`saturate(${colour})`,
    filter==='grey'?'grayscale(1)':filter!=='none'&&`url(#settings-${filter})`].filter(Boolean)
  return parts.length?`#scene,#settings-world-view{filter:${parts.join(' ')}}`:''
}
export function pictureOptions(text:TextService,undo:(fn:()=>void)=>void){
  const look:Look={brightness:1,contrast:1,colour:1,filter:'none'}
  let sheet:HTMLStyleElement|undefined,shapes:SVGSVGElement|undefined
  function draw(){
    const style=pictureStyle(look)
    if(!style&&!sheet)return
    if(!sheet){sheet=document.createElement('style');document.head.append(sheet)}
    const {filter}=look
    shapes?.remove();shapes=undefined
    if(filter!=='none'&&filter!=='grey'){
      const make=(name:string,values:Record<string,string>)=>{
        const node=document.createElementNS('http://www.w3.org/2000/svg',name)
        for(const [key,value] of Object.entries(values))node.setAttribute(key,value)
        return node
      }
      const m=correction(filter),values=[0,3,6].map(i=>[...m.slice(i,i+3),0,0].join(' ')).join(' ')+' 0 0 0 1 0'
      shapes=make('svg',{width:'0',height:'0','aria-hidden':'true',style:'position:absolute'}) as SVGSVGElement
      const shape=make('filter',{id:'settings-'+filter,'color-interpolation-filters':'linearRGB',x:'0',y:'0',width:'100%',height:'100%'})
      shape.append(make('feColorMatrix',{type:'matrix',values}))
      shapes.append(shape);document.body.append(shapes)
    }
    sheet.textContent=style
  }
  undo(()=>{sheet?.remove();shapes?.remove();sheet=shapes=undefined})
  const level=(key:'brightness'|'contrast'|'colour',order:number,min:number,max:number):Option=>({
    id:'settings-menu.'+key,section:'graphics',order,type:'range',min,max,step:.1,default:1,label:ref(`settings-menu.${key}.title`),
    preview:'world',format:value=>text.format('percent',value),
    apply(value){look[key]=Math.round(Number(value)*10)/10;draw()}
  })
  return [level('brightness',60,.5,1.5),level('contrast',61,.5,1.5),level('colour',62,0,2),{
    id:'settings-menu.colour-filter',section:'graphics',order:63,type:'choice',default:'none',label:ref('settings-menu.colour-filter.title'),
    choices:filters.map(value=>({value,label:ref(`settings-menu.colour-filter.${value}`)})),
    preview:'world',note:()=>ref('settings-menu.colour-filter.note'),
    apply(value){look.filter=value as Filter;draw()}
  }] satisfies Option[]
}
