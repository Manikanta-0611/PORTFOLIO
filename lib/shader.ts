/** Splits a combined .glsl file into the two stages three.js expects. */
export const stages = (source: string) => ({
  vertexShader: `#define VERTEX_STAGE\n${source}`,
  fragmentShader: `#define FRAGMENT_STAGE\n${source}`,
});
