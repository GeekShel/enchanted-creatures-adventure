// Everything that makes a level is data: heroes, pets, villains, places and the maze. New levels are added here.
export const HEROES={sarah:{name:'Sarah',model:'sarah',voice:'A',speed:3.3,run:11}};
export const PETS={sunset:{name:'Sunset',model:'sunset',power:'wind'}};
export const VILLAINS={princess:{name:'The Princess'}};
export const RULES={hearts:3,wandsPerHeart:20,bonusEvery:10}; // bonusEvery: one extra wand for every so many seconds left in a timed game
// what Sarah can do after the farm and the fireplace house. times: how much faster, lasts and rest in seconds
export const POWERS={speed:{times:1.75,lasts:5,rest:5},water:{rest:1.6,reach:4.6},spark:{rest:.45,reach:5.5}};
export const LEVELS=[{id:'level1',name:'Sarah and Sunset',hero:'sarah',pet:'sunset',villain:'princess',
  places:['home','path','maze','beast','farm','house','cafe','palace','puzzle','chase','ending'],
  maze:{cols:9,parts:[
    {rows:6,seed:81,enter:4,exit:6,room:false,loops:3,clue:'feather',clues:1,puzzle:'star',starFar:[4,8],traps:['one','one','one'],warn:.85,wands:18},
    {rows:7,seed:120,enter:6,exit:2,room:true,loops:2,clue:'cloth',clues:.7,puzzle:'colours',order:[2,0,1],traps:['one','two','one','two','one'],warn:.7,wands:20},
    {rows:8,seed:936,enter:2,exit:4,room:true,loops:1,clue:'prints',clues:.5,puzzle:'tune',rounds:[3,4],traps:['one','two','move','one','two','move','one'],warn:.55,wands:24}]},
  // the beast: wands needed for both fire and ice, how much one ball takes from its 100 health, and, with only one ball, how much it gets back each round
  beast:{warn:1.3,daze:5,need:40,hit:20,back:6,backRate:1.5},
  // timed games: seconds, and how much has to be done in that time
  milk:{time:60,cartons:10,squeezes:6},
  cafe:{time:120,guests:16,pace:1.12},
  puzzle:{time:90,hint:6},
  chase:{time:60,hits:3,speed:1,faster:1.18,aim:[1.45,1.05]}}];
