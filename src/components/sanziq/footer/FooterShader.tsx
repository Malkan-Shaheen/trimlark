import { useEffect, useRef } from 'react';

const vertexShader = `attribute vec4 aVertexPosition; void main() { gl_Position = aVertexPosition; }`;
const fragmentShader = `
  precision mediump float;
  uniform vec2 iResolution; uniform float iTime;
  float wave(float x) { return (cos(x) + cos(x * 1.37 + 1.1) + cos(x * 1.71 + 2.4)) / 3.0; }
  void main() {
    vec2 uv = gl_FragCoord.xy / iResolution.xy;
    vec2 point = (gl_FragCoord.xy - iResolution.xy * .5) / iResolution.x;
    vec3 bg = mix(vec3(.055, .105, .095), vec3(.115, .145, .105), uv.x);
    bg += vec3(.11, .075, .018) * smoothstep(.85, .15, length(uv - vec2(.84, .13)));
    float lines = 0.0;
    for (int index = 0; index < 9; index++) {
      float row = float(index) * .17 - .67;
      float curve = wave(point.x * 4.2 + iTime * .17 + float(index) * 1.9) * .075;
      lines += smoothstep(.008, 0.0, abs(point.y - row - curve));
    }
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    vec3 line = mix(vec3(.56, .68, .35), vec3(.88, .63, .20), uv.x);
    gl_FragColor = vec4(bg + line * lines * .36 + grain * .018, 1.0);
  }`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source); gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
  return shader;
}

/** Decorative WebGL texture, scoped exclusively to the SANZIQ footer. */
export function FooterShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aVertexPosition');
    const resolution = gl.getUniformLocation(program, 'iResolution');
    const time = gl.getUniformLocation(program, 'iTime');
    const startedAt = performance.now(); let frame = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(canvas.clientWidth * ratio)); const height = Math.max(1, Math.floor(canvas.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      gl.viewport(0, 0, width, height);
    };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    const render = (now: number) => { gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(position); gl.uniform2f(resolution, canvas.width, canvas.height); gl.uniform1f(time, (now - startedAt) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); frame = requestAnimationFrame(render); };
    frame = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); };
  }, []);
  return <canvas ref={canvasRef} className="szl-footer-shader" aria-hidden="true" />;
}
