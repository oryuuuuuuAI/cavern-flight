import { Euler, PerspectiveCamera, Vector3 } from 'three'

export const length = 139
export const chapters = [
  [0, 'オース'], [16, '深界一層'], [28, '二層'], [40, '三層'],
  [51, '四層'], [72, '花畑'], [77, '五層'], [90, '前線基地'],
  [105, '六層'], [128, '最深部'],
] as const

// Metres, positive depth down. Yaw is measured clockwise from north (-Z).
// Roll is deliberately *unwrapped*, including the three revolutions in the capital.
type Key = [time:number, x:number, depth:number, z:number, yaw:number, pitch:number, roll:number, verticalFov:number]
const keys: Key[] = [
  [0,    8,-351,649,   0,31,  0,51],
  [2,   13,-223,519,   1,29,  1,55],
  [4,   11, -81,399,   1,24,  2,63],
  [5,    2, -24,360,  -3,23,  1,69],
  [5.6, .3,-5.1,341,  -1, 9,  0,71],
  [6,    -1.22,-3.1,330, -2, 4,  0,72],
  [7,   .3,-2.7,306,  -1, 0, -1,73],
  [8,    -.42,-3.4,280,1, 1,  1,71],
  [8.8, -2,-6.8,252,  -9,10,  6,68],
  [10, -10,  -1,198,  -2,39, 10,69],
  [12, -26,  38,104, -11,65,  7,74],
  [14, -23,  61, 12,   6,40,-11,72],
  [16,   9,  73,-18,  25, -4, 0,66],
  [18,  30, 139,-73, 16,36,  9,75],
  [20,  69, 214,-105, 21,74, 33,78],
  [22,  71, 298,-113,  5,86, 62,78],
  [24,  30, 375,-84, -19,81, 91,72],
  [26, -15, 453,-56, -39,70,135,72],
  [28, -33, 509,-39, -12,82,208,73],
  [30, -43, 594, 23,  103,61,316,69],
  [32, -56, 665, 59,  72,61,320,68],
  [34, -51, 730, 88,  39,40,342,66],
  [36, -21, 769,109,  10,22,356,66],
  [38,  11, 799, 85, -11,16,360,65],
  [39,  22, 810, 60, -19,22,363,67],
  [40,  24, 827, 28, -19,28,361,70],
  [41,  20, 861,  5, -36,70,351,72],
  [42,  10, 911,-12, -48,79,322,76],
  [44, -14,1025, -2, -58,84,263,76],
  [46,  -1,1146, 15, -45,87,205,77],
  [48,  19,1265,  3, -19,92,160,76],
  [50,   3,1376,-16,  15,88,124,75],
  [52, -14,1480,  1,  26,86, 78,73],
  [54, -10,1575, 20,  16,80, 31,71],
  [56,  25,1662,-22,  42,66,-11,73],
  [58,  47,1742,-52,  88,76,-31,73],
  [60,   3,1823,-65, 125,79,  8,71],
  [62, -47,1905,-33, 176,75, 31,72],
  [64, -60,1993, 28, 229,77,  3,73],
  [66, -42,2074, 92, 338,62,-13,72],
  [68, -15,2142,125, 364,36, -6,69],
  [70,   4,2182,114, 362,25,  4,69],
  [71,   9,2200, 83, 357,12,  2,69],
  [72,   7,2210, 51, 355, 7, -2,70],
  [73,   3,2214, 27, 355, 4, -3,70],
  [74,   0,2216,  8, 359, 2,  0,70],
  [75,  -1,2213,-12, 365, 5,  3,70],
  [76,   5,2206,-39, 372,16,  6,71],
  [77,  16,2206,-73, 382,33, 14,72],
  [78,  30,2223,-109,394,57, 26,74],
  [80,  56,2289,-144,399,59, 55,74],
  [82,  47,2375,-155,369,47, 59,73],
  [84,   9,2461,-149,330,47, 39,74],
  [86, -39,2550,-141,315,36, 18,71],
  [88, -39,2613,-174,341, 5,  1,66],
  [90,  13,2622,-217,356, 3,  0,64],
  [92,  34,2619,-339,343,15, -1,63],
  [94,  25,2620,-386,341,33,  2,66],
  [96,   4,2628,-446,350,61,  0,71],
  [97,  0,2643,-451,360,49, -1,71],
  [98,  1.5,2656,-455,354,29,  1,70],
  [99,    4,2662,-459,341,13,  2,70],
  [99.46, 5.5,2665.5,-463.6,319,7,  1,70],
  [99.9,  6.1,2670,-463.2,318, 2,  0,70],
  [100.5, 7.8,2679,-458,326, 5, -3,69],
  [102,  -3,2705,-451,369, 1,  0,63],
  [103,   0,2726,-453,360, 0,  2,63],
  [104,   5,2747,-456,341, 3,  4,64],
  [105,   6,2771,-461,340,18, 14,65],
  [106,   3,2792,-469,349,27, 29,66],
  [108,  -9,2831,-518,343,51, 24,70],
  [110, -14,2908,-570,373,35,  5,74],
  [112,  -6,3001,-617,395,56, -5,71],
  [114, -19,3100,-643,421,82, 59,73],
  [116, -56,3202,-627,490,148,220,75],
  [118, -54,3302,-587,433,63,350,72],
  [120, -17,3394,-558,379,53,375,69],
  [122,  22,3466,-571,345,82,523,72],
  [124,  22,3555,-674,302,55,708,73],
  [126,  18,3626,-663,273,119,904,74],
  [128, -28,3698,-696,170,49,1092,73],
  [130, -59,3768,-632,175,48,1048,71],
  [132, -47,3815,-587,-1,57,1061,71],
  [134, -29,3844,-557, 19,53,1082,72],
  [136,  -3,3917,-586, 11,77,1098,74],
  [138,   0,4030,-600,  0,90,1104,73],
  [139,   0,4080,-600,  0,90,1104,73],
]

const tangent = keys.map((row,i) => row.map((y,j)=>{
  const a = keys[i-1], b = keys[i+1]
  if (!a) return (b[j]-y)/(b[0]-row[0])
  if (!b) return (y-a[j])/(row[0]-a[0])
  const left = (y-a[j])/(row[0]-a[0]), right = (b[j]-y)/(b[0]-row[0])
  // Monotone Hermite slopes avoid overshoot near the market, the flowers and the pod.
  return left*right > 0 ? 2*left*right/(left+right) : 0
}))
export function pose(time:number) {
  const t = Math.max(0,Math.min(length,time))
  let i=0
  while (i<keys.length-2 && keys[i+1][0] < t) ++i
  const a=keys[i], b=keys[i+1], h=b[0]-a[0], u=(t-a[0])/h
  const mix=u*u*(3-2*u)
  return a.map((p,j)=> p+(b[j]-p)*mix + h*u*(u-1)*((u-1)*tangent[i][j]+u*tangent[i+1][j])) as Key
}
const rad = Math.PI/180
export function point(t:number){
  const [,x,d,z]=pose(t)
  return new Vector3(x,-d,z)
}
export function place(cam:PerspectiveCamera,t:number) {
  const [,x,d,z,yaw,pitch,roll,fov] = pose(t)
  cam.position.set(x,-d,z)
  cam.quaternion.setFromEuler(new Euler(-pitch*rad,-yaw*rad,roll*rad,'YXZ'))
  cam.fov=fov
  // Keep enough precision in the depth buffer to unproject distant surfaces.
  // Close approaches to the cup rim and to the meniscus need a shorter near plane.
  const clearance=Math.min(Math.abs(t-59.28),Math.abs(t-99.9))
  cam.near=.063+.397*Math.min(1,clearance*1.2)
  cam.far=2050
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}

// For procedural placement, measure distance to the actual flight path, not to the axis.
const course = Array.from({length:length*30+1},(_,i)=>point(i/30))
export function nearFlight(x:number,d:number,z:number,rx:number,ry=rx,rz=rx){
  for(const p of course){
    if (Math.abs(-p.y-d)>ry) continue
    if (((p.x-x)/rx)**2+((p.z-z)/rz)**2<1) return true
  }
  return false
}

