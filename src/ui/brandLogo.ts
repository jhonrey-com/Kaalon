const SVG_NS = 'http://www.w3.org/2000/svg';

export const KAALON_LOGO_SVG_STRING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="64" height="64" style="width:100%;height:100%;display:block;" fill="none">
  <rect x="8" y="8" width="240" height="240" rx="48" fill="#0b0d12"/>
  <path d="M44 40 L56 28 H84 V228 H56 L44 216 Z" fill="#f8fafc"/>
  <path d="M96 124 L172 28 H216 L140 124 Z" fill="#3b82f6"/>
  <path d="M96 132 H140 L216 228 H172 Z" fill="#cbd5e1"/>
</svg>`;

export function createKaalonLogo(size = 28): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 256 256');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('kaalon-brand-svg');

  const spine = document.createElementNS(SVG_NS, 'path');
  spine.classList.add('kaalon-brand-spine');
  spine.setAttribute('d', 'M44 40 L56 28 H84 V228 H56 L44 216 Z');
  spine.setAttribute('fill', '#f8fafc');

  const upperWing = document.createElementNS(SVG_NS, 'path');
  upperWing.setAttribute('d', 'M96 124 L172 28 H216 L140 124 Z');
  upperWing.setAttribute('fill', '#3b82f6');

  const lowerLeg = document.createElementNS(SVG_NS, 'path');
  lowerLeg.classList.add('kaalon-brand-leg');
  lowerLeg.setAttribute('d', 'M96 132 H140 L216 228 H172 Z');
  lowerLeg.setAttribute('fill', '#cbd5e1');

  svg.append(spine, upperWing, lowerLeg);
  return svg;
}
