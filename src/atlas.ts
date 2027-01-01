import { DataArrayTexture, DataTexture, LinearFilter, NearestFilter, NearestMipmapLinearFilter, RepeatWrapping } from 'three'
import { abs, clamp, floor, hash, hypot, min, random } from './math'
import { M } from './mesh'

export function atlas(){
  const rng=random(30072)
  const pixels=new Uint8Array(16*16*4*24)
  for(let k=0;k<24;k++)for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    let l=0,alpha=1
    const patch=hash(x>>1,y>>1)-.5,fine=rng(-.5,.5)
    const seam=(x+4*floor(y/4))%8
    switch(k){
      case M.Rock: l=.16*patch+.105*fine+.08*(hash(x>>2,y>>2)-.5);break
      case M.Brick: l=(y%4===0||seam===0?-.24:y%4===1?.095:0)+.16*(hash(floor((x+4*floor(y/4))/8),y>>2)-.5)+.1*fine;break
      case M.Turf: l=.18*fine+.20*patch; break
      case M.Leaf: l=.25*patch+.23*fine+(rng()<.14?-.29:0);break
      case M.Timber: l=(y%5===0?-.18:.15*(hash(y,x>>2)-.5))+.09*fine;break
      case M.Slate: l=(y%4===0?-.3:y%4===1?.12:0)+.09*fine+.14*patch;break
      case M.Stucco: l=.09*patch+.1*fine;break
      case M.Sand: l=.12*fine+.13*(hash(y>>1,x>>3)-.5);break
      case M.Tile: l=(y%4===0||seam%4===0?-.24:y%4===1?.14:0)+.16*patch+.1*fine;break
      case M.Cobble: {
        let d=50,e=50,c=0
        for(let i=-1;i<=4;i++)for(let j=-1;j<=4;j++){
          const a=(i+4)%4,b=(j+4)%4
          const r=hypot(x-4*i-hash(a,b)*2,y-4*j-hash(a+1,b)*2)
          if(r<d){e=d;d=r;c=hash(a,b)}else e=min(e,r)
        }
        l=(e-d<.52?-.33:e-d<1?.075:0)+.25*(c-.5)+.1*fine;break
      }
      case M.Bark:l=.24*(hash(x,y>>3)-.5)+.13*patch+.08*fine-(x%5===1?.14:0);break
      case M.Gold:l=.115*fine+.09*patch+.044*(hash(x>>2,y>>2)-.5);break
      case M.Metal:l=(x===0||y===0?-.075:.04*patch)+.04*fine;break
      case M.Flower:
      case M.Blade: {
        const dx=abs(x-7.5),dy=abs(y-7.5)
        if(k===M.Blade){
          alpha=+(dx<(y+1)*.26+1); l=fine*.15+.2-y*.038
        } else {
          alpha=+((dx<=2&&dy<7)||(dx<7&&dy<=2)||(dx<5&&dy<5&&dx+dy<8))
          if(dx+dy<3){
            pixels.set([239,192,77,255],(k*256+16*y+x)*4)
            continue
          }
          l=fine*.055
        }
        break
      }
      default:l=.025*fine
    }
    const a=clamp(l+1,0,1.35)*188
    pixels.set([a,a,a,255*alpha],(k*256+16*y+x)*4)
  }
  const t=new DataArrayTexture(pixels,16,16,24)
  t.wrapS=t.wrapT=RepeatWrapping
  t.minFilter=NearestMipmapLinearFilter
  t.magFilter=NearestFilter
  t.generateMipmaps=true
  t.needsUpdate=true
  return t
}

// Four tileable channels, including two adjacent Z slices of a 3D noise lattice.
export function noiseMap(){
  const n=256, pix=new Uint8Array(n*n*4)
  const seed=random(414)
  const cells=Float32Array.from({length:n*n},()=>seed())
  function cell(x:number,y:number){return cells[(x&255)+256*(y&255)]}
  function sample(x:number,y:number,k:number){
    const a=floor(x/k)*k,b=floor(y/k)*k
    const u=(x-a)/k,v=(y-b)/k,s=u*u*(3-2*u),t=v*v*(3-2*v)
    return ((1-s)*cell(a,b)+s*cell(a+k,b))*(1-t)+((1-s)*cell(a,b+k)+s*cell(a+k,b+k))*t
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const fb=.44*sample(x,y,32)+.26*sample(x,y,16)+.16*sample(x,y,8)+.08*sample(x,y,4)+.04*sample(x,y,2)+.02*cell(x,y)
    pix.set([255*cell(x,y),255*cell(x+37,y+17),255*fb,255*seed()],(y*n+x)*4)
  }
  const tex=new DataTexture(pix,n,n)
  tex.wrapS=tex.wrapT=RepeatWrapping
  tex.magFilter=tex.minFilter=LinearFilter
  tex.needsUpdate=true
  return tex
}

