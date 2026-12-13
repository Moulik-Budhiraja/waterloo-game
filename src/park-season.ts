import type {Air} from './horizon.ts'

// Waterloo civil time follows the visitor's in-game sky settings. The
// buttons are available year-round for a short manual demonstration.
type Local=Air['localDate']
export const spraySeason=(date?:Local)=>!date||date.month>=5&&date.month<=9

export function splashHours(date?:Local){
  if(!date)return true
  const {year,month,day,hour}=date
  if(hour<10||hour>=19||month<6||month>9)return false
  if(month<9)return true
  const weekday=new Date(Date.UTC(year,8,1)).getUTCDay()
  return day<=1+(8-weekday)%7
}
