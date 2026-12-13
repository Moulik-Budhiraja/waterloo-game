type Board={paper:string,colour:string,accent?:string,items:string[][],type?:'tea'|'burger'}
const cream='#fff4dd',coal='#241f1e',chilli='#c82f27'
const sides=['Sides','Fries','Onion rings','Poutine','Garden salad','Soft drinks']
const wok=['Noodles','Chicken lo mein','Beef chow mein','Rice noodles','Wonton noodles','Fried noodles']
const rice=['Rice','BBQ pork','Chicken','Beef brisket','Egg fried rice','Vegetables']
const tea=['Milk tea','Black tea','Jasmine','Oolong','Brown sugar','Taro']
const green=['Fruit tea','Mango','Peach','Strawberry','Lemon','Passion fruit']
const burgers=['Burgers','Classic','Cheeseburger','Double','Onion','Bacon']
const wraps=['Wraps','Chicken','Beef','Lamb','Mixed','Falafel']
export const dishBoards:Record<string,Board>={
  'Mom’s Pan-Fried Bun':{paper:cream,colour:coal,accent:'#cc3215',items:[
    ['Pan-fried buns','Pork','Beef','Mixed vegetables','Shrimp','Pork and cabbage'],
    ['Dumplings','Pork and chives','Beef and onion','Pork and corn','Chilli oil','Wonton soup'],wok]},
  'HERO TEA':{paper:'#fffaf2',colour:coal,accent:'#e24313',type:'tea',items:[tea,green,
    ['Fresh tea','Jasmine','Oolong','Peach oolong','Black tea','Cheese foam']]},
  'Baba Grill':{paper:'#241f1d',colour:cream,accent:'#d44025',items:[
    ['Chicken grill','Half chicken','Quarter chicken','Spicy chicken','Chicken rice','Chicken wings'],wraps,sides]},
  'Fresh Burrito':{paper:'#222b23',colour:cream,accent:'#91ae2c',items:[
    ['Burritos','Chicken adobo','Steak','Pulled pork','Bean','Veggie'],
    ['Bowls','Chicken','Beef','Carnitas','Black bean','Guacamole'],
    ['Tacos','Chicken','Ground beef','Fish','Bean','Street corn']]},
  'Slap Burgers':{type:'burger',paper:'#eafffa',colour:coal,accent:'#197c7a',items:[burgers,
    ['Chicken','Crispy chicken','Spicy chicken','Tenders','Nuggets','Chicken burger'],sides]},
  'DINE STINATION':{paper:'#221f1c',colour:cream,accent:'#c97032',items:[rice,wok,
    ['House specials','Spicy fish','Crispy pork','Mapo tofu','Sliced beef','Sichuan chicken']]},
  'Yunshang Rice Noodle':{paper:'#fff9ed',colour:coal,accent:chilli,items:[
    ['Rice noodles','Chicken broth','Tomato broth','Spicy broth','Beef slices','Fish fillet'],
    ['Braised chicken','Original','Mild','Spicy','Extra spicy','Braised tofu']]},
  'HOU KEE':{paper:'#f8eacc',colour:coal,accent:chilli,items:[
    ['Longjiang rice','Pork hock','Braised pork','Roast duck','Pork belly','Soy chicken'],rice,wok]},
  'Fantastic! WOK':{paper:'#fff1d6',colour:coal,accent:chilli,items:[rice,wok,
    ['BBQ','Roast duck','BBQ pork','Soy sauce chicken','Roast pork','Combination'],
    ['Specials','Congee','Egg noodles','Beef and broccoli','BBQ pork rice','Vegetables']]}
}
export const menuBoards=(title:string,n:number)=>Array.from({length:n},(_,i)=>title+' menu '+i)
