import {formatTime} from '../../weather.ts'

export type Locale='en-CA'|'fr-CA'
export const profiles=['count','ordinal','decimal','fixed0','fixed1','fixed2','fixed3','percent','litres','gigabytes',
  'cents','price','instant','day','civil','minute','phone'] as const
export type Profile=typeof profiles[number]
export type Value<P>=P extends 'civil'?string:number

export function supported(locale:Locale){
  try{
    return Intl.NumberFormat.supportedLocalesOf(locale).length===1&&Intl.DateTimeFormat.supportedLocalesOf(locale).length===1&&
      Intl.PluralRules.supportedLocalesOf(locale).length===1
  }catch{return false}
}

export function formats(locale:Locale){
  const numbers=new Map<Profile,Intl.NumberFormat>(),dates=new Map<Profile,Intl.DateTimeFormat>()
  const rules=new Map<Profile,Intl.PluralRules>()
  function digits(profile:Profile){
    const fixed=profile.startsWith('fixed')?Number(profile.slice(-1)):0
    return {minimumFractionDigits:fixed,maximumFractionDigits:['decimal','percent','litres','gigabytes'].includes(profile)?2:fixed}
  }
  function number(p:Profile){
    let f=numbers.get(p)
    if(!f){
      const style:Intl.NumberFormatOptions=p==='cents'||p==='price'?{style:'currency',currency:'CAD',minimumFractionDigits:2,maximumFractionDigits:2}:
        p==='percent'?{style:'percent',...digits(p)}:p==='litres'||p==='gigabytes'?
          {style:'unit',unit:p==='litres'?'liter':'gigabyte',...digits(p)}:digits(p)
      f=new Intl.NumberFormat(locale,{...style,notation:'standard',numberingSystem:'latn',useGrouping:true})
      numbers.set(p,f)
    }
    return f
  }
  function plural(p:'count'|'decimal'|'ordinal',value:number){
    if(!Number.isFinite(value)||value<0||p!=='decimal'&&!Number.isSafeInteger(value))throw RangeError('Invalid quantity')
    let rule=rules.get(p)
    if(!rule){
      rule=new Intl.PluralRules(locale,{type:p==='ordinal'?'ordinal':'cardinal',...digits(p)})
      rules.set(p,rule)
    }
    return rule.select(value)
  }
  function format<P extends Profile>(p:P,value:Value<P>):string{
    if(!profiles.includes(p))throw Error('Unknown format')
    if(p==='civil'||p==='instant'||p==='day'){
      let t:number
      if(p==='civil'){
        if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<'2000-01-01')throw RangeError('Invalid date')
        t=Date.parse(value+'T12:00:00Z')
        if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==value)throw RangeError('Invalid day')
      }else{
        if(typeof value!=='number'||!Number.isSafeInteger(value)||value<946702800000||value>253402318799999)throw RangeError('Invalid instant')
        t=value
      }
      let f=dates.get(p)
      if(!f){
        f=new Intl.DateTimeFormat(locale,{...p==='day'?{month:'short',day:'numeric'}:{dateStyle:'long'},
          timeZone:p==='civil'?'UTC':'America/Toronto',calendar:'gregory',numberingSystem:'latn'})
        dates.set(p,f)
      }
      // French writes only the first of the month as an ordinal: « 1er janvier ».
      return locale==='fr-CA'?f.format(t).replace(/^1(?=\s)/,'1er'):f.format(t)
    }
    if(typeof value!=='number'||!Number.isFinite(value))throw RangeError('Invalid number')
    const n=value||0
    if(p==='minute'||p==='phone'){
      if(n<0||n>=1440)throw RangeError('Invalid minute')
      const hour=Math.floor(n/60),minute=String(Math.floor(n%60)).padStart(2,'0')
      return p==='phone'?String(hour).padStart(2,'0')+':'+minute:locale==='en-CA'?formatTime(n):hour+' h '+minute
    }
    if(p==='cents'||p==='price'){
      if(!Number.isSafeInteger(n))throw RangeError('Invalid cents')
      // Let Intl place the sign (including -0), groups and symbol. Never round a large balance through dollars.
      const remainder=Math.abs(n%100),whole=(n<0?-1:1)*((Math.abs(n)-remainder)/100)
      const compact=p==='price'&&!remainder
      return number(p).formatToParts(whole).map(({type,value})=>
        type==='fraction'?compact?'':String(remainder).padStart(2,'0'):type==='decimal'&&compact?'':value).join('')
    }
    if((p==='count'||p==='ordinal')&&(!Number.isSafeInteger(n)||n<0))throw RangeError('Invalid count')
    return number(p).format(n)
  }
  return {format,plural}
}
