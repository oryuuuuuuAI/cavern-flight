export type P = [x:number,d:number,z:number]
export const {sin,cos,PI,sqrt,hypot,abs,floor,round,max,min,pow,atan2}=Math
export const tau = 2*PI
export function clamp(x:number,a=0,b=1){return min(b,max(a,x))}
export function lerp(a:number,b:number,u:number){return a*(1-u)+b*u}
export function smooth(a:number,b:number,x:number){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
export function rgb(r:number,g:number,b:number){
  return (clamp(r+.5,0,255)<<16) | (clamp(g+.5,0,255)<<8) | clamp(b+.5,0,255)
}
export function tone(c:number,b:number){
  return rgb((c>>16)*b, ((c>>8)&255)*b,(c&255)*b)
}
export function blend(a:number,b:number,t:number){
  return rgb(lerp(a>>16,b>>16,t),lerp((a>>8)&255,(b>>8)&255,t),lerp(a&255,b&255,t))
}
export function polar(x:number,d:number,z:number,r:number,a:number):P{
  return [x+cos(a)*r,d,z+sin(a)*r]
}
export function along(a:P,b:P,t:number):P{
  return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
}
export function spline(points:P[],u:number):P{
  const p=clamp(u)*(points.length-1),i=floor(p),t=p-i
  const a=points[max(0,i-1)], b=points[i], c=points[min(i+1,points.length-1)], e=points[min(i+2,points.length-1)]
  function evalAxis(j:number) {
    return b[j]+.5*t*(c[j]-a[j]+t*(2*a[j]-5*b[j]+4*c[j]-e[j]+t*(-a[j]+3*b[j]-3*c[j]+e[j])))
  }
  return [evalAxis(0),evalAxis(1),evalAxis(2)]
}
export function random(seed:number){
  return (a=0,b=1)=>{
    seed=(seed+0x6d2b79f5)|0
    let t=Math.imul(seed^(seed>>>15),seed|1)
    t^=t+Math.imul(t^(t>>>7),t|61)
    return a+(b-a)*(((t^(t>>>14))>>>0)/4294967296)
  }
}
export type Rand=ReturnType<typeof random>
export function hash(x:number,z:number){
  let n=Math.imul(x,0x45656a53)^Math.imul(z,0x326ef3a5)
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}
export function noise(x:number,z:number) {
  const a=floor(x),b=floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b)
  return lerp(lerp(hash(a,b),hash(a+1,b),u),lerp(hash(a,b+1),hash(a+1,b+1),u),v)
}
export function fbm(x:number,z:number){
  return .55*noise(x,z)+.28*noise(x*2.13-19,z*2.13+103)+.12*noise(x*4.43,z*4.43)+.05*noise(x*9.7,z*9.7)
}

