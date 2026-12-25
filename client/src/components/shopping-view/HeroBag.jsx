import { useEffect, useRef } from "react";

// The local GLB has one unindexed triangle mesh with three tightly packed vec3 attributes.
function prepareBag(gl, data) {
  const header = new DataView(data);
  const size = header.getUint32(12, true);
  const model = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, size)));
  const program = gl.createProgram();
  function shader(type, source) {
    const part = gl.createShader(type);
    gl.shaderSource(part, source);
    gl.compileShader(part);
    gl.attachShader(program, part);
    gl.deleteShader(part);
  }

  shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal, color;
    uniform float angle;
    varying vec3 tint, direction;
    void main() {
      float c=cos(angle), s=sin(angle);
      mat3 turn=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
      mat3 tilt=mat3(1.,0.,0., 0.,.98,.2, 0.,-.2,.98);
      vec3 p=tilt*turn*position;
      gl_Position=vec4(p.x*.69,(p.y-.08)*.69,-p.z*.32,1.-p.z*.09);
      direction=tilt*turn*normal;
      tint=color;
    }
  `);
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 tint, direction;
    void main() {
      vec3 n=normalize(direction);
      if(n.z<0.) n=-n;
      vec3 light=normalize(vec3(-.6,.9,.75));
      float shine=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),24.);
      float rim=pow(1.-abs(n.z),3.);
      gl_FragColor=vec4(tint*(.64+.56*max(dot(n,light),0.))+vec3(1.,.8,.57)*(.32*shine+.18*rim),1.);
    }
  `);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("3D preview unavailable");
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(data, 28 + size), gl.STATIC_DRAW);
  const attributes = model.meshes[0].primitives[0].attributes;
  for (const [name, index] of Object.entries(attributes)) {
    const location = gl.getAttribLocation(program, name === "COLOR_0" ? "color" : name.toLowerCase());
    const view = model.bufferViews[model.accessors[index].bufferView];
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, view.byteOffset);
  }
  const angle = gl.getUniformLocation(program, "angle");
  return {
    draw(rotation) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(angle, rotation);
      gl.drawArrays(gl.TRIANGLES, 0, model.accessors[attributes.POSITION].count);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export default function HeroBag() {
  const canvas = useRef(null);
  useEffect(() => {
    const element = canvas.current;
    const gl = element.getContext("webgl", { antialias: true });
    if (!gl) return;
    const controller = new AbortController();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let bag, frame, pointer = 0, angle = -.45;
    function draw(time) {
      if (!bag) return;
      const target = reduce.matches ? -.45 : -.4 + Math.sin(time / 2000) * .32 + pointer;
      angle += (target - angle) * .075;
      bag.draw(angle);
      if (!reduce.matches) frame = requestAnimationFrame(draw);
    }
    function move(event) {
      pointer = (event.offsetX / element.clientWidth - .5) * 2;
    }
    function reset() { pointer = 0; }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    fetch("/handbag.glb", { signal: controller.signal })
      .then(response => response.arrayBuffer())
      .then(data => {
        if (controller.signal.aborted) return;
        bag = prepareBag(gl, data);
        observer.observe(element);
        element.addEventListener("pointermove", move);
        element.addEventListener("pointerleave", reset);
      })
      .catch(() => { element.hidden = true; });
    return () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", reset);
      bag?.dispose();
    };
  }, []);

  return (
    <canvas ref={canvas} width="800" height="800" aria-hidden="true"
      className="hero-bag absolute right-0 top-3 w-[46%] drop-shadow-2xl sm:right-[4%] sm:top-auto sm:w-[43%] sm:max-w-[460px]" />
  );
}
