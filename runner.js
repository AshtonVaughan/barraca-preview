// The table runner: a strip of azulejo tiles that lies along a curve and moves like cloth.
(()=>{const still=matchMedia('(prefers-reduced-motion: reduce)');
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 R;uniform float t,H,A,L,Y0,Y1,P,D;uniform sampler2D S;out vec4 o;
float c(float x){return mix(Y0,Y1,x/R.x)+A*sin(6.2832*x/L+P+t*.22)+A*.28*sin(6.2832*x/(L*.47)+P*1.7-t*.31);}
float s(float x){return (c(x+1.)-c(x-1.))*.5;}
vec4 strip(vec2 q,float e){float x=q.x,k,d;for(int i=0;i<3;i++){k=s(x);d=q.y-c(x);x=x+((q.x-x)+d*k)/(1.+k*k);}
 k=s(x);vec2 f=vec2(x,c(x));d=sign(q.y-f.y)*length(q-f);
 float h=H*(1.+.07*sin(x/L*9.+P+t*.3)),v=d/h;return vec4(x,v,k,(1.-smoothstep(h-.7*e,h+.7*e,abs(d))));}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;
 if(abs(q.y-c(q.x))>H*3.2){o=vec4(0.);return;}
 vec4 m=strip(q,1./D);float u=m.x*1.06+t*5.,v=m.y;
 float edge=abs(v);vec3 col=texture(S,vec2(u/(H*.86*12.),(v/.86+1.)*.5)).rgb;
 vec3 band=mix(vec3(.984,.988,.984),vec3(.09,.227,.388),step(.94,edge));col=mix(col,band,smoothstep(.862,.874,edge));
 float l=1.-m.z*.42+.05*sin(m.x/L*18.+t*.3);col*=clamp(l,.74,1.16);
 vec4 g=strip(q-vec2(0.,H*.16),H*.42);float sh=g.w*.2*(1.-m.w);
 float a=m.w+sh;o=vec4(mix(vec3(.06,.14,.24)*sh,col,m.w),a);}`;
function make(cv){const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n),d=cv.dataset;let seen=false,raf=0,w=0,h=0,dpr=1,drop=0,t0=performance.now()-(+d.t||0)*1000;
 const im=new Image();im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
  size();const ro=new ResizeObserver(size);ro.observe(cv);if(d.clear)document.querySelectorAll(d.clear).forEach(e=>ro.observe(e));document.fonts?.ready.then(size);new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()},{rootMargin:'80px'}).observe(cv);still.addEventListener('change',go);cv.classList.add('on')};im.src=d.src;
 // Slide the whole curve down until it clears the text it runs beneath, at every point of its movement.
 const g=(k,f)=>+((w<700&&d[k+'S'])||d[k]||f),half=()=>g('half',.13)*(w<700?w:Math.min(w,1700));
 function clear(){drop=0;if(!d.clear)return;const o=cv.getBoundingClientRect(),H=half()*1.07,A=g('amp',.12)*h,L=g('len',1)*w,a=g('from',.6)*h,b=g('to',.4)*h,P=g('phase',0),C=(x,t)=>a+(b-a)*x/w+A*Math.sin(6.2832*x/L+P+t*.22)+A*.28*Math.sin(6.2832*x/(L*.47)+P*1.7-t*.31);
  document.querySelectorAll(d.clear).forEach(e=>{const q=e.getBoundingClientRect(),y=q.bottom-o.top+26;if(y<0||q.top>o.bottom)return;for(let x=q.left-o.left-10;x<q.right-o.left+30;x+=18)for(let t=0;t<100;t+=3){const k=(C(x+1,t)-C(x-1,t))/2;drop=Math.max(drop,y-(C(x,t)-H*Math.hypot(1,k)))}})}
 function size(){w=cv.clientWidth;h=cv.clientHeight;clear();dpr=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);gl.viewport(0,0,cv.width,cv.height);draw()}
 function draw(){if(!w)return;const H=half();
  gl.uniform2f(U('R'),w,h);gl.uniform1f(U('D'),dpr);gl.uniform1f(U('t'),(performance.now()-t0)/1000);gl.uniform1f(U('H'),H);gl.uniform1f(U('A'),g('amp',.12)*h);gl.uniform1f(U('L'),g('len',1)*w);gl.uniform1f(U('Y0'),g('from',.6)*h+drop);gl.uniform1f(U('Y1'),g('to',.4)*h+drop);gl.uniform1f(U('P'),g('phase',0));
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}
 function loop(){raf=0;draw();go()}function go(){if(seen&&!still.matches&&!raf)raf=requestAnimationFrame(loop)}}
document.querySelectorAll('canvas[data-runner]').forEach(c=>{try{make(c)}catch(e){console.warn('runner',e)}})})();
