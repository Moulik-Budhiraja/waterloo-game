import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,Vector4,Color,type Material} from 'three'

export type Ink={box:Vector4,tile:Vector4}
export function layout(text:string,width:(ch:string)=>number,pictogram=false){
  if(!text.trim())throw Error('Missing printed identifier')
  const field=pictogram?166:212
  const measure=(s:string,size:number)=>[...s].reduce((w,c,i)=>w+(c===' '?10:width(c)*size+(i&&s[i-1]!==' '?2:0)),0)
  for(let size=32;size>=16;size--)if(measure(text,size)<=field)return [{text,size,y:3}]
  const cut=[...text].map((_,i)=>i).slice(1).sort((i,j)=>Number(text[j]===' ')-Number(text[i]===' ')||
    Math.abs(i-text.length/2)-Math.abs(j-text.length/2))
  for(const i of cut){
    const a=text.slice(0,i).trimEnd(),b=text.slice(i).trimStart()
    if(a&&b&&measure(a,20)<=field&&measure(b,20)<=field)return [{text:a,size:20,y:15},{text:b,size:20,y:-9}]
  }
  throw Error('Wider plate required for '+text)
}
export async function atlas(signal:AbortSignal){
  const fetchPart=async(suffix:string)=>{
    const result=await fetch('/assets/things/room-plates/glyphs.'+suffix,{signal})
    if(!result.ok)throw Error('Missing glyph '+suffix)
    return result
  }
  const bytes=new Uint8Array(await (await fetchPart('bin')).arrayBuffer())
  if(bytes.length!==512*512)throw Error('Invalid glyph atlas')
  const cells:Record<string,number[]>=await (await fetchPart('json')).json()
  function glyph(c:string){
    if(!Object.hasOwn(cells,c)||cells[c].length!==6||!cells[c].every(Number.isFinite))throw Error('Unknown plate glyph '+c)
    const [width,height,x,y,w,h]=cells[c]
    return {width,height,tile:new Vector4(x,y,w,h)}
  }
  const texture=new DataTexture(bytes,512,512,RedFormat)
  texture.magFilter=LinearFilter
  texture.generateMipmaps=true
  texture.minFilter=LinearMipmapLinearFilter
  function compose(header:string,number:string,pictogram=false){
    const ink:Ink[]=[]
    function row(text:string,size:number,y:number){
      let x=-106+(pictogram?46:0)
      for(const c of text){
        if(c===' '){x+=8;continue}
        const {width,height,tile}=glyph(c)
        const w=width*size,h=height*size
        if(x+w>106.001)throw Error('Print overflow '+text)
        ink.push({box:new Vector4(x,-y-h/2,w,h),tile})
        x+=w+2
      }
    }
    if(header)row(header,12,38)
    for(const line of layout(number,c=>glyph(c).width,pictogram))row(line.text,line.size,line.y)
    return ink
  }
  texture.needsUpdate=true
  return {texture,compose,glyph}
}

// Compose ink on the actual insert. Use a padded cell and clamp the sampled
// mip before its neighbours enter the filter. The material library shades
// the substrate first, then the print masks it before the light response.
export function imprint(m:Material,texture:DataTexture,ink:Ink[],combined=false){
  const previous=m.onBeforeCompile,key=m.customProgramCacheKey
  m.customProgramCacheKey=()=>key.call(m)+'-plate-'+ink.length+'-'+combined
  m.onBeforeCompile=(shader,renderer)=>{
    previous.call(m,shader,renderer)
    Object.assign(shader.uniforms,{plateAtlas:{value:texture},plateBox:{value:ink.map(i=>i.box)},
      plateCell:{value:ink.map(i=>i.tile)},plateIvory:{value:new Color(0xfffaf0)},plateBlue:{value:new Color(0x263548)}})
    shader.vertexShader='varying vec2 plateUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nplateUV=uv;')
    shader.fragmentShader=`varying vec2 plateUV;
      uniform sampler2D plateAtlas;
      uniform vec4 plateBox[${ink.length}],plateCell[${ink.length}];
      uniform vec3 plateIvory,plateBlue;
    `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec2 paper=(plateUV-.5)*vec2(232.,114.);
      float coverage=0.;
      for(int j=0;j<${ink.length};j++){
        vec2 p=(paper-plateBox[j].xy)/plateBox[j].zw;
        vec2 uv=plateCell[j].xy+p*plateCell[j].zw;
        float mip=clamp(log2(max(length(dFdx(uv)),length(dFdy(uv)))),0.,2.);
        if(all(greaterThanEqual(p,vec2(-.1)))&&all(lessThanEqual(p,vec2(1.1))))
          coverage=max(coverage,textureLod(plateAtlas,uv/512.,mip).r);
      }
      ${combined?'if(plateUV.x>=0.)diffuseColor.rgb=plateBlue;':''}
      float closeInk=1.-smoothstep(.9,2.2,length(fwidth(paper)));
      coverage=mix(coverage,smoothstep(.15,.85,coverage),closeInk);
      diffuseColor.rgb=mix(diffuseColor.rgb,plateIvory,coverage);
      #include <roughnessmap_fragment>`)
  }
}
