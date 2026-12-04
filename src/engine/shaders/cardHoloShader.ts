import * as THREE from 'three';
import type { BorderStyle, FoilType } from '../../types/card';

export function foilTypeToIndex(foil: FoilType): number {
  switch (foil) {
    case 'matte':
      return 0;
    case 'diagonal':
      return 1;
    case 'textured':
      return 2;
    case 'cosmos':
      return 3;
    case 'rainbow':
      return 4;
    case 'gold':
      return 5;
  }
}

export function borderStyleToIndex(border: BorderStyle): number {
  switch (border) {
    case 'silver':
      return 1;
    case 'gold':
      return 2;
    case 'holo':
      return 3;
    case 'none':
      return 0;
  }
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalDir = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFoilType;
  uniform float uIntensity;
  uniform float uBorderStyle;
  uniform float uIsFullArt;
  uniform float uClipRounded;
  uniform float uApplyHolo;
  uniform float uTime;
  uniform vec2 uTilt;

  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vViewDir;

  // 2D 雜湊與平滑雜訊
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 hash22(vec2 p) {
    vec3 a = fract(vec3(p.xyx) * vec3(123.34, 234.34, 345.65));
    a += dot(a, a + 34.45);
    return fract(vec2(a.x * a.y, a.y * a.z));
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // 光譜彩虹色轉換 (cosine palette)
  vec3 rainbowSpectrum(float t) {
    vec3 a = vec3(0.55, 0.55, 0.58);
    vec3 b = vec3(0.45, 0.45, 0.45);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.00, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
  }

  // 卡片圓角 SDF (63:88 比例)
  float roundedCardAlpha(vec2 uv) {
    vec2 size = vec2(1.0, 1056.0 / 756.0);
    vec2 p = (uv - 0.5) * size;
    vec2 halfSize = size * 0.5 - vec2(0.052);
    float dist = length(max(abs(p) - halfSize, 0.0)) + min(max(abs(p).x - halfSize.x, abs(p).y - halfSize.y), 0.0) - 0.052;
    return 1.0 - smoothstep(-0.004, 0.004, dist);
  }

  // 計算是否位於外邊框帶（用於加強邊框金屬反光）
  float borderMask(vec2 uv) {
    if (uBorderStyle < 0.5) return 0.0;
    float bw = mix(0.037, 0.024, uIsFullArt);
    float bh = bw * (756.0 / 1056.0);
    float dx = min(uv.x, 1.0 - uv.x);
    float dy = min(uv.y, 1.0 - uv.y);
    float d = min(dx / bw, dy / bh);
    return 1.0 - smoothstep(0.92, 1.06, d);
  }

  // 日系 SAR 精雕細紋微浮雕高度場（流暢指紋波浪等高線 + 細斜向織紋）
  float sarEtchHeight(vec2 uv) {
    vec2 q = (uv - 0.5) * vec2(1.0, 1.397);
    vec2 warp = vec2(
      sin(q.y * 5.2 + q.x * 2.4) * 0.042 + cos(q.x * 6.8 - q.y * 3.1) * 0.02,
      cos(q.x * 4.9 - q.y * 2.6) * 0.042 + sin(q.y * 6.4 + q.x * 2.9) * 0.02
    );
    vec2 wq = q + warp;
    float flow = sin(length(wq - vec2(0.0, -0.06)) * 210.0 + sin(wq.x * 16.0) * 1.4);
    float weave = sin((q.x * 0.866 + q.y * 0.5) * 260.0) * 0.28;
    return flow * 0.78 + weave;
  }

  // 奢華 24K 燙金精工微浮雕高度場（高頻拉絲 + 菱形 Guilloché + 放射狀微光波紋）
  float goldFoilHeight(vec2 uv) {
    vec2 q = (uv - 0.5) * vec2(1.0, 1.397);
    float brush = sin((q.x * 0.707 + q.y * 0.707) * 280.0);
    float guilloche = sin((q.x * 0.88 - q.y * 0.48) * 165.0) * cos((q.x * 0.48 + q.y * 0.88) * 165.0);
    float sunburst = sin(atan(q.y, q.x) * 48.0 + length(q) * 42.0);
    return brush * 0.48 + guilloche * 0.36 + sunburst * 0.16;
  }

  void main() {
    vec4 texColor = texture2D(uMap, vUv);

    float cardAlpha = 1.0;
    if (uClipRounded > 0.5) {
      cardAlpha = roundedCardAlpha(vUv);
    }

    float finalAlpha = texColor.a * cardAlpha;
    if (finalAlpha < 0.01) discard;

    vec3 baseRgb = texColor.rgb;
    vec2 tilt = uTilt;
    float tiltMag = length(tilt);
    float viewDot = clamp(dot(normalize(vNormalDir), normalize(vViewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - viewDot, 2.6);

    // 柔和物理高光點，跟隨卡片傾斜方向移動（靜止時微偏上方，確保載入即可見光澤）
    vec2 lightPos = vec2(0.46, 0.36) + vec2(-tilt.y * 0.7, tilt.x * 0.7);
    float spot = exp(-dot(vUv - lightPos, vUv - lightPos) * 4.2);

    if (uApplyHolo < 0.5) {
      // 前景關閉閃卡特效時，只保留極細微的自然環境光感
      vec3 crisp = baseRgb + vec3(spot * 0.06 + fresnel * 0.05);
      gl_FragColor = vec4(crisp, finalAlpha);
      return;
    }

    vec3 holoAdd = vec3(0.0);
    float bMask = borderMask(vUv);

    if (uFoilType < 0.5) {
      // 0: 霧面緞光 (Matte Satin)
      holoAdd = vec3(spot * 0.14 + fresnel * 0.12) * uIntensity;
    } else if (uFoilType < 1.5) {
      // 1: 經典斜紋雷射 (Diagonal Holo)
      float diag = vUv.x * 1.15 + vUv.y * 0.95;
      float beam = sin(diag * 14.0 + tilt.y * 5.0 - tilt.x * 3.5);
      float fineBars = 0.5 + 0.5 * sin(diag * 110.0 + tilt.y * 8.0);
      float sweep = exp(-pow(fract(diag * 0.8 + tilt.y * 0.7 - tilt.x * 0.4) - 0.5, 2.0) * 18.0);
      vec3 spec = rainbowSpectrum(diag * 1.1 + tilt.y * 0.65 + tilt.x * 0.35);
      holoAdd = spec * (0.28 + 0.45 * fineBars) * (0.35 + 0.65 * (0.5 + 0.5 * beam)) * uIntensity;
      holoAdd += vec3(1.0, 0.98, 0.95) * sweep * 0.28 * uIntensity;
    } else if (uFoilType < 2.5) {
      // 2: SAR 精雕細紋壓紋 (Textured Etch - Analytical Heightfield Normal)
      float eps = 0.0012;
      float hC = sarEtchHeight(vUv);
      float hX = sarEtchHeight(vUv + vec2(eps, 0.0));
      float hY = sarEtchHeight(vUv + vec2(0.0, eps));
      vec3 etchNormal = normalize(vec3((hC - hX) * 14.0, (hC - hY) * 14.0, 1.0));

      vec3 lightDir = normalize(vec3(-tilt.y * 1.6 + 0.15, tilt.x * 1.6 + 0.25, 1.0));
      vec3 halfVec = normalize(lightDir + normalize(vViewDir));
      float ridgeSpec = pow(max(dot(etchNormal, halfVec), 0.0), 18.0);
      float ridgeEdge = smoothstep(0.25, 0.92, abs(hC));

      float diagPos = vUv.x * 0.72 + vUv.y * 0.52 + tilt.y * 0.65 - tilt.x * 0.45;
      float sweepBand = exp(-pow(fract(diagPos) - 0.5, 2.0) * 10.5);
      vec3 irid = rainbowSpectrum(diagPos * 1.45 + dot(etchNormal.xy, vec2(0.32, 0.24)));

      float sheenMask = ridgeSpec * (0.38 + 0.62 * sweepBand) * (0.45 + 0.55 * ridgeEdge);
      holoAdd = mix(vec3(0.95, 0.97, 1.0), irid, 0.62) * sheenMask * 0.82 * uIntensity;
      holoAdd += irid * sweepBand * ridgeEdge * 0.14 * uIntensity;
    } else if (uFoilType < 3.5) {
      // 3: 星塵閃粉 (Cosmos Sparkle)
      vec2 gridUv = vUv * vec2(15.0, 21.0);
      vec2 cellId = floor(gridUv);
      vec2 cellUv = fract(gridUv) - 0.5;
      vec2 rnd = hash22(cellId);
      vec2 starPos = (rnd - 0.5) * 0.68;
      float d = length(cellUv - starPos);
      float twinkle = pow(max(0.0, sin(rnd.x * 12.0 + tilt.y * 8.0 + tilt.x * 6.0 + uTime * 1.4)), 6.0);
      float starCore = exp(-d * d * 85.0) * (0.25 + 1.35 * twinkle);
      // 十字星芒
      vec2 sp = abs(cellUv - starPos);
      float starCross = exp(-sp.x * 48.0) * exp(-sp.y * 9.0) + exp(-sp.y * 48.0) * exp(-sp.x * 9.0);
      float sparkle = starCore + starCross * twinkle * 0.65;

      // 第二層細微星塵
      vec2 grid2 = vUv * vec2(28.0, 38.0);
      float r2 = hash21(floor(grid2));
      float d2 = length(fract(grid2) - 0.5);
      float dust = step(0.72, r2) * exp(-d2 * d2 * 70.0) * (0.3 + 0.7 * sin(r2 * 25.0 + tilt.x * 10.0));

      vec3 nebula = rainbowSpectrum(vUv.x * 0.6 + vUv.y * 0.8 + tilt.y * 0.5 + rnd.y * 0.25);
      holoAdd = nebula * (0.22 * spot + 0.14 * fresnel) * uIntensity;
      holoAdd += mix(vec3(1.0), nebula, 0.45) * (sparkle * 0.85 + dust * 0.55) * uIntensity;
    } else if (uFoilType < 4.5) {
      // 4: 彩虹炫彩 (Rainbow Prism)
      float wave = sin(vUv.x * 9.0 + tilt.y * 5.0) * cos(vUv.y * 9.0 - tilt.x * 5.0);
      float diamond = abs(sin((vUv.x + vUv.y) * 55.0)) * abs(sin((vUv.x - vUv.y) * 55.0));
      vec3 prism = rainbowSpectrum(vUv.x * 0.9 + vUv.y * 0.7 + wave * 0.18 + tilt.y * 0.95 - tilt.x * 0.6);
      holoAdd = prism * (0.35 + 0.45 * diamond + 0.35 * spot) * uIntensity;
      holoAdd += vec3(1.0) * spot * 0.22 * uIntensity;
    } else {
      // 5: 24K 鎏金精工燙金 (Gold Foil - Analytical Heightfield + Luminance Specular)
      float eps = 0.0011;
      float gC = goldFoilHeight(vUv);
      float gX = goldFoilHeight(vUv + vec2(eps, 0.0));
      float gY = goldFoilHeight(vUv + vec2(0.0, eps));
      vec3 goldNormal = normalize(vec3((gC - gX) * 12.0, (gC - gY) * 12.0, 1.0));

      vec3 lightDir = normalize(vec3(-tilt.y * 1.55 + 0.18, tilt.x * 1.55 + 0.22, 1.0));
      vec3 halfVec = normalize(lightDir + normalize(vViewDir));
      float goldSpec = pow(max(dot(goldNormal, halfVec), 0.0), 14.0);

      float luma = dot(baseRgb, vec3(0.299, 0.587, 0.114));
      float lumaWeight = mix(0.32, 1.15, smoothstep(0.08, 0.88, luma));

      float diag1 = vUv.x * 0.85 + vUv.y * 0.62 + tilt.y * 0.72 - tilt.x * 0.35;
      float diag2 = vUv.x * 0.62 - vUv.y * 0.78 - tilt.y * 0.45 + tilt.x * 0.55;
      float sweep1 = exp(-pow(fract(diag1) - 0.5, 2.0) * 14.0);
      float sweep2 = exp(-pow(fract(diag2 * 0.85) - 0.5, 2.0) * 18.0) * 0.55;
      float sweepMix = clamp(sweep1 + sweep2, 0.0, 1.2);

      // 僅在光束範圍內閃耀的極細金箔微粒
      vec2 dustGrid = vUv * vec2(32.0, 44.0);
      float dustRand = hash21(floor(dustGrid));
      float dustDist = length(fract(dustGrid) - 0.5);
      float goldDust = step(0.84, dustRand) * exp(-dustDist * dustDist * 95.0) * (0.2 + 0.8 * sweepMix);

      vec3 bronzeGold = vec3(0.88, 0.64, 0.16);
      vec3 brightGold = vec3(1.0, 0.88, 0.46);
      vec3 champagneGold = vec3(1.0, 0.97, 0.82);

      // 克制暖金加乘，保持原圖膚色與暗部對比不發黃發濁
      baseRgb = mix(baseRgb, baseRgb * vec3(1.05, 0.99, 0.90), 0.24 * uIntensity);

      float foilTone = clamp(0.5 + 0.5 * gC, 0.0, 1.0);
      vec3 metalColor = mix(bronzeGold, brightGold, foilTone);
      metalColor = mix(metalColor, champagneGold, smoothstep(0.35, 0.95, goldSpec * sweepMix));

      holoAdd = metalColor * (goldSpec * 0.52 + sweepMix * 0.36 + spot * 0.16) * lumaWeight * uIntensity;
      holoAdd += champagneGold * goldDust * 0.65 * uIntensity;
    }

    // 外框金屬強化反光
    if (bMask > 0.01) {
      vec3 borderShine = vec3(spot * 0.45 + fresnel * 0.3);
      if (uBorderStyle > 2.5) {
        borderShine = rainbowSpectrum(vUv.x + vUv.y + tilt.y * 1.2) * (0.45 + 0.5 * spot);
      } else if (uBorderStyle > 1.5) {
        borderShine = vec3(1.0, 0.88, 0.45) * (0.35 + 0.55 * spot);
      }
      holoAdd += borderShine * bMask * (0.35 + 0.65 * uIntensity);
    }

    // 柔和物理炫光與邊緣 Fresnel
    vec3 finalRgb = baseRgb + holoAdd + vec3(spot * 0.1 + fresnel * 0.14);
    gl_FragColor = vec4(clamp(finalRgb, 0.0, 1.0), finalAlpha);
  }
`;

export function createCardHoloMaterial(
  texture: THREE.Texture,
  options: {
    clipRounded?: boolean;
    applyHolo?: boolean;
  } = {}
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uMap: { value: texture },
      uFoilType: { value: 1 },
      uIntensity: { value: 0.85 },
      uBorderStyle: { value: 1 },
      uIsFullArt: { value: 0 },
      uClipRounded: { value: options.clipRounded === false ? 0.0 : 1.0 },
      uApplyHolo: { value: options.applyHolo === false ? 0.0 : 1.0 },
      uTime: { value: 0 },
      uTilt: { value: new THREE.Vector2(0, 0) },
    },
  });
}
