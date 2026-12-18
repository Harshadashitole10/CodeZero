import React, { useEffect, useRef } from 'react';

// Procedural gold strands rendered as additive WebGL line strips.
export default function Fibres({ story = 0 }) {
  const ref = useRef(null), phase = useRef(story);
  phase.current = story;
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) return;
    const shader = (type, source) => {
      const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s;
    };
    const program = gl.createProgram();
    const vs = shader(gl.VERTEX_SHADER, `#version 300 es
      in vec2 a; uniform float t; uniform float p; uniform float aspect;
      void main(){
        float u=a.x; float seed=a.y;
        float angle=(seed-.5)*2.5;
        float wave=sin(u*5.0+seed*15.0-t*.65)*.045*u;
        float x=1.16-u*2.15;
        float y=-.12+sin(angle)*u*1.15+wave;
        float twist=sin(u*3.14159*2.0+seed*6.283)*.42;
        y=mix(y,twist,clamp(p*.28,0.,1.));
        gl_Position=vec4(x,y,0.,1.);
      }`);
    const fs = shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision mediump float; out vec4 color;
      void main(){color=vec4(.32,.18,.055,.19);}`);
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    const count=220, seg=64, data=new Float32Array(count*(seg+1)*2);
    for(let i=0;i<count;i++) for(let j=0;j<=seg;j++){
      const k=(i*(seg+1)+j)*2; data[k]=j/seg; data[k+1]=((i*73)%count+.5)/count;
    }
    const buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    gl.useProgram(program);
    const loc=gl.getAttribLocation(program,'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const t=gl.getUniformLocation(program,'t'), p=gl.getUniformLocation(program,'p');
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    function draw(ms){
      const d=Math.min(devicePixelRatio,1.6), w=Math.max(1,Math.round(canvas.clientWidth*d)), h=Math.max(1,Math.round(canvas.clientHeight*d));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(t,reduced?0:ms/1000);gl.uniform1f(p,phase.current);
      for(let i=0;i<count;i++) gl.drawArrays(gl.LINE_STRIP,i*(seg+1),seg+1);
      if(!reduced) frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
    return ()=>{cancelAnimationFrame(frame);gl.deleteBuffer(buf);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
  },[]);
  return <canvas className="fibres" ref={ref} aria-hidden="true"/>;
}
