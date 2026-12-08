import {
  C as Color, D as DirectionalLight, V as Vector3, i as Vector2,
  aP as DataTexture, aT as DataUtils, aD as RenderTarget,
  aE as HalfFloatType, aQ as RGBAFormat, j as LinearSRGBColorSpace, u as LinearFilter,
  ak as ShaderMaterial, DepthTexture,
} from "./assets/three-Bi7HriD7.js";

const fullscreenVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

function createSunRays(composer, camera, sun, FullScreenQuad, mobile) {
  const target = new RenderTarget(1, 1, {type: HalfFloatType, depthBuffer: false});
  for (const buffer of [composer.renderTarget1, composer.renderTarget2]) {
    if (!buffer.depthTexture) buffer.depthTexture = new DepthTexture(buffer.width, buffer.height);
  }

  const scatter = new ShaderMaterial({
    vertexShader: fullscreenVertex,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      depthMap: {value: null}, source: {value: new Vector2()}, aspect: {value: 1},
      strength: {value: 0},
    },
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D depthMap;
      uniform vec2 source;
      uniform float aspect, strength;
      const int samples = ${mobile ? 24 : 48};

      void main() {
        vec2 ray = (source - vUv) * .95;
        float accumulated = 0.;
        // Offset samples per pixel so foreground edges do not form radial bands.
        float offset = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        for (int i = 0; i < samples; i++) {
          float fraction = (float(i) + offset) / float(samples);
          vec2 uv = vUv + fraction * ray;
          vec2 fromSun = (uv - source) * vec2(aspect, 1.);
          float distanceSquared = dot(fromSun, fromSun);
          float aperture = 2.4 * exp(-85. * distanceSquared) + exp(-12. * distanceSquared);
          float openSky = step(.999999, texture2D(depthMap, uv).r);
          vec2 inside = step(vec2(0.), uv) * step(uv, vec2(1.));
          accumulated += openSky * aperture * inside.x * inside.y * (1. - fraction * .65);
        }
        gl_FragColor = vec4(vec3(accumulated * strength / float(samples)), 1.);
      }
    `,
  });
  const composite = new ShaderMaterial({
    vertexShader: fullscreenVertex,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      sceneMap: {value: null}, rayMap: {value: target.texture}, depthMap: {value: null},
    },
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D sceneMap, rayMap, depthMap;
      void main() {
        vec4 color = texture2D(sceneMap, vUv);
        float sky = step(.999999, texture2D(depthMap, vUv).r);
        float rays = texture2D(rayMap, vUv).r;
        vec3 tint = mix(vec3(1., .79, .54), vec3(1., .96, .86), sky);
        color.rgb += tint * rays * mix(.63, 1., sky);
        gl_FragColor = color;
      }
    `,
  });
  const quad = new FullScreenQuad(scatter);
  const sunPosition = new Vector3();
  const pass = {
    enabled: false,
    needsSwap: true,
    amount: 0,
    setSize(width, height) {
      const scale = mobile ? .25 : .5;
      target.setSize(Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale)));
      scatter.uniforms.aspect.value = width / Math.max(1, height);
    },
    render(renderer, writeBuffer, readBuffer) {
      camera.updateMatrixWorld();
      sun.getWorldPosition(sunPosition);
      sunPosition.applyMatrix4(camera.matrixWorldInverse);
      const facing = Math.min(1, Math.max(0, -sunPosition.z / sunPosition.length() * 4));
      if (facing > 0) {
        sunPosition.applyMatrix4(camera.projectionMatrix);
        scatter.uniforms.source.value.set(sunPosition.x * .5 + .5, sunPosition.y * .5 + .5);
      }
      scatter.uniforms.strength.value = this.amount * facing * 1.28;
      scatter.uniforms.depthMap.value = readBuffer.depthTexture;
      quad.material = scatter;
      renderer.setRenderTarget(target);
      quad.render(renderer);

      composite.uniforms.sceneMap.value = readBuffer.texture;
      composite.uniforms.depthMap.value = readBuffer.depthTexture;
      quad.material = composite;
      renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
      quad.render(renderer);
    },
  };
  composer.insertPass(pass, 1);
  return pass;
}

export function createDaylight({
  scene, renderer, camera, rig, composer, bloom, grade, prompts, fullScreenQuad, flat,
}) {
  const nightBackground = scene.background;
  const nightFog = scene.fog.color.clone();
  const nightDensity = scene.fog.density;
  const nightEnvironment = scene.environmentIntensity;
  const nightExposure = renderer.toneMappingExposure;
  const nightBloom = {strength: bloom.strength, radius: bloom.radius, threshold: bloom.threshold};
  const skyColors = [
    [.018, .082, .198], [.042, .132, .258], [.118, .236, .368],
    [.35, .49, .64], [1.62, 1.64, 1.66], [3.45, 3.38, 3.26],
  ].map(rgb => new Color(...rgb));
  const skyPixels = new Uint16Array(skyColors.length * 4);
  const sky = new DataTexture(skyPixels, 1, skyColors.length, RGBAFormat, HalfFloatType);
  sky.colorSpace = LinearSRGBColorSpace;
  sky.minFilter = sky.magFilter = LinearFilter;
  const skyColor = new Color();

  const sun = new DirectionalLight("#ffdda1", 0);
  // Offset the source for Catlamp's home camera angle.
  sun.position.set(2.75, 1.51, -3.53);
  sun.target.position.set(-.12, .98, .38);
  Object.assign(sun.shadow.camera, {left: -3.1, right: 3.1, top: 3.6, bottom: -3.6, near: .5, far: 14});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.copy(rig.key?.shadow.mapSize ?? new Vector2(1024, 1024));
  sun.shadow.normalBias = .012;
  sun.shadow.bias = -.0002;
  sun.shadow.radius = 1.2;
  sun.castShadow = true;
  sun.shadow.autoUpdate = false;
  rig.rig.add(sun, sun.target);
  const rays = flat ? null : createSunRays(composer, camera, sun, fullScreenQuad, matchMedia("(pointer: coarse)").matches);

  const gi = rig.rig.getObjectByName("fast-gi");
  const ambientSky = gi.color.clone();
  const ambientGround = gi.groundColor.clone();
  const daySky = new Color(.84, .93, 1);
  const dayGround = new Color(.34, .44, .58);
  const fill = rig.rig.getObjectByName("street-night-fill");
  const dayFill = new Color(.98, .99, 1);
  const nightFill = fill.color.clone();
  const areas = Object.entries(rig.lights).map(([name, light]) => ({
    light, intensity: light.intensity,
    gain: /Shelf/.test(name) ? .55 : /Vending/.test(name) ? .30 : /Rock/.test(name) ? .18 : .05,
  }));
  const atmosphericLights = [];
  scene.traverse(object => {
    const uniforms = object.material?.uniforms;
    const gain = object.name === "haze-dome" ? uniforms?.uHazeGain :
      object.name === "soft-shaft" ? uniforms?.uStrength : null;
    if (gain) atmosphericLights.push({gain, night: gain.value});
  });
  const promptInks = prompts.children.map(mesh => ({color: mesh.material.color, night: mesh.material.color.clone()}));
  const dayInk = new Color(.60, .54, .44);

  let previous = -1;
  return function update(amount) {
    if (amount === previous) return;
    const sunActive = amount > .001;
    if (sunActive && previous <= .001) {
      sun.shadow.needsUpdate = true;
      renderer.shadowMap.needsUpdate = true;
    }
    sun.shadow.autoUpdate = sunActive;
    previous = amount;
    // HDR highlights reach full apparent brightness early under tone mapping.
    const skyBlend = Math.pow(amount, 1.65);

    if (sunActive) {
      skyColors.forEach((stop, index) => {
        skyColor.copy(nightBackground).lerp(stop, skyBlend);
        skyPixels.set([DataUtils.toHalfFloat(skyColor.r), DataUtils.toHalfFloat(skyColor.g),
          DataUtils.toHalfFloat(skyColor.b), 0x3c00], index * 4);
      });
      sky.needsUpdate = true;
    }
    scene.background = sunActive ? sky : nightBackground;
    scene.fog.color.copy(nightFog).lerp(skyColors[3], amount);
    scene.fog.density = nightDensity * (1 - amount);
    scene.environmentIntensity = nightEnvironment * (1 - .72 * amount);
    sun.intensity = 25.5 * amount;
    gi.color.copy(ambientSky).lerp(daySky, amount);
    gi.groundColor.copy(ambientGround).lerp(dayGround, amount);
    gi.intensity = 2 - 1.38 * amount;
    fill.color.copy(nightFill).lerp(dayFill, amount);
    fill.intensity = 6 - 5.72 * amount;
    for (const area of areas) area.light.intensity = area.intensity * (1 - (1 - area.gain) * amount);
    for (const {gain, night} of atmosphericLights) gain.value = night * (1 - amount);
    for (const {color, night} of promptInks) color.copy(night).lerp(dayInk, amount);

    renderer.toneMappingExposure = nightExposure + (flat ? 0 : .46 * amount);
    bloom.strength = nightBloom.strength * (1 - .48 * amount);
    bloom.radius = nightBloom.radius - .23 * amount;
    bloom.threshold = nightBloom.threshold + 2.45 * amount;
    grade.uniforms.uDay.value = amount;
    if (rays) {
      rays.amount = skyBlend;
      rays.enabled = sunActive;
    }
  };
}
