import {local,type Pt} from './geo.ts'
import type {Room} from './room.ts'

type Spread=[heading:string,at:Pt,place:string,copy:string]
export type Guide={title:string,colour:string,pages:Spread[]}

// Original pocket walks. Maps are drawn from the same surveyed streets
// and building footprints the player can walk around.
export const guides:Guide[]=[
  {title:'The campus in plan',colour:'#196056',pages:[
    ['An outdoor room',[47.87,52.42],'Arts Quad','Look past the black letters. The low walls make a room with no roof. Which side gets the most foot traffic? Try it as a place to sit.'],
    ['A change of level',[-8,58],'Dana Porter Library','The long way in is on the east. Follow the rail around the corner, then count the stairs that reach the very same landing.'],
    ['Across the gap',[146,-235],'Engineering 5 bridge','At the east edge of campus, look up before you cross. A second route joins the buildings overhead. Which one gives the longer view?']
  ]},
  {title:'Reading a map',colour:'#9a482f',pages:[
    ['Follow the water',[-217,-25.8],'Laurel Creek','A creek is a good first mark on a blank map. Find a bridge. Which paths keep close to the bank, and which only come here to cross?'],
    ['Look for the bend',[125,-42],'Coutts Lecture Hall','A curve on a map can tell you what happens indoors. Here the outside wall wraps around the backs of rows of seats.'],
    ['The longest lines',[62,-368],'University of Waterloo Station','The paired lines near the platform run straight past the fine grain of the footpaths. Follow them south to find another piece of parkland.']
  ]},
  {title:'Rooms and light',colour:'#1d4f71',pages:[
    ['One bay at a time',[-17.9,37.4],'Dana Porter Library','The reading tower looks almost solid from the side. Walk square to one face. A row of slim windows appears between the stone fins.'],
    ['A ring of light',[-14,-266],'Davis Centre','Inside a deep building, a bright strip of sky can do the work of a sign. Stand below the glass and follow the length of the hall.'],
    ['After the turn',[189,-326],'Pearl Sullivan Engineering','In an open stair hall, people moving on the next floor are part of the view. Try looking back at the entrance from a landing.']
  ]},
  {title:'Places to meet',colour:'#85602b',pages:[
    ['Lunch hour',[266,-239],'University Shops Plaza','Choose one end of the plaza. Walk past the signs, pick a place to eat, and watch the view change as you step inside.'],
    ['The long table',[-257,-220],'Student Life Centre','Some tables are destinations. Others fill the space between two doors. Find a seat where you can see which way people cross the hall.'],
    ['Two sides',[-620,-455],'Warrior Field','Watch the pitch from low down. Climb a few rows and look again. The lines on the grass tell a much clearer story from up here.']
  ]},
  {title:'Small observations',colour:'#723b48',pages:[
    ['Morning',[-11,51],'Library steps','The first pair of shoes taps the stair. By the time the glass doors part, the empty square has filled with footsteps.'],
    ['Afternoon',[-228,-33],'Laurel Creek','Under the bridge the light comes apart, a piece for every ripple. A goose turns its head to follow something on the far bank.'],
    ['Evening',[625,135],'Waterloo Park','Two silver threads run out past the trees. A bell, a line of bright windows, then the path belongs to the walkers again.']
  ]},
  {title:'Paths and numbers',colour:'#364f79',pages:[
    ['Two ways round',[-154,-227],'Mathematics & Computer','Try a circuit. Choose a door, take the first right, then keep a wall on your right. What changes if your wall is an island in the middle?'],
    ['Half a turn',[105,-51],'Coutts Lecture Hall','The spiral stair changes your direction while it changes your height. A path twice as far from its centre travels twice as far around the same bend.'],
    ['A network',[-19,-269],'Davis Centre','Make a point for every intersection in the hall. Draw a line between neighbours. Could you visit every line once without lifting your pencil?']
  ]},
  {title:'Around Silver Lake',colour:'#24665c',pages:[
    ['By the tracks',[1019.37,509.19],'Trans Canada Trail Pavilion','From the old station, walk west beside the rails. Turn towards the lake at the pavilion. Which of the two bridges carries the trains?'],
    ['Water and light',[1088.92,389.58],'Silver Lake fountains','Follow the north shore past the blue umbrellas. Try the button beside the misting trees. Watch how the jets change when you step onto the wet plate.'],
    ['At the outlet',[1282.5,464.3],'Grist Mill','Keep the water on your right. From the timber deck, look between the railings for the wheel. Follow the bridge to the other side of the lake.']
  ]},
  {title:'The garden walk',colour:'#5e6632',pages:[
    ['A circle and a cross',[1101.85,277.26],'Victorian Garden','Follow the outer circle. Watch for pairs of paths that meet on the inside. Which two would you take to reach the centre?'],
    ['Under the vines',[1121.11,286.82],'The arbour','Take a seat between the brick pillars. From here you can see straight down the walk past the clipped hedges. Look up at the branches overhead.'],
    ['On the wing',[993.74,284.79],'Butterfly Garden','Walk west towards the ball diamonds. Pause beside the flowers and wave. Watch the butterflies fold their wings as they turn.']
  ]},
  {title:'Lessons on foot',colour:'#9a4d32',pages:[
    ['Teach the route',[-11.32,-642.27],'East Campus 3','Lead a friend from the library to the south stair. Try giving the directions again from the front lift. Which landmarks make sense from both ends?'],
    ['Ask for a prediction',[62,-368],'University of Waterloo Station','On the platform, point out the yellow line. Which way will the next train go? Ask for a reason before you read the destination.'],
    ['Look twice',[-285.73,-606.49],'Museum of Vision Science','Choose an old pair of glasses. Describe three things you see before reading the label. What did you learn from looking alone?']
  ]}
]
export const silverGuide=guides.length-3
export const gardenGuide=guides.length-2
export const teachingGuide=guides.length-1
export function bookcase(r:Room,x:number,z:number,a:number,length:number,deep:number,sides:number[]=[-1,1]){
  const id=r.l.b.ref==='EC3'?teachingGuide:r.l.b.ref==='DC'||r.l.b.ref==='MC'?5:({2:0,3:1,6:2,7:3,8:2,9:4,10:4} as Record<number,number>)[r.level]??0
  const count=Math.ceil(length/1.71)
  for(let i=0;i<count;i++)for(const side of sides){
    const offset=((i+.5)/count-.5)*length
    const [X,Z]=r.world(...local(x,z,a,offset,side*(deep*.5+.023)))
    r.activity.points.add({x:X,y:r.y,z:Z,radius:1.13,label:'Take a book',book:id},X,Z,1.13)
  }
}
export type Reading={id:number,spread:number,opened?:number,turn:number,held:number}
