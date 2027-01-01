export type V=[number,number,number]
export interface Station {name:string;label:string;t:number;seed:V;heading:number;pace:number;natural?:boolean}
export const stations:Station[]=[
 {name:'オース',label:'地上 · 市場通り',t:6.9,seed:[0,0.08,345],heading:0,pace:5,natural:true},
 {name:'奈落の縁',label:'深界一層 · 森と滝',t:17.0,seed:[21,-104,-42],heading:0.28,pace:6},
 {name:'逆さ森',label:'深界二層 · 吊り橋',t:38.8,seed:[-60,-831,-13],heading:-1.57,pace:6},
 {name:'大断層',label:'深界三層 · 断崖',t:45.7,seed:[-3,-1123,12],heading:0,pace:6},
 {name:'巨人の盃',label:'深界四層 · 巨大な盃',t:55.9,seed:[22,-1654,-19],heading:-0.5,pace:6},
 {name:'不屈の花園',label:'深界四層 · 花畑',t:73.8,seed:[0,-2219.8,32],heading:0,pace:5,natural:true},
 {name:'なきがらの海',label:'深界五層 · 紫の海',t:88.4,seed:[-29,-2612,-179],heading:-0.3,pace:6},
 {name:'前線基地',label:'深界五層 · 前線基地',t:93.0,seed:[30,-2619,-355],heading:.45,pace:6},
 {name:'還らずの都',label:'深界六層 · 古都',t:116.0,seed:[-52,-3172,-629],heading:-1.57,pace:6},
 {name:'最後の橋',label:'深界六層 · 最深部',t:133.7,seed:[-35,-3820,-560],heading:.25,pace:6}
]
