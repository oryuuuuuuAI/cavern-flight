// The art palette is authored in display space, as are all intermediate colour targets.
const noise = /* glsl */ `
uniform sampler2D uNoise;
uniform float t;
uniform vec3 fogColor;
uniform float reach;
float sq(float x){return x*x;}
float n2(vec2 q){return texture(uNoise,(q+.5)/256.).b;}
float n3(vec3 q){
  vec3 a=floor(q), b=fract(q);
  b=b*b*(3.-2.*b);
  vec2 p=a.xz+b.xz+vec2(37.,17.)*a.y;
  vec2 r=texture(uNoise,(p+.5)/256.).rg;
  return mix(r.x,r.y,b.y);
}
float band(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float gate(float a,float b,float c,float d){return smoothstep(a,b,t)*band(c,d,t);}
vec3 deepWater(vec3 dir){
  vec3 c=fogColor*(1.+.12*dir.y)*(1.+dir.y*.87);
  c*=mix(1.,.58,gate(103.,104.,104.82,105.4));
  float gold=gate(103.2,104.1,104.8,105.4);
  return c+vec3(.55,.44,.23)*gold*smoothstep(-.16,.55,-dir.y);
}
vec3 chasmSky(){
  vec3 under=mix(vec3(.43,.41,.475),vec3(.71,.696,.705),smoothstep(31.,41.,t));
  return mix(fogColor,under,gate(23.,28.,41.,43.4));
}
float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`

export const blockVertex=/* glsl */`
attribute vec4 ink;

varying vec3 pigment;
varying vec2 tile;
flat varying int kind;
uniform float t;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  kind=int(ink.w*255.+.5);
  if(kind==18||kind==19){
    float wind=sin(t*1.7+p.x*.41+p.z*.17)+.55*sin(t*2.7-p.z*.72);
    p.x+=.065*wind*(kind==18?1.:1.-uv.y);
    p.y+=.027*wind;
  }

  tile=uv;
  pigment=ink.rgb;
  gl_Position=projectionMatrix*viewMatrix*p;
}
`
export const blockFragment=/* glsl */`
precision highp sampler2DArray;

varying vec3 pigment;
varying vec2 tile;
flat varying int kind;
uniform sampler2DArray atlas;
void main(){
  vec4 px=texture(atlas,vec3(tile,float(kind)));
  vec3 c=pigment*(px.rgb*(255./188.));
  #ifdef CUTOUT
    if(px.a<.38)discard;
    if(kind==18)c=pigment*px.rgb*1.18;
  #endif
  gl_FragColor=vec4(c*.8,float(kind)/255.);
}
`

export const screenVertex=/* glsl */`
varying vec2 st;
void main(){
  st=uv;
  gl_Position=vec4(position.xy,0.,1.);
}
`
const screen=/* glsl */`
varying vec2 st;
uniform sampler2D image;
uniform sampler2D zBuffer;
uniform vec3 eye;
uniform vec3 forward;
uniform vec3 side;
uniform vec3 up;
uniform vec2 planes;
uniform vec2 pixel;
float linearZ(vec2 uv){
  float z=texture(zBuffer,uv).x;
  return planes.x/(1.-z*(1.-planes.x/planes.y));
}
vec3 ray(vec2 uv){return forward+side*(uv.x*2.-1.)+up*(uv.y*2.-1.);}
`+noise

// Shade the nearest surface once per pixel. The colour target holds albedo
// in RGB and an exact atlas/material index in A. Unproject the depth buffer
// with the same camera basis used by the atmosphere and the cloud ray march.
export const surfaceFragment=screen+/* glsl */`
uniform sampler2D blocks;
uniform sampler2D shadowMapLocal;
uniform mat4 shadowView;
uniform float shadowPower;

float localShadow(vec3 pos){
  if(shadowPower<.001)return 0.;
  vec3 p=(shadowView*vec4(pos,1.)).xyz*.5+.5;
  vec3 d=min(p,1.-p);
  float w=smoothstep(.0,.05,min(min(d.x,d.y),d.z));
  if(w<=0.)return 0.;
  vec2 s=vec2(.48,.17)/vec2(textureSize(shadowMapLocal,0));
  vec4 depths=vec4(texture(shadowMapLocal,p.xy+s).x,texture(shadowMapLocal,p.xy-s).x,
    texture(shadowMapLocal,p.xy+vec2(-s.y,s.x)).x,texture(shadowMapLocal,p.xy+vec2(s.y,-s.x)).x);
  return w*shadowPower*dot(smoothstep(vec4(.00020),vec4(.00065),p.z-depths),vec4(.25));
}
void main(){
  float z=linearZ(st);
  if(z>planes.y*.989){
    // Integrate the remaining water column before bloom, even in rays
    // that miss every wall. Distant parts of the canyon can then become
    // visible through the haze without the glow buffer changing suddenly.
    float water=gate(99.9,100.6,105.17,105.75);
    gl_FragColor=vec4(water*deepWater(normalize(ray(st))),1.);
    return;
  }
  vec3 dif=ray(st)*z;
  vec3 world=eye+dif;
  vec4 data=texture(blocks,st);
  int kind=int(data.a*255.+.5);
  vec3 pigment=data.rgb*1.25;
  vec3 c=pigment;
  float dist=length(dif);
  vec3 v=dif/dist;
  float depth=-world.y;
  bool glow=kind==17||kind==20;
  if(kind==12||kind==15||kind==22){
    // Broken reflections, two advecting wave systems and a grazing-angle Fresnel glint.
    vec2 p=world.xz;
    float a=n2(p*2.3+vec2(.93,-1.1)*t);
    float b=n2(p*vec2(7.,14.)+vec2(-1.3,2.4)*t+11.*a);
    float h=n2(p*vec2(15.,49.)+vec2(.6,-3.)*t);
    float f=pow(1.-abs(v.y),3.);
    c*=.56+.51*a+.34*b+.14*h;
    c+=vec3(.56,.8,.88)*(.21*f+.35*smoothstep(.71,.86,.6*h+.4*b));
    if(kind==15&&depth<2570.){
      float z=depth-2570.;
      float u=atan(world.x,world.z+470.)*22.;
      float w=n2(vec2(u*.45+t*.16,z*.85+7.*sin(u*.16+t*.21)));
      c=vec3(.34,.23,.59)*(.22+.74*exp(-abs(z)*.075)+.44*w*w);
    }else if(kind==15){
      vec3 r=reflect(v,vec3(0.,1.,0.));
      vec2 q=world.xz+r.xz*(18.+(b-.5)*38.)/max(.05,r.y)-vec2(0.,-470.);
      vec2 aim=vec2(0.,-510.)-eye.xz;
      float stripe=abs(aim.x*v.z-aim.y*v.x+(h-.5)*18.);
      float spark=.132+1.23*smoothstep(.51,.74,h*.53+b*.47);
      float intensity=exp(-stripe*.144)*smoothstep(.12,.28,-v.y)*band(.39,.65,-v.y);
      float waves=n2(world.xz*vec2(.26,.62)+t*.23);
      c=pigment*(.53+.39*waves+.24*a+.19*b+.19*h)+vec3(.74,.68,1.)*intensity*spark;
      c+=vec3(.13,.093,.19)*exp(-length(q)*.014);
    }
    if(kind==22)c*=1.26;
  }else if(kind==13){
    vec2 p=vec2((world.x+world.z)*8.,world.y*1.5+18.*t);
    float a=n2(p),b=n2(p*vec2(4.5,1.75)+vec2(7.,t*14.));
    c=pigment*(.53+.43*a+.49*b)+.27*smoothstep(.57,.87,b);
    if(depth>1600.&&depth<2370.){
      float stream=n3(world*vec3(2.4,.18,2.4)+vec3(.1,3.9,.0)*t);
      c=mix(c,pigment*(.91+.31*stream)+vec3(.042,.067,.064)*b,.72);
    }
  }else if(kind==14){
    vec2 p=world.xz-vec2(0.,-470.);
    float rad=length(p);
    float angular=atan(p.y,p.x);
    float warp=n2(p*.45+t*.62)-.5;
    rad+=warp*.71;
    float ang=angular+.134*rad+t*.63;
    vec2 u=vec2(cos(ang),sin(ang))*rad;
    float g=n2(vec2(4.,5.)*u+vec2(1.7,-2.5)*t);
    float f=n2(vec2(rad*16.+t*8.,(u.x-u.y)*2.62));
    float b=n2(vec2(66.*rad+9.*t,u.y*7.6));
    c*=.46+.48*f+.43*g+.25*b;
    float curl=n2(u*.46+vec2(1.2,.64)*t);
    c+=vec3(.134,.151,.207)*smoothstep(.55,.77,.55*curl+.45*g);
    c+=vec3(.72,.73,.93)*smoothstep(.563,.734,f*.47+b*.28+g*.25);
    c+=.26*smoothstep(.75,1.,sin(rad*1.7+g*6.+t*2.))*smoothstep(.52,.74,b);
    if(eye.y < -2670.){
      float a=n2(19.*u+vec2(1.4,t*3.))+n2(41.*u+vec2(1.,t*2.))-.5;
      c=vec3(.53,.79,.83)*(.69+.59*a+.27*f);
    }
  }else if(kind==16){
    c*=.83+.3*n2(world.xz*6.+t*4.);
  }else if(kind==20){
    c*=.98+.06*sin(t*2.+world.x)+.33*n2(world.xy*11.+t*3.);
  }else if(kind==23){
    c+=vec3(.126,.094,.051)*smoothstep(.39,.84,n2(world.xy*.52+world.z*.31+v.xy*4.8));
  }else if(kind==21){
    float ice=n2(world.xz*2.35+world.y*.48);
    c=c*(.78+.49*ice)+vec3(.063,.081,.106)*pow(1.-abs(v.y),3.);
    c*=mix(vec3(1.14,1.15,1.12),vec3(.58,.68,.75),smoothstep(84.,87.69,t));
  }
  if(!glow && kind!=13 && kind!=22 && kind!=18){
    vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
    float shade=localShadow(world+normal*min(.06,dist*.001));
    if(kind==12)shade*=.27;
    c*=1.-shade*vec3(1.,.92,.73);
    if(kind<12){
      float mottling=n2(world.xz*.94+world.y*vec2(.56,.71));
      c*=.83+.32*mottling;
    }
  }
  if(t<18.5&&depth<142.){
    float west=smoothstep(-60.,190.,world.x);
    float blot=n2(world.xz*.057+world.y*.034);
    float daylight=(.85+.31*west+.269*(blot-.5));
    c*=mix(vec3(1.),vec3(daylight,daylight,daylight*.96),smoothstep(65.,265.,dist)*band(16.,18.5,t));
    if(length(world.xz)>427.&&depth< -5.&&kind<12){
      float green=n2(world.xz*.18+world.y*.32)+.28*n2(world.xz*.79+world.y*.58);
      c*=mix(vec3(1.),vec3(.63,.92,.51),smoothstep(.61,.97,green));
    }
    if(t<9.&&kind!=17) {
      // A patch of warm light at the opening of the dark covered street.
      c+=vec3(.15,.064,.023)*gate(5.6,6.,7.,8.2)*exp(-abs(world.z-321.)*.29);
    }
  }
  // The canopy is cool and dark below the rim. The underside of the sea is blue.
  if(depth>2188.&&depth<2229.&&kind==2)c*=vec3(1.06,1.31,1.17);
  if(kind==18){
    float k=smoothstep(54.,196.,dist);
    c*=mix(vec3(1.,1.04,1.02),vec3(.42,.62,.57),k);
  }
  if(kind==3&&depth>119.&&depth<664.){
    float sun=n2(world.xz*.33+world.y*.1);
    c*=mix(vec3(1.),vec3(1.02,1.09,1.09)*(.91+.26*sun),gate(16.5,19.,24.,29.));
  }
  c*=mix(vec3(1.),vec3(.96,1.12,1.28),gate(67.,70.,75.,77.5)*.8*band(2180.,2220.,depth));
  if(depth>119.&&depth<669.){
    // Blue scattered light between the closest trees, warm spots at the top of the leaves.
    float sun=n2(world.xz*.059+world.y*vec2(.025,.042))+.23*n2(world.xz*.21);
    c*=mix(vec3(1.),vec3(.85,.97,1.06)*(.76+.51*sun),gate(16.,19.,23.,28.5));
    if(kind==3)c*=mix(vec3(1.),vec3(1.36,1.33,1.06),.74*gate(20.,22.,27.,29.)*smoothstep(.62,.98,sun));
  }
  if(t<30.)c*=mix(vec3(1.),vec3(.63,.77,.88),smoothstep(12.,163.,depth)*band(16.,21.,t));
  if(t>40. && t<54.)c*=mix(vec3(1.),vec3(.94,.98,.98),smoothstep(1150.,1550.,depth)*gate(40.,43.,51.,54.));
  if(depth>=834.&&depth<1554.&&kind==7)c*=mix(vec3(1.),vec3(1.03,1.065,1.02),band(40.,43.,t));
  float submerged=smoothstep(2669.9,2671.2,depth)*band(2758.,2786.,depth);
  if(kind!=22&&kind!=15&&!glow)c*=mix(vec3(1.),mix(vec3(.14,.41,.53),vec3(.32,.38,.33),smoothstep(2723.,2752.,depth)),submerged);
  if(depth>2560. && depth<2670. && kind<12&&!glow){
    float light=exp(-length(world.xz-vec2(0.,-510.))*.022)*smoothstep(8.,30.,length(world.xz-vec2(0.,-470.)));
    c+=vec3(.23,.21,.34)*light;
    c+=vec3(.22,.196,.31)*gate(90.,92.2,95.1,97.8)*exp(-length(world.xz-vec2(0.,-510.))*.022);
    if(depth<2573.&&kind==11)c+=.054*vec3(.82,.69,1.);
    c*=vec3(.95,.95,1.035);
    if(depth>2631.&&depth<2669.)c*=1.-.18*gate(90.,92.,93.4,96.);
  }
  if(depth>2770. && depth<3790.){
    c*=mix(vec3(1.),vec3(1.06,1.01,.96),band(112.,124.,t));
    if(kind<12&&kind!=6){
      // Warm, stratified limestone picks up the light in horizontal bands.
      float ribs=n2(vec2((world.x+world.z)*.2,depth*.54));
      float g=n2(vec2(world.x*.094+world.z*.062,depth*.11));
      float q=n2(world.xz*.46+vec2(0.,depth*.14));
      float k=.654+.29*g+.24*ribs+.25*q;
      c*=mix(vec3(1.),k*vec3(1.09,1.065,1.),gate(104.7,108.,124.,129.));
    }
    if(depth>3493.&&depth<3597.&&kind==7)c*=vec3(1.21,1.08,.95);
  }
  if(t<21. && world.z<250. && depth<142.){
    c*=mix(vec3(1.),mix(vec3(.98,.93,.88),vec3(.62,.68,.8),smoothstep(-2.,77.,depth)),band(18.,21.,t)*band(114.,142.,depth));
    float sun=gate(13.,15.6,16.6,18.5)*band(41.,153.,depth);
    c*=1.+.305*sun;
    c+=vec3(.06,.048,.037)*sun;
  }
  float mist=1.-exp(-1.26*sq(dist/reach)-.225*dist/reach);
  if(glow)mist*=mix(.52,1.,smoothstep(1.,2.,dist/reach));
  // Haze is brighter towards the rim and diffuses into deeper blue in the chasms.
  vec3 backdrop=fogColor*(1.+.12*v.y);
  if(t<20.){
    float outside=band(16.3,19.72,t);
    backdrop*=mix(vec3(1.),vec3(.82,.86,.93),outside);
    mist*=mix(1.,mix(.69,.94,smoothstep(500.,1100.,dist)),outside);
  }
  if(t<19.)backdrop=mix(backdrop,vec3(.27,.33,.43),smoothstep(38.,220.,depth)*band(15.,19.,t));
  if(depth>831. && depth<1600. && (kind==7||kind==0||kind==1)){
    float light=mix(.83+.23*st.x,smoothstep(.09,.82,st.x)*.66+.70,smoothstep(39.9,42.,t));
    vec2 uv=vec2(world.x+world.z,world.y);
    float beds=n2(uv*vec2(.031,.076))+.39*n2(uv*vec2(.067,.42));
    float veins=.756+.19*n2(uv*1.06)+.15*n2(uv*vec2(.067,1.4))+.14*beds;
    float edge=gate(31.,35.,52.,53.4);
    // Reflected light on the ledges below the mouth of the shaft.
    float rim=gate(29.,32.,40.,41.5)*band(938.,1020.,depth);
    vec3 limestone=mix(vec3(.39,.35,.315),vec3(.81,.78,.67),smoothstep(.33,.91,beds));
    c=mix(c,limestone,.235*rim);
    c*=mix(vec3(1.),vec3(1.23,1.267,1.25)*light*veins,edge);
    backdrop=mix(backdrop,chasmSky(),smoothstep(847.,969.,depth));
    backdrop=mix(backdrop,vec3(.67,.655,.639),.88*rim);
    c*=.87+.13*smoothstep(39.,42.,t);
    mist=mix(mist,1.,band(28.9,31.6,t)*smoothstep(192.,268.,dist));
  }
  if(depth>=1600.&&t>23.&&t<43.4)backdrop=chasmSky();
  if(depth>1596.&&depth<2300.){
    float soft=band(50.,52.69,t);
    mist=mix(mist,1.,soft*smoothstep(90.,246.,dist));
  }
  if(depth>2450.&&depth<2677.){
    float d=gate(80.4,83.9,85.8,87.5);
    mist=mix(mist,1.,band(84.,87.9,t)*smoothstep(155.,268.,dist));
    backdrop*=1.-.42*d*smoothstep(2540.,2665.,depth);
    if(depth>2565.&&kind!=21)mist=mix(mist,1.,d*smoothstep(74.,219.,dist));
  }
  if(depth<2677.&&t>99.9)mist=mix(mist,1.,smoothstep(100.,101.62,t)*smoothstep(7.,18.,dist));
  if(depth>3790.)backdrop*=1.-smoothstep(126.,130.,t)*smoothstep(3790.,3960.,depth);
  if(depth>3858. && depth<3935. && kind==7)c*=mix(vec3(1.),vec3(1.19,1.16,1.15),smoothstep(127.,130.,t));
  if(depth>3903. && t>132.)c*=1.-smoothstep(133.,136.,t)*smoothstep(3903.,3943.,depth);
  if(depth>2895.&&depth<3260.&&kind==6 && length(world.xz-vec2(22.,-651.))<17.){
    float k=dot(normalize(world.xz-vec2(22.,-651.)),vec2(.88,.475));
    c=vec3(.94,.92,.897)*(.83+.12*k+.021*pigment.r);
  }
  if(t>107.&&t<126.){
    float mistBed=gate(107.,112.,122.,126.)*smoothstep(64.,191.,depth+eye.y);
    backdrop=mix(backdrop,vec3(.35,.29,.366),.56*mistBed);
  }
  c=mix(c,backdrop,mist);
  if(t>99.9&&t<105.75){
    float deep=gate(99.9,100.6,105.17,105.75);
    c=mix(c,deepWater(v),deep*smoothstep(24.,36.,dist));
  }
  gl_FragColor=vec4(c,1.);
}
`

// Integrate drifting 3D cloud density over the portion of each view ray inside a
// horizontal slab. Density is sampled in world space, including in steep rolls.
export const cloudFragment=screen+/* glsl */`
uniform vec4 cloud;
uniform vec4 tint;
uniform float shape;
void main(){
  vec3 rd=ray(st);
  float maxDist=linearZ(st)*length(rd);
  rd=normalize(rd);
  float a=(-cloud.x-eye.y-cloud.y)/(rd.y+.000001), b=(-cloud.x-eye.y+cloud.y)/(rd.y+.000001);
  float first=max(min(a,b),0.), last=min(min(max(a,b),maxDist),reach*1.48);
  vec4 scatter=vec4(0.);
  if(first<last&&cloud.w>.0){
    float stride=(last-first)/18.;
    float s=first+stride*(.22+.56*rnd(gl_FragCoord.xy));
    for(int i=0;i<18;i++){
      vec3 w=eye+rd*s;
      float y=(w.y+cloud.x)/cloud.y;
      float wgt=(1.-y*y);
      vec3 p=w;
      if(shape==5.){
        wgt*=.09+.91*smoothstep(-15.,73.,p.x);
      }else if(shape==1.){
        float r=length(p.xz);
        float hole=n2(p.xz*.017)+.36*n2(p.xz*.06);
        wgt*=smoothstep(39.,128.,r+(hole-.7)*102.)*band(225.,302.,r);
        float theta=r*.008-.022*t+.21*y;
        p.xz=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p.xz;
      }else if(shape==4.){
        wgt*=smoothstep(72.,107.,length(p.xz));
      }else if(shape==2.){
        wgt*=band(78.,111.,length(p.xz));
      }else if(shape==3.){
        p.z+=600.;
        float r=length(p.xz);
        float rim=43.+25.*(n2(p.xz*1.43)-.5)+y*10.;
        wgt*=smoothstep(rim-11.,rim+19.,r)*band(96.,158.,r);
        float theta=r*.008+t*.023;
        p.xz=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p.xz;
      }
      if(wgt>.002){
        p.xz+=vec2(.53,-.65)*t;
        p.y*=1.8;
        vec3 q=p/cloud.z;
        float base=n3(q), med=n3(q*2.21+30.);
        float f=.55*base+.26*med+.13*n3(q*5.03)+.06*n3(q*10.13+21.);
        float den=smoothstep(tint.a,tint.a+.36,f)*wgt;
        float alpha=1.-exp(-den*stride*cloud.w/cloud.y);
        float light=clamp(.82+.16*y+.23*med+.13*(1.-base),.58,1.13);
        scatter+=vec4(tint.rgb*light,1.)*(alpha*(1.-scatter.a));
      }
      if(scatter.a>.995)break;
      s+=stride;
    }
  }
  gl_FragColor=scatter;
}
`

// Two separable Gaussian passes. The bloom buffer retains a little mid-tone haze.
export const blurFragment=/* glsl */`
varying vec2 st;
uniform sampler2D image;
uniform vec2 stepUV;
uniform float threshold;
vec3 tap(vec2 uv){
  vec3 c=texture(image,uv).rgb;
  return c*mix(1.,smoothstep(.52,.97,max(c.r,max(c.g,c.b))),threshold);
}
void main(){
  vec3 c=.227027*tap(st);
  c+=.316216*(tap(st+1.384615*stepUV)+tap(st-1.384615*stepUV));
  c+=.070270*(tap(st+3.230769*stepUV)+tap(st-3.230769*stepUV));
  gl_FragColor=vec4(c,1.);
}
`

export const finishFragment=screen+/* glsl */`
uniform sampler2D aerial;
uniform sampler2D glow;
uniform vec4 grade;
uniform float lit;
uniform float stars;
uniform float cloudMix;
vec3 sky(vec3 dir){
  float y=dir.y;
  float sea=-.127+.085*smoothstep(0.,4.,t);
  float surf=smoothstep(sea-.012,sea+.016,y);
  vec3 water=mix(vec3(.18,.43,.53),vec3(.45,.66,.74),exp(min(0.,(y-sea)*8.)));
  if(surf<1.)water+=.048*(n2(dir.xz*vec2(157.,258.)+dir.y*724.+t*.47)-.53);
  if(surf<=0.)return water;
  y=(y-sea)*.92;
  vec3 c=mix(vec3(.73,.81,.83),vec3(.264,.546,.689),smoothstep(.015,.23,y));
  vec2 p=dir.xz*54./max(.02,y+.1)+t*.5;
  float f=n2(p)+.32*n2(p*3.6)+.12*n2(p*8.);
  float horizon=.62*band(.0,.108,y);
  return mix(water,mix(c,vec3(.92,.93,.94)*(.54+.45*f),max(horizon,smoothstep(.67,.94,f)*smoothstep(-.02,.08,y))),surf);
}
float contact(float d,vec2 uv,vec2 offset){
  float z=linearZ(uv+offset);
  return smoothstep(.002,.024,1.-z/d)*smoothstep(.54,.94,z/d);
}
float occlusion(float d,vec2 uv){
  float ao=0.;
  vec2 o=vec2(.684,.73);
  float extent=clamp(182./d,1.,6.);
  for(int i=0;i<5;i++){
    vec2 h=o*pixel*extent*(.87+float(i)*.64);
    ao+=contact(d,uv,h)+contact(d,uv,-h);
    o=mat2(-.737,.676,-.676,-.737)*o;
  }
  return ao*.1;
}
vec3 aurora(vec3 rd, float dist){
  // Analytic light column, depth-limited by the nearest solid.
  vec2 base=eye.xz-vec2(0.,-510.);
  float l=clamp(-dot(base,rd.xz)/max(dot(rd.xz,rd.xz),.0001),.01,dist+1.);
  float r=length(base+l*rd.xz);
  float depth=-(eye.y+l*rd.y);
  float w=smoothstep(2572.,2589.,depth)*band(2652.,2663.,depth);
  return w*(vec3(.76,.68,1.)*(.24*exp(-.043*r)+.73*exp(-.15*r))+
            vec3(1.,.97,1.)*band(1.72,2.21,r));
}
void main(){
  vec2 uv=st;
  if(t>99.7&&t<105.4){
    float a=gate(99.82,99.98,104.8,105.32);
    uv+=(texture(uNoise,st*.32+vec2(t*.006,t*.021)).rb-.5)*vec2(.002,.005)*a;
  }
  float z=linearZ(uv);
  vec3 v=ray(uv),rd=normalize(v);
  float distanceToHit=z*length(v);
  float waterHaze=gate(99.9,100.6,105.17,105.75)*smoothstep(24.,36.,distanceToHit);
  vec3 c=texture(image,uv).rgb;
  vec4 clouds=texture(aerial,uv)*cloudMix;
  if(clouds.a>.01){
    // Do not let a downsampled cloud hide thin cables or the side of a stalk.
    float neighbour=linearZ((floor(uv*vec2(textureSize(aerial,0)))+.5)/vec2(textureSize(aerial,0)));
    clouds*=1.-.63*smoothstep(.32,.84,1.-z/neighbour)*band(.05,.42,z/reach);
  }
  if(z>planes.y*.989){
    vec3 sparks=c;
    c=fogColor*(1.+.12*rd.y);
    if(t>107.&&t<126.)c=mix(c,vec3(.35,.29,.366),.56*gate(107.,112.,122.,126.)*smoothstep(64.,191.,distanceToHit*-rd.y));
    if(t<20.)c=mix(c,sky(rd),band(16.2,18.5,t));
    if(t>23.&&t<43.4)c=chasmSky();
    if(t>126.)c*=mix(1.,.026,smoothstep(126.,129.,t));
    if(t>99.9&&t<105.75)c*=1.-gate(99.9,100.6,105.17,105.75);
    c+=sparks;
  }else{
    float ao=occlusion(z,uv)*(1.-waterHaze);
    c*=1.-vec3(.56,.55,.48)*ao*band(.26,1.12,distanceToHit/reach);
  }
  distanceToHit=mix(distanceToHit,250.,waterHaze);
  // Sun shafts are evaluated on a world plane so they keep their bearing during rolls.
  vec3 sdir=normalize(mix(vec3(.34,1.,.14),vec3(.14,1.,-.17),gate(98.,99.98,104.6,105.5)));
  vec2 q=rd.xz-rd.y*sdir.xz/sdir.y;
  vec2 org=eye.xz-eye.y*sdir.xz/sdir.y;
  float a=n2((org+q*min(distanceToHit*.65,101.))*vec2(.36,1.7)+t*.36);
  float b=n2((org+q*min(distanceToHit*.58,108.))*vec2(1.9,4.2)+t*.61);
  float light=pow(max(0.,a*.74+b*.26),3.)*grade.y*smoothstep(0.,reach*.63,distanceToHit);
  vec3 shaftColor=mix(vec3(.68,.84,1.),vec3(1.,.86,.64),gate(103.35,104.2,121.,126.));
  c+=shaftColor*(light+.012*lit);
  c+=texture(glow,uv).rgb*grade.z;
  if(t>5. && t<8.1){
    vec3 w=eye+rd*distanceToHit;
    float z=mod(w.z-289.31+2.625,5.25)-2.625;
    float r=length(vec3(abs(w.x)-3.35,w.y-3.05,z));
    c+=vec3(.45,.20,.055)*exp(-r*.62)*gate(5.,5.7,7.4,8.1)*band(323.,326.,w.z);
  }
  if(t>86.5&&t<96.){
    vec3 flare=aurora(rd,distanceToHit);
    vec2 center=eye.xz-vec2(0.,-470.);
    float a=dot(rd.xz,rd.xz),b=dot(center,rd.xz);
    float k=b*b-a*(dot(center,center)-111.*111.);
    if(k>0.){
      for(int j=0;j<2;j++){
        float l=(-b+(j==0?-1.:1.)*sqrt(k))/max(.0001,a);
        if(l<0.||l>distanceToHit+6.)continue;
        vec2 q=center+l*rd.xz;
        float y=-eye.y-rd.y*l;
        float delta=abs(fract(atan(q.y,q.x)*3.18309886)-.5);
        flare+=vec3(.126,.105,.224)*exp(-delta*10.6)*smoothstep(2566.,2575.,y)*band(2638.,2646.,y);
      }
    }
    float s=clamp(-b/max(a,.001),0.,distanceToHit);
    float glow=exp(-length(center+rd.xz*s)*.017)*exp(-abs(-eye.y-rd.y*s-2640.)*.047);
    flare+=vec3(.49,.43,.72)*glow*band(90.2,95.,t);
    c+=flare*gate(86.5,88.35,94.52,95.93)*(1.-.38*smoothstep(90.6,93.81,t));
  }
  if(t>99.8&&t<105.6){
    float f=gate(99.86,100.08,104.74,105.45);
    vec2 p=(rd.xz+eye.xz*.015)*vec2(148.,44.);
    float m=n2(p+vec2(t*1.7,0.))+.37*n2(p*3.4);
    c+=mix(vec3(.10,.31,.39),vec3(.45,.37,.22),smoothstep(103.,104.,t))*
      (smoothstep(.59,1.08,m)*f*(.07+.62*smoothstep(-.45,.76,rd.y)));
    float surf=gate(99.9,100.04,100.15,100.79);
    float spray=n3(rd*13.2+eye*vec3(.061,.35,.074))+.46*n3(rd*26.-vec3(0.,t*8.1,0.));
    c+=surf*vec3(.31,.418,.421)*(.41*smoothstep(.63,1.08,spray)+.85*smoothstep(.12,.39,rd.y));
    float y=eye.y+2670.;
    float rim=clamp(1.-abs(y)/1.4,0.,1.);
    c+=rim*vec3(.28,.49,.58)*(.23+n2(uv*110.+2.*t));
    float foam=gate(99.84,99.98,100.03,100.62);
    float haze=.12+.38*n2(uv*91.+3.*t)+.29*n2(uv*25.-1.5*t);
    c=mix(c,vec3(.48,.76,.83)*(.59+.46*rd.y),foam*haze);
    // The surface spans the entire lens during the few frames in which
    // its intersection crosses the near plane.
    float skirt=band(.026,.59,abs(y));
    c=mix(c,vec3(.38,.72,.81)*(.28+.6*haze+.57*smoothstep(-.46,.46,rd.y)),skirt*.94);
  }
  if(t>103.8&&t<106.8){
    float u=gate(103.9,105.05,105.05,106.65);
    c=mix(c,vec3(.96,.843,.63)*(.87+.26*n2(st*134.+t*3.)),u*.82);
  }
  c=c*(1.-clouds.a)+clouds.rgb;
  if(t>16.5&&t<29.5){
    float u=gate(16.5,18.,23.,29.5);
    float haze=n3((eye+rd*min(distanceToHit,96.))/57.+t*.044);
    c=mix(c,vec3(.465,.57,.609),(.08+.36*smoothstep(.44,.71,haze))*u*smoothstep(18.,145.,distanceToHit));
  }
  if(t>105.&&t<130.){
    float u=gate(105.,107.,122.,129.);
    vec3 p=eye+rd*min(distanceToHit,93.);
    float mist=n3(p/46.+t*.045)+.44*n3(p/21.+t*.068);
    vec3 color=mix(vec3(.88,.78,.69),vec3(.58,.55,.62),smoothstep(48.,145.,-p.y+eye.y));
    c=mix(c,color,u*(.106+.56*smoothstep(.58,1.1,mist))*smoothstep(29.,165.,distanceToHit));
    // The light turns cold below the last clock. Wisps gather on the
    // near side of the masonry arches before the lower cloud ring.
    vec3 p2=eye+rd*min(86.,distanceToHit);
    float veil=n3(p2/44.+t*.042)+.32*n3(p2/18.);
    c=mix(c,vec3(.482,.427,.457),(.032+.36*smoothstep(.47,1.06,veil))*gate(120.,124.,127.,130.)*smoothstep(38.,162.,distanceToHit));
  }
  if(t>40.&&t<53.4){
    float u=gate(40.,42.,51.,53.4);
    vec3 mistPos=eye+rd*min(distanceToHit,82.);
    float m=n3(mistPos/39.+t*.064)+.31*n3(mistPos/14.);
    vec3 haze=mix(vec3(.60,.597,.64),vec3(.867,.862,.852),smoothstep(.06,.68,st.x));
    c=mix(c,haze,u*(.091+.415*smoothstep(.51,.96,m))*smoothstep(34.,95.,distanceToHit));
  }
  if(t>86.&&t<94.){
    float h=eye.y+rd.y*min(distanceToHit,430.)+2670.;
    float mask=gate(86.,88.4,91.4,94.)*smoothstep(21.,189.,distanceToHit)*exp(-abs(h-4.)*.056);
    float vapor=n3((eye+rd*min(distanceToHit,243.))/43.+.045*t);
    c=mix(c,vec3(.279,.252,.412),mask*(.06+.42*vapor*vapor));
  }
  if(t>77.&&t<89.){
    vec3 p=eye+rd*min(95.,distanceToHit);
    float m=n3(p/37.+.04*t)+.36*n3(p/13.);
    vec3 haze=mix(vec3(.416,.581,.675),vec3(.436,.391,.61),smoothstep(80.,84.,t));
    c=mix(c,haze,(.018+.26*smoothstep(.57,1.05,m))*gate(77.,79.,86.,89.)*smoothstep(21.,129.,distanceToHit));
  }
  if(t>12.&&t<21.){
    float k=gate(12.,15.,18.3,21.)*smoothstep(31.,137.,distanceToHit);
    vec3 spot=eye+rd*min(127.,distanceToHit);
    float mist=n3(spot/43.+t*.034)+.32*n3(spot/19.);
    c=mix(c,vec3(.69,.732,.798),(.037+.29*smoothstep(.51,1.01,mist))*k);
  }
  if(t>16.6&&t<30.){
    float haze=n3((eye+rd*min(76.,distanceToHit))/52.+t*.055);
    vec3 col=mix(vec3(.28,.353,.40),vec3(.29,.21,.279),smoothstep(23.,28.,t));
    c=mix(c,col,(.09+.25*smoothstep(.48,.79,haze))*gate(16.6,19.,26.,30.)*smoothstep(8.,67.,distanceToHit));
  }
  if(t<17.) {
    float haze=band(15.8,17.,t)*(.055+.052*band(1.,4.,t));
    c=mix(c,vec3(.72,.763,.8),haze*smoothstep(35.,435.,distanceToHit));
  }
  c*=grade.x;
  // Soft shoulder on highlights. Midtones retain the pixel palette.
  vec3 hi=max(vec3(0.),c-.87);
  c=min(c,vec3(.87))+.135*(1.-exp(-hi*7.6));
  c=(c-.36)*grade.w+.36;
  vec2 p=st-.5;
  c*=1.018-.23*dot(p,p);
  c+=(rnd(gl_FragCoord.xy)-.5)*.005;
  c*=1.-stars;
  gl_FragColor=vec4(max(vec3(0.),c),1.);
}
`

export const particleVertex=/* glsl */`
attribute float size;
attribute float phase;
uniform float t;
uniform float height;
uniform float drift;
varying float a;
void main(){
  vec3 p=position+vec3(sin(t*.6+phase),sin(t*.48+phase*3.),cos(t*.7+phase))*drift;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float scale=height*size/max(1.,-mv.z);
  a=min(1.,scale*.65)*(.73+.27*sin(t*2.1+phase));
  gl_PointSize=clamp(scale,1.,40.);
  gl_Position=projectionMatrix*mv;
}
`
export const particleFragment=/* glsl */`
uniform vec3 color;
uniform sampler2D solids;
uniform float opacity;
varying float a;
void main(){
  if(gl_FragCoord.z>texelFetch(solids,ivec2(gl_FragCoord.xy),0).r)discard;
  float r=length(gl_PointCoord-.5);
  gl_FragColor=vec4(color,(exp(-r*35.)+.41*exp(-r*7.))*a*opacity);
}
`
