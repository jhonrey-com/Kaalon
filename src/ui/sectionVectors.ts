const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  return node;
}

function rect(x: number, y: number, w: number, h: number, fill: string, rx = 3, stroke?: string): SVGElement {
  const attrs: Record<string, string> = {
    x: String(x),
    y: String(y),
    width: String(w),
    height: String(h),
    rx: String(rx),
    fill,
  };
  if (stroke) {
    attrs.stroke = stroke;
    attrs['stroke-width'] = '1';
  }
  return el('rect', attrs);
}

function bar(x: number, y: number, w: number, h = 4, fill = 'var(--vec-muted)'): SVGElement {
  return rect(x, y, w, h, fill, h / 2);
}

export function createSectionVectorSvg(sectionId: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 108');
  svg.setAttribute('width', '240');
  svg.setAttribute('height', '108');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('sec-vector-svg');

  // Theme-aware architectural backdrop frame
  svg.appendChild(rect(0, 0, 240, 108, 'var(--vec-bg)', 4));

  switch (sectionId) {
    case 'navbar-pro': {
      svg.append(
        rect(12, 36, 216, 36, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(22, 46, 16, 16, 'var(--accent)', 4),
        bar(44, 52, 26, 4, 'var(--vec-ink)'),
        bar(90, 52, 20, 3, 'var(--vec-muted)'),
        bar(116, 52, 22, 3, 'var(--vec-muted)'),
        bar(144, 52, 18, 3, 'var(--vec-muted)'),
        rect(180, 45, 38, 18, 'var(--accent)', 4)
      );
      break;
    }
    case 'navbar-centered': {
      svg.append(
        rect(12, 32, 216, 44, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        bar(98, 41, 44, 5, 'var(--vec-ink)'),
        bar(62, 57, 22, 3, 'var(--vec-muted)'),
        bar(92, 57, 24, 3, 'var(--vec-muted)'),
        bar(124, 57, 22, 3, 'var(--vec-muted)'),
        bar(154, 57, 24, 3, 'var(--vec-muted)')
      );
      break;
    }
    case 'hero-centered': {
      svg.append(
        bar(64, 24, 112, 8, 'var(--vec-ink)'),
        bar(82, 37, 76, 7, 'var(--vec-ink)'),
        bar(56, 52, 128, 3, 'var(--vec-muted)'),
        bar(72, 59, 96, 3, 'var(--vec-muted)'),
        rect(72, 72, 44, 15, 'var(--accent)', 4),
        rect(124, 72, 44, 15, 'var(--vec-surface)', 4, 'var(--vec-border)')
      );
      break;
    }
    case 'hero-split': {
      svg.append(
        bar(16, 22, 86, 7, 'var(--vec-ink)'),
        bar(16, 33, 68, 7, 'var(--vec-ink)'),
        bar(16, 47, 94, 3, 'var(--vec-muted)'),
        bar(16, 54, 78, 3, 'var(--vec-muted)'),
        rect(16, 68, 42, 15, 'var(--accent)', 4),
        rect(64, 68, 36, 15, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        rect(122, 18, 102, 72, 'var(--vec-surface)', 6, 'var(--vec-border)'),
        rect(130, 26, 86, 12, 'var(--vec-surface)', 3),
        rect(130, 44, 40, 38, 'var(--vec-surface)', 3, 'var(--vec-border)'),
        rect(176, 44, 40, 38, 'var(--vec-surface)', 3, 'var(--accent)')
      );
      break;
    }
    case 'features-2col': {
      svg.append(
        bar(84, 14, 72, 5, 'var(--vec-ink)'),
        rect(18, 28, 96, 64, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(28, 38, 16, 16, 'var(--accent-tint)', 4),
        bar(28, 62, 56, 5, 'var(--vec-ink)'),
        bar(28, 72, 74, 3, 'var(--vec-muted)'),
        bar(28, 79, 60, 3, 'var(--vec-muted)'),
        rect(126, 28, 96, 64, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(136, 38, 16, 16, 'var(--accent-tint)', 4),
        bar(136, 62, 56, 5, 'var(--vec-ink)'),
        bar(136, 72, 74, 3, 'var(--vec-muted)'),
        bar(136, 79, 60, 3, 'var(--vec-muted)')
      );
      break;
    }
    case 'features-3col': {
      svg.append(bar(84, 14, 72, 5, 'var(--vec-ink)'));
      for (let i = 0; i < 3; i++) {
        const x = 16 + i * 71;
        svg.append(
          rect(x, 28, 64, 64, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          rect(x + 10, 38, 12, 12, 'var(--accent)', 3),
          bar(x + 10, 58, 38, 4, 'var(--vec-ink)'),
          bar(x + 10, 68, 44, 3, 'var(--vec-muted)'),
          bar(x + 10, 75, 36, 3, 'var(--vec-muted)')
        );
      }
      break;
    }
    case 'bento-grid': {
      svg.append(
        rect(16, 16, 134, 36, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        bar(26, 26, 62, 5, 'var(--vec-ink)'),
        bar(26, 36, 92, 3, 'var(--vec-muted)'),
        rect(158, 16, 66, 36, 'var(--vec-surface)', 5, 'var(--accent)'),
        bar(168, 28, 38, 5, 'var(--vec-ink)'),
        rect(16, 58, 66, 34, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        bar(26, 70, 42, 4, 'var(--vec-ink)'),
        rect(90, 58, 134, 34, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        bar(100, 68, 56, 5, 'var(--vec-ink)'),
        bar(100, 78, 96, 3, 'var(--vec-muted)')
      );
      break;
    }
    case 'media-split': {
      svg.append(
        rect(16, 20, 96, 68, 'var(--vec-surface)', 6, 'var(--vec-border)'),
        el('circle', { cx: '42', cy: '44', r: '8', fill: 'var(--accent)' }),
        el('path', { d: 'M24 78 L52 54 L72 68 L88 56 L104 78 Z', fill: 'var(--vec-border)' }),
        bar(128, 28, 74, 6, 'var(--vec-ink)'),
        bar(128, 42, 92, 3, 'var(--vec-muted)'),
        bar(128, 49, 84, 3, 'var(--vec-muted)'),
        bar(128, 56, 68, 3, 'var(--vec-muted)'),
        rect(128, 70, 46, 14, 'var(--accent)', 4)
      );
      break;
    }
    case 'steps-timeline': {
      svg.append(el('line', { x1: '48', y1: '36', x2: '192', y2: '36', stroke: 'var(--vec-border)', 'stroke-width': '2' }));
      for (let i = 0; i < 3; i++) {
        const cx = 48 + i * 72;
        svg.append(
          el('circle', { cx: String(cx), cy: '36', r: '10', fill: 'var(--vec-surface)', stroke: 'var(--accent)', 'stroke-width': '1.5' }),
          bar(cx - 22, 58, 44, 4, 'var(--vec-ink)'),
          bar(cx - 26, 68, 52, 3, 'var(--vec-muted)'),
          bar(cx - 18, 75, 36, 3, 'var(--vec-muted)')
        );
      }
      break;
    }
    case 'gallery-grid': {
      for (let i = 0; i < 4; i++) {
        const x = 16 + i * 54;
        svg.append(
          rect(x, 22, 46, 64, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          rect(x + 6, 28, 34, 34, 'var(--vec-surface)', 3),
          bar(x + 6, 68, 28, 3, 'var(--vec-ink)'),
          bar(x + 6, 75, 20, 3, 'var(--vec-muted)')
        );
      }
      break;
    }
    case 'stats-strip': {
      svg.append(rect(14, 24, 212, 60, 'var(--vec-surface)', 6, 'var(--vec-border)'));
      for (let i = 0; i < 4; i++) {
        const x = 28 + i * 50;
        svg.append(bar(x, 42, 30, 8, 'var(--accent)'), bar(x, 58, 36, 3, 'var(--vec-muted)'));
      }
      break;
    }
    case 'testimonial-grid': {
      for (let i = 0; i < 2; i++) {
        const x = 18 + i * 108;
        svg.append(
          rect(x, 22, 96, 64, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          bar(x + 12, 34, 72, 3, 'var(--vec-ink)'),
          bar(x + 12, 42, 64, 3, 'var(--vec-muted)'),
          bar(x + 12, 50, 50, 3, 'var(--vec-muted)'),
          el('circle', { cx: String(x + 20), cy: '70', r: '7', fill: 'var(--accent)' }),
          bar(x + 32, 68, 38, 4, 'var(--vec-ink)')
        );
      }
      break;
    }
    case 'pricing-tiers': {
      for (let i = 0; i < 3; i++) {
        const x = 16 + i * 71;
        const featured = i === 1;
        svg.append(
          rect(x, 16, 64, 76, 'var(--vec-surface)', 5, featured ? 'var(--accent)' : 'var(--vec-border)'),
          bar(x + 12, 26, 28, 4, 'var(--vec-muted)'),
          bar(x + 12, 36, 34, 7, 'var(--vec-ink)'),
          bar(x + 12, 50, 40, 3, 'var(--vec-muted)'),
          bar(x + 12, 57, 36, 3, 'var(--vec-muted)'),
          rect(x + 10, 72, 44, 12, featured ? 'var(--accent)' : 'var(--vec-surface)', 3)
        );
      }
      break;
    }
    case 'comparison-table': {
      svg.append(
        rect(16, 16, 208, 76, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(16, 16, 208, 18, 'var(--vec-surface)', 5)
      );
      for (let r = 0; r < 3; r++) {
        const y = 42 + r * 16;
        svg.append(
          bar(26, y, 64, 4, 'var(--vec-muted)'),
          el('circle', { cx: '132', cy: String(y + 2), r: '3', fill: 'var(--accent)' }),
          el('circle', { cx: '184', cy: String(y + 2), r: '3', fill: 'var(--success)' })
        );
      }
      break;
    }
    case 'faq-stack': {
      svg.append(bar(84, 14, 72, 5, 'var(--vec-ink)'));
      for (let r = 0; r < 3; r++) {
        const y = 28 + r * 22;
        svg.append(
          rect(24, y, 192, 17, 'var(--vec-surface)', 4, 'var(--vec-border)'),
          bar(34, y + 7, 92, 4, 'var(--vec-ink)'),
          bar(196, y + 7, 10, 3, 'var(--vec-muted)')
        );
      }
      break;
    }
    case 'contact-split': {
      svg.append(
        bar(18, 24, 68, 6, 'var(--vec-ink)'),
        bar(18, 36, 84, 3, 'var(--vec-muted)'),
        bar(18, 44, 72, 3, 'var(--vec-muted)'),
        rect(118, 16, 104, 76, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(128, 26, 84, 12, 'var(--vec-bg)', 3, 'var(--vec-border)'),
        rect(128, 44, 84, 22, 'var(--vec-bg)', 3, 'var(--vec-border)'),
        rect(128, 72, 46, 12, 'var(--accent)', 3)
      );
      break;
    }
    case 'newsletter-band': {
      svg.append(
        rect(20, 26, 200, 56, 'var(--vec-surface)', 6, 'var(--vec-border)'),
        bar(64, 38, 112, 5, 'var(--vec-ink)'),
        rect(48, 52, 98, 16, 'var(--vec-bg)', 4, 'var(--vec-border)'),
        rect(152, 52, 40, 16, 'var(--accent)', 4)
      );
      break;
    }
    case 'cta-band': {
      svg.append(
        rect(20, 20, 200, 68, 'var(--vec-surface)', 6, 'var(--accent)'),
        bar(64, 34, 112, 6, 'var(--vec-ink)'),
        bar(78, 46, 84, 3, 'var(--vec-muted)'),
        rect(86, 60, 68, 16, 'var(--accent)', 4)
      );
      break;
    }
    case 'cta-split': {
      svg.append(
        rect(16, 26, 208, 56, 'var(--vec-surface)', 6, 'var(--vec-border)'),
        bar(28, 42, 84, 6, 'var(--vec-ink)'),
        bar(28, 54, 102, 3, 'var(--vec-muted)'),
        rect(152, 45, 58, 18, 'var(--accent)', 4)
      );
      break;
    }
    case 'team-grid': {
      for (let i = 0; i < 4; i++) {
        const x = 16 + i * 54;
        svg.append(
          rect(x, 20, 46, 68, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          el('circle', { cx: String(x + 23), cy: '42', r: '10', fill: 'var(--vec-surface)', stroke: 'var(--accent)', 'stroke-width': '1.2' }),
          bar(x + 8, 60, 30, 4, 'var(--vec-ink)'),
          bar(x + 11, 69, 24, 3, 'var(--vec-muted)')
        );
      }
      break;
    }
    case 'changelog-list': {
      svg.append(el('line', { x1: '36', y1: '20', x2: '36', y2: '88', stroke: 'var(--vec-border)', 'stroke-width': '2' }));
      for (let r = 0; r < 3; r++) {
        const y = 24 + r * 24;
        svg.append(
          el('circle', { cx: '36', cy: String(y + 4), r: '4', fill: r === 0 ? 'var(--accent)' : 'var(--vec-muted)' }),
          rect(48, y, 28, 10, 'var(--vec-surface)', 3, 'var(--vec-border)'),
          bar(84, y + 3, 120, 4, 'var(--vec-ink)')
        );
      }
      break;
    }
    case 'logo-cloud': {
      svg.append(bar(78, 22, 84, 4, 'var(--vec-muted)'));
      for (let i = 0; i < 4; i++) {
        const x = 22 + i * 52;
        svg.append(
          rect(x, 42, 40, 26, 'var(--vec-surface)', 4, 'var(--vec-border)'),
          el('circle', { cx: String(x + 13), cy: '55', r: '4', fill: 'var(--accent)' }),
          bar(x + 20, 53, 14, 4, 'var(--vec-muted)')
        );
      }
      break;
    }
    case 'sidebar-shell': {
      svg.append(
        rect(12, 12, 48, 84, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        bar(20, 22, 28, 4, 'var(--accent)'),
        bar(20, 34, 30, 3, 'var(--vec-muted)'),
        bar(20, 44, 24, 3, 'var(--vec-muted)'),
        bar(20, 54, 28, 3, 'var(--vec-muted)'),
        rect(66, 12, 162, 18, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        rect(66, 36, 162, 60, 'var(--vec-surface)', 4, 'var(--vec-border)')
      );
      break;
    }
    case 'showcase-product': {
      svg.append(
        bar(72, 16, 96, 6, 'var(--vec-ink)'),
        bar(88, 27, 64, 3, 'var(--vec-muted)'),
        rect(36, 38, 168, 56, 'var(--vec-surface)', 6, 'var(--accent)'),
        rect(52, 48, 136, 36, 'var(--vec-surface)', 4)
      );
      break;
    }
    case 'search-portal': {
      svg.append(
        bar(92, 22, 56, 7, 'var(--vec-ink)'),
        rect(42, 38, 156, 20, 'var(--vec-surface)', 999, 'var(--accent)'),
        rect(72, 68, 44, 14, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        rect(124, 68, 44, 14, 'var(--vec-surface)', 4, 'var(--vec-border)')
      );
      break;
    }
    case 'dashboard-analytics': {
      for (let i = 0; i < 3; i++) {
        svg.append(rect(16 + i * 71, 14, 64, 24, 'var(--vec-surface)', 4, 'var(--vec-border)'), bar(24 + i * 71, 22, 28, 5, 'var(--accent)'));
      }
      svg.append(
        rect(16, 44, 132, 50, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        el('polyline', { points: '26,82 52,66 78,74 106,54 136,60', fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2' }),
        rect(154, 44, 70, 50, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        bar(164, 54, 48, 3, 'var(--vec-muted)'),
        bar(164, 64, 42, 3, 'var(--vec-muted)'),
        bar(164, 74, 46, 3, 'var(--vec-muted)')
      );
      break;
    }
    case 'control-panel': {
      svg.append(rect(24, 14, 192, 80, 'var(--vec-surface)', 5, 'var(--vec-border)'));
      for (let i = 0; i < 3; i++) {
        const y = 26 + i * 22;
        svg.append(
          bar(36, y + 3, 96, 4, 'var(--vec-ink)'),
          rect(176, y, 26, 12, i === 0 ? 'var(--accent)' : 'var(--vec-surface)', 999)
        );
      }
      break;
    }
    case 'user-management-table': {
      svg.append(rect(16, 14, 208, 80, 'var(--vec-surface)', 5, 'var(--vec-border)'), rect(16, 14, 208, 18, 'var(--vec-surface)', 5));
      for (let r = 0; r < 3; r++) {
        const y = 40 + r * 18;
        svg.append(
          el('circle', { cx: '30', cy: String(y + 4), r: '5', fill: 'var(--accent)' }),
          bar(42, y + 2, 64, 4, 'var(--vec-ink)'),
          rect(168, y - 1, 42, 10, 'var(--vec-surface)', 3, 'var(--vec-border)')
        );
      }
      break;
    }
    case 'chat-workspace': {
      svg.append(
        rect(16, 14, 208, 80, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(28, 24, 118, 16, 'var(--vec-surface)', 5),
        rect(94, 46, 118, 16, 'var(--accent-tint)', 5),
        rect(28, 70, 152, 16, 'var(--vec-bg)', 4, 'var(--vec-border)'),
        rect(186, 70, 26, 16, 'var(--accent)', 4)
      );
      break;
    }
    case 'auth-login':
    case 'auth-signup': {
      svg.append(
        rect(66, 12, 108, 84, 'var(--vec-surface)', 6, 'var(--vec-border)'),
        bar(92, 22, 56, 5, 'var(--vec-ink)'),
        rect(80, 34, 80, 13, 'var(--vec-bg)', 3, 'var(--vec-border)'),
        rect(80, 52, 80, 13, 'var(--vec-bg)', 3, 'var(--vec-border)'),
        rect(80, 72, 80, 14, 'var(--accent)', 4)
      );
      break;
    }
    case 'store-product-grid': {
      for (let i = 0; i < 3; i++) {
        const x = 16 + i * 71;
        svg.append(
          rect(x, 14, 64, 80, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          rect(x + 6, 20, 52, 34, 'var(--vec-surface)', 3),
          bar(x + 6, 60, 40, 4, 'var(--vec-ink)'),
          rect(x + 6, 72, 52, 14, 'var(--accent)', 3)
        );
      }
      break;
    }
    case 'checkout-summary': {
      svg.append(
        rect(16, 14, 122, 80, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(26, 26, 102, 14, 'var(--vec-bg)', 3, 'var(--vec-border)'),
        rect(26, 46, 102, 14, 'var(--vec-bg)', 3, 'var(--vec-border)'),
        rect(146, 14, 78, 80, 'var(--vec-surface)', 5, 'var(--accent)'),
        bar(156, 28, 52, 4, 'var(--vec-ink)'),
        rect(156, 68, 58, 16, 'var(--accent)', 4)
      );
      break;
    }
    case 'scroll-3d-stage':
    case 'parallax-depth-hero': {
      svg.append(
        rect(26, 24, 96, 60, 'var(--vec-surface)', 6, 'var(--vec-border)'),
        rect(72, 16, 96, 68, 'var(--vec-surface)', 6, 'var(--accent)'),
        rect(118, 24, 96, 60, 'var(--vec-surface)', 6, 'var(--vec-border)')
      );
      break;
    }
    case 'payment-checkout-full':
    case 'donation-campaign':
    case 'discount-offer-banner':
    case 'membership-tiers':
    case 'private-content-lock': {
      for (let i = 0; i < 3; i++) {
        svg.append(
          rect(16 + i * 71, 18, 64, 72, 'var(--vec-surface)', 5, i === 1 ? 'var(--accent)' : 'var(--vec-border)'),
          bar(26 + i * 71, 30, 38, 4, 'var(--vec-ink)'),
          rect(24 + i * 71, 66, 48, 14, 'var(--accent)', 3)
        );
      }
      break;
    }
    case 'social-profile-header':
    case 'social-feed-composer':
    case 'social-story-bar':
    case 'social-dm-inbox': {
      svg.append(
        el('circle', { cx: '34', cy: '28', r: '10', fill: 'var(--accent)' }),
        bar(52, 22, 82, 5, 'var(--vec-ink)'),
        bar(52, 32, 128, 3, 'var(--vec-muted)'),
        rect(20, 48, 200, 40, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        bar(32, 60, 140, 4, 'var(--vec-muted)')
      );
      break;
    }
    case 'math-paper-section':
    case 'math-calculator-section':
    case 'data-entry-form':
    case 'email-contact-hub':
    case 'live-matrix-dashboard':
    case 'api-webhook-console': {
      svg.append(
        rect(22, 14, 196, 26, 'var(--vec-surface)', 4, 'var(--accent)'),
        bar(34, 24, 118, 5, 'var(--accent)'),
        rect(22, 48, 94, 42, 'var(--vec-surface)', 4, 'var(--vec-border)'),
        rect(124, 48, 94, 42, 'var(--vec-surface)', 4, 'var(--vec-border)')
      );
      break;
    }
    case 'video-cinema-section':
    case 'media-masonry-gallery':
    case 'split-media-story':
    case 'custom-dialog-showcase':
    case 'anchor-sticky-nav':
    case 'announcement-floating-bar':
    case 'multi-page-directory': {
      svg.append(
        rect(24, 16, 192, 76, 'var(--vec-surface)', 6, 'var(--accent)'),
        el('polygon', { points: '112,42 134,54 112,66', fill: 'var(--vec-ink)' })
      );
      break;
    }
    case 'hover-box-showcase':
    case 'floating-cta-dock':
    case 'bento-feature-mosaic': {
      svg.append(
        rect(18, 16, 98, 76, 'var(--vec-surface)', 6, 'var(--accent)'),
        rect(124, 16, 98, 34, 'var(--vec-surface)', 5, 'var(--vec-border)'),
        rect(124, 58, 98, 34, 'var(--vec-surface)', 5, 'var(--vec-border)')
      );
      break;
    }
    case 'comparison-matrix':
    case 'timeline-roadmap':
    case 'faq-two-column': {
      for (let i = 0; i < 3; i++) {
        svg.append(
          rect(20, 16 + i * 26, 200, 20, 'var(--vec-surface)', 4, 'var(--vec-border)'),
          bar(30, 24 + i * 26, 86, 4, 'var(--vec-ink)')
        );
      }
      break;
    }
    case 'footer-columns':
    default: {
      if (sectionId.startsWith('pro-nav-') || sectionId.startsWith('ent-nav-') || sectionId.startsWith('nav-')) {
        const variant = hashVectorId(sectionId) % 3;
        svg.append(
          rect(12, 34, 216, 40, 'var(--vec-surface)', 6, 'var(--vec-border)'),
          rect(22, 46, 16, 16, 'var(--accent)', variant === 1 ? 8 : 4),
          bar(44, 52, 28 + variant * 6, 4, 'var(--vec-ink)'),
          bar(94, 52, 18, 3, variant === 0 ? 'var(--accent)' : 'var(--vec-muted)'),
          bar(118, 52, 20, 3, variant === 1 ? 'var(--accent)' : 'var(--vec-muted)'),
          bar(144, 52, 18, 3, 'var(--vec-muted)'),
          rect(176, 45, 42, 18, variant === 2 ? 'var(--vec-ink)' : 'var(--accent)', 4)
        );
        break;
      }
      if (sectionId.startsWith('pro-hero-') || sectionId.startsWith('ent-hero-') || sectionId.startsWith('hero-')) {
        const h = hashVectorId(sectionId);
        const centered = h % 2 === 1;
        if (centered) {
          svg.append(
            rect(96, 14, 48, 8, 'var(--accent-tint)', 4, 'var(--accent)'),
            bar(46, 30, 148, 8, 'var(--vec-ink)'),
            bar(66, 43, 108, 4, 'var(--vec-muted)'),
            rect(74, 56, 44, 14, 'var(--accent)', 4),
            rect(124, 56, 44, 14, 'var(--vec-surface)', 4, 'var(--vec-border)'),
            rect(34, 78, 172, 20, 'var(--vec-surface)', 4, 'var(--vec-border)')
          );
        } else {
          svg.append(
            bar(18, 22, 92, 8, 'var(--vec-ink)'),
            bar(18, 34, 76, 5, 'var(--vec-ink)'),
            bar(18, 45, 88, 3, 'var(--vec-muted)'),
            rect(18, 58, 46, 16, 'var(--accent)', 4),
            rect(70, 58, 40, 16, 'var(--vec-surface)', 4, 'var(--vec-border)'),
            rect(128, 18, 94, 72, 'var(--vec-surface)', 6, 'var(--vec-border)'),
            rect(136, 26, 78, 14, 'var(--accent)', 3),
            bar(136, 48, 62, 4, 'var(--vec-ink)'),
            bar(136, 58, 52, 3, 'var(--vec-muted)'),
            rect(136, 68, 78, 14, 'var(--vec-bg)', 3, 'var(--vec-border)')
          );
        }
        break;
      }
      if (sectionId.startsWith('api-') || sectionId.startsWith('devops-') || sectionId.startsWith('ent-api-') || sectionId.startsWith('ent-ops-') || sectionId.startsWith('pro-api-')) {
        const h = hashVectorId(sectionId);
        const pills = ['GET', 'POST', 'D1', 'Edge', 'CI'];
        svg.append(
          rect(16, 14, 208, 80, 'var(--vec-surface)', 6, 'var(--vec-border)'),
          rect(24, 22, 34, 14, 'var(--accent)', 3),
          bar(64, 27, 94, 4, 'var(--vec-ink)'),
          el('circle', { cx: '208', cy: '29', r: '4', fill: h % 2 === 0 ? '#10b981' : 'var(--accent)' }),
          rect(24, 42, 192, 44, 'var(--vec-bg)', 4, 'var(--vec-border)'),
          bar(32, 50, 110 + (h % 4) * 14, 3, 'var(--accent)'),
          bar(32, 59, 148 - (h % 3) * 18, 3, 'var(--vec-muted)'),
          bar(32, 68, 92 + (h % 5) * 12, 3, 'var(--vec-muted)'),
          bar(32, 77, 64, 3, 'var(--vec-ink)')
        );
        void pills;
        break;
      }
      if (sectionId.startsWith('sec-') || sectionId.startsWith('ent-ai-') || sectionId.startsWith('pro-ai-') || sectionId.startsWith('ent-3d-')) {
        const h = hashVectorId(sectionId);
        if (sectionId.includes('3d')) {
          svg.append(
            rect(28, 14, 150, 62, 'var(--vec-surface)', 6, 'var(--vec-border)'),
            rect(46, 24, 150, 62, 'var(--vec-surface)', 6, 'var(--vec-border)'),
            rect(64, 34, 150, 62, 'var(--vec-surface)', 6, 'var(--accent)'),
            bar(78, 48, 82, 5, 'var(--vec-ink)'),
            bar(78, 60, 108, 3, 'var(--vec-muted)'),
            rect(78, 72, 46, 12, 'var(--accent)', 3)
          );
        } else {
          svg.append(
            rect(16, 16, 208, 76, 'var(--vec-surface)', 6, 'var(--accent)'),
            rect(24, 24, 52, 60, 'var(--vec-bg)', 4, 'var(--vec-border)'),
            el('circle', { cx: '50', cy: '46', r: '10', fill: h % 2 === 0 ? 'var(--accent)' : 'var(--vec-ink)' }),
            bar(34, 64, 32, 3, 'var(--vec-muted)'),
            bar(88, 28, 86, 5, 'var(--vec-ink)'),
            rect(88, 40, 122, 14, 'var(--vec-bg)', 3, 'var(--vec-border)'),
            bar(96, 45, 72, 3, 'var(--vec-muted)'),
            rect(88, 62, 56, 16, 'var(--accent)', 4),
            rect(152, 62, 58, 16, 'var(--vec-bg)', 4, 'var(--vec-border)')
          );
        }
        break;
      }
      if (sectionId.includes('price') || sectionId.includes('pay') || sectionId.includes('tier') || sectionId.includes('plan')) {
        const hi = hashVectorId(sectionId) % 3;
        for (let i = 0; i < 3; i++) {
          const x = 18 + i * 70;
          svg.append(
            rect(x, 16, 62, 76, 'var(--vec-surface)', 6, i === hi ? 'var(--accent)' : 'var(--vec-border)'),
            bar(x + 10, 26, 30, 4, 'var(--vec-muted)'),
            bar(x + 10, 36, 38, 8, i === hi ? 'var(--accent)' : 'var(--vec-ink)'),
            bar(x + 10, 52, 42, 3, 'var(--vec-muted)'),
            bar(x + 10, 60, 36, 3, 'var(--vec-muted)'),
            rect(x + 10, 72, 42, 12, i === hi ? 'var(--accent)' : 'var(--vec-bg)', 3, 'var(--vec-border)')
          );
        }
        break;
      }
      if (sectionId.includes('table') || sectionId.includes('queue') || sectionId.includes('log') || sectionId.includes('matrix') || sectionId.includes('audit') || sectionId.includes('archive') || sectionId.includes('bench')) {
        const hiRow = hashVectorId(sectionId) % 3;
        svg.append(
          rect(16, 16, 208, 76, 'var(--vec-surface)', 6, 'var(--vec-border)'),
          rect(16, 16, 208, 18, 'var(--vec-bg)', 6, 'var(--vec-border)'),
          bar(26, 23, 36, 4, 'var(--vec-ink)'),
          bar(82, 23, 32, 4, 'var(--vec-ink)'),
          bar(136, 23, 28, 4, 'var(--vec-ink)'),
          bar(182, 23, 28, 4, 'var(--vec-ink)')
        );
        for (let r = 0; r < 3; r++) {
          const y = 42 + r * 16;
          svg.append(
            bar(26, y, 42, 3, 'var(--vec-muted)'),
            bar(82, y, 36, 3, 'var(--vec-muted)'),
            rect(136, y - 2, 24, 8, r === hiRow ? 'var(--accent)' : 'var(--vec-border)', 4),
            bar(182, y, 24, 3, 'var(--vec-ink)')
          );
        }
        break;
      }
      if (sectionId.includes('cal') || sectionId.includes('booking') || sectionId.includes('slot') || sectionId.includes('schedule')) {
        const selSlot = hashVectorId(sectionId) % 6;
        svg.append(
          rect(16, 16, 86, 76, 'var(--vec-surface)', 6, 'var(--vec-border)'),
          bar(26, 26, 46, 5, 'var(--vec-ink)'),
          rect(110, 16, 114, 76, 'var(--vec-surface)', 6, 'var(--vec-border)')
        );
        for (let i = 0; i < 6; i++) {
          const col = i % 2;
          const row = Math.floor(i / 2);
          svg.append(
            rect(
              118 + col * 50,
              26 + row * 20,
              44,
              14,
              i === selSlot ? 'var(--accent)' : 'var(--vec-bg)',
              3,
              'var(--vec-border)'
            )
          );
        }
        break;
      }
      if (sectionId.startsWith('pro-table-') || sectionId.startsWith('pro-dash-') || sectionId.startsWith('ent-saas-') || sectionId.startsWith('ent-adm-') || sectionId.startsWith('ent-prf-') || sectionId.startsWith('ent-plt-') || sectionId.startsWith('saas-') || sectionId.startsWith('shop-') || sectionId.startsWith('admin-') || sectionId.startsWith('port-')) {
        const h = hashVectorId(sectionId);
        const kpi = h % 2 === 0;
        if (kpi) {
          svg.append(
            rect(16, 16, 64, 30, 'var(--vec-surface)', 5, 'var(--vec-border)'),
            bar(24, 24, 24, 3, 'var(--vec-muted)'),
            bar(24, 33, 38, 6, 'var(--accent)'),
            rect(88, 16, 64, 30, 'var(--vec-surface)', 5, 'var(--vec-border)'),
            bar(96, 24, 24, 3, 'var(--vec-muted)'),
            bar(96, 33, 38, 6, 'var(--vec-ink)'),
            rect(160, 16, 64, 30, 'var(--vec-surface)', 5, 'var(--vec-border)'),
            bar(168, 24, 24, 3, 'var(--vec-muted)'),
            bar(168, 33, 32, 6, 'var(--vec-ink)'),
            rect(16, 52, 208, 40, 'var(--vec-surface)', 5, 'var(--vec-border)'),
            bar(28, 72, 16, 14, 'var(--accent)'),
            bar(52, 66, 16, 20, 'var(--vec-ink)'),
            bar(76, 60, 16, 26, 'var(--accent)'),
            bar(100, 70, 16, 16, 'var(--vec-muted)'),
            bar(124, 62, 16, 24, 'var(--vec-ink)'),
            bar(148, 68, 16, 18, 'var(--vec-muted)')
          );
        } else {
          for (let i = 0; i < 3; i++) {
            const x = 18 + i * 70;
            svg.append(
              rect(x, 18, 62, 72, 'var(--vec-surface)', 5, i === (h % 3) ? 'var(--accent)' : 'var(--vec-border)'),
              rect(x + 8, 26, 46, 24, 'var(--vec-bg)', 3, 'var(--vec-border)'),
              bar(x + 8, 58, 42, 4, 'var(--vec-ink)'),
              bar(x + 8, 68, 34, 3, 'var(--vec-muted)'),
              bar(x + 8, 78, 24, 5, 'var(--accent)')
            );
          }
        }
        break;
      }
      if (sectionId.startsWith('pro-auth-') || sectionId.startsWith('ent-auth-') || sectionId.startsWith('auth-')) {
        const h = hashVectorId(sectionId);
        svg.append(
          rect(62, 14, 116, 80, 'var(--vec-surface)', 6, 'var(--vec-border)'),
          el('circle', { cx: '120', cy: '28', r: '6', fill: h % 2 === 0 ? 'var(--accent)' : 'var(--vec-ink)' }),
          bar(86, 40, 68, 4, 'var(--vec-ink)'),
          rect(78, 50, 84, 12, 'var(--vec-bg)', 3, 'var(--vec-border)'),
          rect(78, 66, 84, 12, 'var(--vec-bg)', 3, 'var(--vec-border)'),
          rect(78, 82, 84, 8, 'var(--accent)', 3)
        );
        break;
      }
      if (sectionId.includes('foot') || sectionId.startsWith('ent-ft-') || sectionId.startsWith('pro-ft-')) {
        svg.append(
          rect(14, 18, 212, 72, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          rect(24, 28, 14, 14, 'var(--accent)', 3),
          bar(24, 48, 46, 3, 'var(--vec-muted)'),
          bar(92, 30, 26, 4, 'var(--vec-ink)'),
          bar(92, 40, 22, 3, 'var(--vec-muted)'),
          bar(92, 48, 24, 3, 'var(--vec-muted)'),
          bar(136, 30, 26, 4, 'var(--vec-ink)'),
          bar(136, 40, 22, 3, 'var(--vec-muted)'),
          bar(136, 48, 24, 3, 'var(--vec-muted)'),
          bar(180, 30, 26, 4, 'var(--vec-ink)'),
          bar(180, 40, 22, 3, 'var(--vec-muted)'),
          bar(180, 48, 24, 3, 'var(--vec-muted)'),
          el('line', { x1: '24', y1: '68', x2: '216', y2: '68', stroke: 'var(--vec-border)', 'stroke-width': '1' }),
          bar(24, 76, 62, 3, 'var(--vec-muted)')
        );
        break;
      }
      const hv = hashVectorId(sectionId);
      if (hv % 3 === 0) {
        svg.append(
          rect(18, 16, 60, 76, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          bar(26, 28, 38, 4, 'var(--accent)'),
          bar(26, 40, 42, 3, 'var(--vec-muted)'),
          bar(26, 48, 34, 3, 'var(--vec-muted)'),
          bar(26, 56, 40, 3, 'var(--vec-muted)'),
          rect(86, 16, 136, 76, 'var(--vec-surface)', 5, 'var(--vec-border)'),
          bar(98, 28, 86, 5, 'var(--vec-ink)'),
          bar(98, 40, 110, 3, 'var(--vec-muted)'),
          bar(98, 48, 98, 3, 'var(--vec-muted)'),
          rect(98, 62, 110, 20, 'var(--vec-bg)', 4, 'var(--vec-border)')
        );
      } else if (hv % 3 === 1) {
        for (let i = 0; i < 2; i++) {
          const x = 18 + i * 106;
          svg.append(
            rect(x, 18, 98, 72, 'var(--vec-surface)', 5, 'var(--vec-border)'),
            rect(x + 10, 26, 78, 28, 'var(--vec-bg)', 4, 'var(--vec-border)'),
            bar(x + 10, 62, 54, 4, 'var(--vec-ink)'),
            bar(x + 10, 72, 68, 3, 'var(--vec-muted)')
          );
        }
      } else {
        for (let i = 0; i < 3; i++) {
          svg.append(
            rect(20, 16 + i * 26, 200, 20, 'var(--vec-surface)', 4, 'var(--vec-border)'),
            el('circle', { cx: '32', cy: String(26 + i * 26), r: '4', fill: i === (hv % 3) ? 'var(--accent)' : 'var(--vec-muted)' }),
            bar(44, 24 + i * 26, 94 + ((hv + i * 17) % 50), 4, 'var(--vec-ink)')
          );
        }
      }
      break;
    }
  }

  return svg;
}

function hashVectorId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createElementVectorGlyph(
  blockId: string,
  category: string,
  tag: string
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 36 28');
  svg.setAttribute('width', '36');
  svg.setAttribute('height', '28');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('el-vector-svg');

  const h = hashVectorId(blockId);
  svg.appendChild(rect(0, 0, 36, 28, 'var(--vec-bg)', 4, 'var(--vec-border)'));

  if (tag === 'button' || category === 'Interactive') {
    svg.append(
      rect(5, 8, 26, 12, h % 2 === 0 ? 'var(--accent)' : 'var(--vec-surface)', 6, 'var(--accent)'),
      bar(10, 13, 16, 2.5, h % 2 === 0 ? '#ffffff' : 'var(--vec-ink)')
    );
  } else if (tag === 'input' || tag === 'select' || tag === 'form' || category === 'Forms & Input') {
    svg.append(
      bar(5, 6, 12, 2.5, 'var(--vec-muted)'),
      rect(5, 11, 26, 10, 'var(--vec-surface)', 3, 'var(--vec-border)'),
      bar(8, 15, 14 + (h % 6), 2, 'var(--vec-ink)')
    );
  } else if (tag === 'table' || category === 'Data & Charts') {
    svg.append(
      rect(4, 5, 28, 18, 'var(--vec-surface)', 3, 'var(--vec-border)'),
      bar(7, 9, 8, 2.5, 'var(--accent)'),
      bar(17, 9, 11, 2.5, 'var(--vec-ink)'),
      bar(7, 14, 10, 2, 'var(--vec-muted)'),
      bar(19, 14, 9, 2, 'var(--vec-muted)'),
      bar(7, 19, 12, 2, 'var(--vec-muted)'),
      bar(21, 19, 7, 2, 'var(--accent)')
    );
  } else if (category === 'Media' || tag === 'img' || tag === 'video') {
    svg.append(
      rect(5, 5, 26, 18, 'var(--vec-surface)', 3, 'var(--vec-border)'),
      el('circle', { cx: '12', cy: '11', r: '2.5', fill: 'var(--accent)' }),
      el('path', { d: 'M8 20 L15 13 L20 17 L24 14 L28 20 Z', fill: 'var(--vec-muted)' })
    );
  } else if (category === 'Code' || tag === 'pre' || category === 'API & Database') {
    svg.append(
      rect(4, 5, 28, 18, 'var(--vec-surface)', 3, 'var(--vec-border)'),
      bar(7, 9, 14, 2.5, 'var(--accent)'),
      bar(7, 14, 20, 2, 'var(--vec-muted)'),
      bar(7, 19, 12 + (h % 8), 2, 'var(--vec-ink)')
    );
  } else if (category === 'Auth & Security') {
    svg.append(
      el('path', { d: 'M18 4 L27 8 V15 C27 20 22 23 18 25 C14 23 9 20 9 15 V8 Z', fill: 'var(--vec-surface)', stroke: 'var(--accent)', 'stroke-width': '1.2' }),
      el('circle', { cx: '18', cy: '14', r: '2.5', fill: 'var(--accent)' })
    );
  } else if (category === 'Commerce') {
    svg.append(
      rect(5, 6, 26, 16, 'var(--vec-surface)', 3, 'var(--vec-border)'),
      bar(8, 10, 12, 4, 'var(--accent)'),
      bar(8, 17, 18, 2, 'var(--vec-muted)')
    );
  } else {
    const cols = (h % 2) + 2;
    for (let i = 0; i < cols; i++) {
      const w = cols === 2 ? 12 : 7;
      svg.append(
        rect(5 + i * (w + 2), 6, w, 16, 'var(--vec-surface)', 2.5, i === 0 ? 'var(--accent)' : 'var(--vec-border)'),
        bar(7 + i * (w + 2), 10, Math.max(3, w - 4), 2, 'var(--vec-ink)'),
        bar(7 + i * (w + 2), 15, Math.max(3, w - 5), 2, 'var(--vec-muted)')
      );
    }
  }
  return svg;
}
