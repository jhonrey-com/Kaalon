const SVG_NS = 'http://www.w3.org/2000/svg';

export type IconName =
  | 'section'
  | 'container'
  | 'grid-2'
  | 'grid-3'
  | 'grid-4'
  | 'flex-row'
  | 'flex-col'
  | 'spacer'
  | 'divider'
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'quote'
  | 'link'
  | 'list'
  | 'badge'
  | 'button'
  | 'form'
  | 'input'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'accordion'
  | 'image'
  | 'video'
  | 'audio'
  | 'svg-box'
  | 'iframe'
  | 'header'
  | 'footer'
  | 'breadcrumbs'
  | 'tabs'
  | 'custom-code'
  | 'layout'
  | 'spacing'
  | 'typography'
  | 'surface'
  | 'motion'
  | 'code'
  | 'endpoint'
  | 'align-left'
  | 'align-center'
  | 'align-right'
  | 'align-justify'
  | 'dir-row'
  | 'dir-col'
  | 'desktop'
  | 'tablet'
  | 'mobile'
  | 'undo'
  | 'redo'
  | 'import'
  | 'export'
  | 'key'
  | 'server'
  | 'globe'
  | 'play'
  | 'stop'
  | 'search'
  | 'sun'
  | 'moon'
  | 'layers'
  | 'files'
  | 'blocks'
  | 'copy'
  | 'trash'
  | 'up'
  | 'down'
  | 'card'
  | 'h3'
  | 'code-snippet'
  | 'ordered-list'
  | 'secondary-button'
  | 'radio-group'
  | 'toggle-switch'
  | 'progress-bar'
  | 'figure'
  | 'table'
  | 'pagination'
  | 'eye'
  | 'eye-off'
  | 'lock'
  | 'unlock'
  | 'star'
  | 'hexagon'
  | 'triangle'
  | 'zoom-in'
  | 'zoom-out'
  | 'align-h-center'
  | 'align-v-center'
  | 'book'
  | 'help'
  | 'grip'
  | 'cloud-upload'
  | 'flash'
  | 'terminal'
  | 'template'
  | 'alert'
  | 'avatar'
  | 'slider'
  | 'metric'
  | 'kbd'
  | 'bell'
  | 'team'
  | 'changelog'
  | 'flip-h'
  | 'flip-v'
  | 'shadow'
  | 'package'
  | 'quick-insert'
  | 'chart'
  | 'cart'
  | 'shield'
  | 'message'
  | 'cursor-select'
  | 'anchor-node'
  | 'pen-tool'
  | 'shape-rect'
  | 'shape-ellipse'
  | 'shape-poly'
  | 'shape-line'
  | 'type-tool'
  | 'eyedropper'
  | 'grid-snap'
  | 'align-v-top'
  | 'align-v-bottom'
  | 'info-circle'
  | 'home'
  | 'heart'
  | 'users'
  | 'sigma'
  | 'cube-3d'
  | 'more-horiz'
  | 'panel-left'
  | 'panel-right'
  | 'mail'
  | 'discount'
  | 'media'
  | 'task-run'
  | 'link-chain'
  | 'anchor'
  | 'settings'
  | 'plus'
  | 'sliders'
  | 'close'
  | 'palette'
  | 'contrast'
  | 'dock'
  | 'chevron-right'
  | 'chevron-down';

type ShapeSpec =
  | ['rect', Record<string, string>]
  | ['path', Record<string, string>]
  | ['line', Record<string, string>]
  | ['circle', Record<string, string>]
  | ['ellipse', Record<string, string>]
  | ['polyline', Record<string, string>];

const ICON_SHAPES: Record<IconName, ShapeSpec[]> = {
  section: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['line', { x1: '2', y1: '6.5', x2: '14', y2: '6.5' }],
  ],
  container: [
    ['rect', { x: '3', y: '3', width: '10', height: '10', rx: '1.5' }],
    ['rect', { x: '5.5', y: '5.5', width: '5', height: '5', rx: '0.75' }],
  ],
  'grid-2': [
    ['rect', { x: '2', y: '3', width: '5', height: '10', rx: '1' }],
    ['rect', { x: '9', y: '3', width: '5', height: '10', rx: '1' }],
  ],
  'grid-3': [
    ['rect', { x: '1.5', y: '3', width: '3.4', height: '10', rx: '0.8' }],
    ['rect', { x: '6.3', y: '3', width: '3.4', height: '10', rx: '0.8' }],
    ['rect', { x: '11.1', y: '3', width: '3.4', height: '10', rx: '0.8' }],
  ],
  'grid-4': [
    ['rect', { x: '2', y: '2', width: '5', height: '5', rx: '1' }],
    ['rect', { x: '9', y: '2', width: '5', height: '5', rx: '1' }],
    ['rect', { x: '2', y: '9', width: '5', height: '5', rx: '1' }],
    ['rect', { x: '9', y: '9', width: '5', height: '5', rx: '1' }],
  ],
  'flex-row': [
    ['rect', { x: '2', y: '4', width: '3.2', height: '8', rx: '0.8' }],
    ['rect', { x: '6.4', y: '4', width: '3.2', height: '8', rx: '0.8' }],
    ['rect', { x: '10.8', y: '4', width: '3.2', height: '8', rx: '0.8' }],
  ],
  'flex-col': [
    ['rect', { x: '3', y: '2', width: '10', height: '3.2', rx: '0.8' }],
    ['rect', { x: '3', y: '6.4', width: '10', height: '3.2', rx: '0.8' }],
    ['rect', { x: '3', y: '10.8', width: '10', height: '3.2', rx: '0.8' }],
  ],
  spacer: [
    ['line', { x1: '3', y1: '2.5', x2: '13', y2: '2.5' }],
    ['line', { x1: '8', y1: '4.5', x2: '8', y2: '11.5' }],
    ['polyline', { points: '6 6.2 8 4.2 10 6.2' }],
    ['polyline', { points: '6 9.8 8 11.8 10 9.8' }],
    ['line', { x1: '3', y1: '13.5', x2: '13', y2: '13.5' }],
  ],
  divider: [
    ['line', { x1: '2', y1: '8', x2: '14', y2: '8' }],
    ['line', { x1: '4', y1: '5', x2: '12', y2: '5', 'stroke-opacity': '0.35' }],
    ['line', { x1: '4', y1: '11', x2: '12', y2: '11', 'stroke-opacity': '0.35' }],
  ],
  heading: [
    ['line', { x1: '3', y1: '3', x2: '3', y2: '13' }],
    ['line', { x1: '10', y1: '3', x2: '10', y2: '13' }],
    ['line', { x1: '3', y1: '8', x2: '10', y2: '8' }],
    ['polyline', { points: '12 7 13.5 6 13.5 13' }],
  ],
  subheading: [
    ['line', { x1: '2.5', y1: '3.5', x2: '2.5', y2: '12.5' }],
    ['line', { x1: '8.5', y1: '3.5', x2: '8.5', y2: '12.5' }],
    ['line', { x1: '2.5', y1: '8', x2: '8.5', y2: '8' }],
    ['path', { d: 'M11 7.5a1.5 1.5 0 0 1 3 0c0 1.4-3 2.5-3 5h3' }],
  ],
  paragraph: [
    ['line', { x1: '2.5', y1: '4', x2: '13.5', y2: '4' }],
    ['line', { x1: '2.5', y1: '7.5', x2: '13.5', y2: '7.5' }],
    ['line', { x1: '2.5', y1: '11', x2: '9.5', y2: '11' }],
  ],
  quote: [
    ['path', { d: 'M3.5 6h3v4h-3z' }],
    ['path', { d: 'M3.5 6c0-1.5 1-2.5 2.5-3' }],
    ['path', { d: 'M9.5 6h3v4h-3z' }],
    ['path', { d: 'M9.5 6c0-1.5 1-2.5 2.5-3' }],
  ],
  link: [
    ['path', { d: 'M6.5 9.5l3-3' }],
    ['path', { d: 'M5.5 7l-1.8 1.8a2.5 2.5 0 0 0 3.5 3.5L9 10.5' }],
    ['path', { d: 'M10.5 9l1.8-1.8a2.5 2.5 0 0 0-3.5-3.5L7 5.5' }],
  ],
  list: [
    ['circle', { cx: '3.2', cy: '4.5', r: '0.8' }],
    ['circle', { cx: '3.2', cy: '8', r: '0.8' }],
    ['circle', { cx: '3.2', cy: '11.5', r: '0.8' }],
    ['line', { x1: '6', y1: '4.5', x2: '13.5', y2: '4.5' }],
    ['line', { x1: '6', y1: '8', x2: '13.5', y2: '8' }],
    ['line', { x1: '6', y1: '11.5', x2: '13.5', y2: '11.5' }],
  ],
  badge: [
    ['rect', { x: '2', y: '5', width: '12', height: '6', rx: '3' }],
    ['line', { x1: '5.5', y1: '8', x2: '10.5', y2: '8' }],
  ],
  button: [
    ['rect', { x: '2', y: '4.5', width: '12', height: '7', rx: '2' }],
    ['line', { x1: '5.5', y1: '8', x2: '10.5', y2: '8' }],
  ],
  form: [
    ['rect', { x: '2.5', y: '2', width: '11', height: '12', rx: '1.5' }],
    ['line', { x1: '4.5', y1: '5.5', x2: '11.5', y2: '5.5' }],
    ['line', { x1: '4.5', y1: '8.5', x2: '11.5', y2: '8.5' }],
    ['rect', { x: '4.5', y: '10.8', width: '4.5', height: '1.6', rx: '0.5' }],
  ],
  input: [
    ['rect', { x: '2', y: '5', width: '12', height: '6', rx: '1.2' }],
    ['line', { x1: '4.5', y1: '6.8', x2: '4.5', y2: '9.2' }],
  ],
  textarea: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['line', { x1: '4.5', y1: '6', x2: '10.5', y2: '6' }],
    ['line', { x1: '10.5', y1: '11', x2: '12', y2: '9.5' }],
  ],
  select: [
    ['rect', { x: '2', y: '4.5', width: '12', height: '7', rx: '1.5' }],
    ['polyline', { points: '10.5 7.2 12 8.8 13.5 7.2' }],
  ],
  checkbox: [
    ['rect', { x: '2.5', y: '2.5', width: '11', height: '11', rx: '2' }],
    ['polyline', { points: '5.2 8.2 7.2 10.2 10.8 6' }],
  ],
  accordion: [
    ['rect', { x: '2', y: '2.5', width: '12', height: '3.5', rx: '1' }],
    ['rect', { x: '2', y: '8', width: '12', height: '5.5', rx: '1' }],
    ['polyline', { points: '10.5 3.8 11.7 4.8 12.9 3.8' }],
  ],
  image: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['circle', { cx: '5.5', cy: '6.2', r: '1' }],
    ['polyline', { points: '3 11.5 6.5 8 9 10.5 11 8.8 13.5 11.5' }],
  ],
  video: [
    ['rect', { x: '2', y: '3.5', width: '12', height: '9', rx: '1.5' }],
    ['polyline', { points: '6.8 5.8 10.5 8 6.8 10.2 6.8 5.8' }],
  ],
  audio: [
    ['line', { x1: '3', y1: '6.5', x2: '3', y2: '9.5' }],
    ['line', { x1: '6', y1: '4', x2: '6', y2: '12' }],
    ['line', { x1: '9', y1: '2.5', x2: '9', y2: '13.5' }],
    ['line', { x1: '12', y1: '5', x2: '12', y2: '11' }],
  ],
  'svg-box': [
    ['circle', { cx: '8', cy: '8', r: '5.5' }],
    ['rect', { x: '5.5', y: '5.5', width: '5', height: '5' }],
  ],
  iframe: [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '1.5' }],
    ['line', { x1: '2', y1: '5.5', x2: '14', y2: '5.5' }],
    ['rect', { x: '4.2', y: '7.5', width: '7.6', height: '4', rx: '0.8' }],
  ],
  header: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['line', { x1: '2', y1: '6.5', x2: '14', y2: '6.5' }],
    ['line', { x1: '4', y1: '4.8', x2: '6.5', y2: '4.8' }],
    ['line', { x1: '9.5', y1: '4.8', x2: '12', y2: '4.8' }],
  ],
  footer: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['line', { x1: '2', y1: '9.5', x2: '14', y2: '9.5' }],
    ['line', { x1: '4', y1: '11.2', x2: '9', y2: '11.2' }],
  ],
  breadcrumbs: [
    ['line', { x1: '2', y1: '8', x2: '4.5', y2: '8' }],
    ['polyline', { points: '6 6 7.5 8 6 10' }],
    ['line', { x1: '9', y1: '8', x2: '11.5', y2: '8' }],
    ['polyline', { points: '12.5 6 14 8 12.5 10' }],
  ],
  tabs: [
    ['path', { d: 'M2 6h4V3.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1V6H14v7.5H2z' }],
  ],
  'custom-code': [
    ['polyline', { points: '5 5 2 8 5 11' }],
    ['polyline', { points: '11 5 14 8 11 11' }],
    ['line', { x1: '9.2', y1: '3.5', x2: '6.8', y2: '12.5' }],
  ],
  layout: [
    ['rect', { x: '2', y: '2', width: '12', height: '12', rx: '1.5' }],
    ['line', { x1: '2', y1: '6', x2: '14', y2: '6' }],
    ['line', { x1: '7', y1: '6', x2: '7', y2: '14' }],
  ],
  spacing: [
    ['rect', { x: '4.5', y: '4.5', width: '7', height: '7', rx: '1' }],
    ['line', { x1: '2', y1: '2', x2: '4', y2: '4' }],
    ['line', { x1: '14', y1: '2', x2: '12', y2: '4' }],
    ['line', { x1: '2', y1: '14', x2: '4', y2: '12' }],
    ['line', { x1: '14', y1: '14', x2: '12', y2: '12' }],
  ],
  typography: [
    ['line', { x1: '3', y1: '3.5', x2: '13', y2: '3.5' }],
    ['line', { x1: '8', y1: '3.5', x2: '8', y2: '13' }],
    ['line', { x1: '5.5', y1: '13', x2: '10.5', y2: '13' }],
  ],
  surface: [
    ['rect', { x: '2.5', y: '2.5', width: '8', height: '8', rx: '1.5' }],
    ['rect', { x: '5.5', y: '5.5', width: '8', height: '8', rx: '1.5' }],
  ],
  motion: [
    ['circle', { cx: '11.5', cy: '4.5', r: '2.5' }],
    ['path', { d: 'M3 13l5-5' }],
    ['path', { d: 'M2.5 8.5L6 5' }],
    ['path', { d: 'M7.5 13.5L11 10' }],
  ],
  code: [
    ['polyline', { points: '5.5 4.5 2 8 5.5 11.5' }],
    ['polyline', { points: '10.5 4.5 14 8 10.5 11.5' }],
    ['line', { x1: '9', y1: '3.5', x2: '7', y2: '12.5' }],
  ],
  endpoint: [
    ['circle', { cx: '3.5', cy: '8', r: '1.8' }],
    ['circle', { cx: '12.5', cy: '4.5', r: '1.8' }],
    ['circle', { cx: '12.5', cy: '11.5', r: '1.8' }],
    ['line', { x1: '5.2', y1: '7.4', x2: '10.8', y2: '5.1' }],
    ['line', { x1: '5.2', y1: '8.6', x2: '10.8', y2: '10.9' }],
  ],
  'align-left': [
    ['line', { x1: '2.5', y1: '4', x2: '13.5', y2: '4' }],
    ['line', { x1: '2.5', y1: '8', x2: '9.5', y2: '8' }],
    ['line', { x1: '2.5', y1: '12', x2: '11.5', y2: '12' }],
  ],
  'align-center': [
    ['line', { x1: '2.5', y1: '4', x2: '13.5', y2: '4' }],
    ['line', { x1: '4.5', y1: '8', x2: '11.5', y2: '8' }],
    ['line', { x1: '3.5', y1: '12', x2: '12.5', y2: '12' }],
  ],
  'align-right': [
    ['line', { x1: '2.5', y1: '4', x2: '13.5', y2: '4' }],
    ['line', { x1: '6.5', y1: '8', x2: '13.5', y2: '8' }],
    ['line', { x1: '4.5', y1: '12', x2: '13.5', y2: '12' }],
  ],
  'align-justify': [
    ['line', { x1: '2.5', y1: '4', x2: '13.5', y2: '4' }],
    ['line', { x1: '2.5', y1: '8', x2: '13.5', y2: '8' }],
    ['line', { x1: '2.5', y1: '12', x2: '13.5', y2: '12' }],
  ],
  'dir-row': [
    ['line', { x1: '2.5', y1: '8', x2: '13.5', y2: '8' }],
    ['polyline', { points: '10 4.5 13.5 8 10 11.5' }],
  ],
  'dir-col': [
    ['line', { x1: '8', y1: '2.5', x2: '8', y2: '13.5' }],
    ['polyline', { points: '4.5 10 8 13.5 11.5 10' }],
  ],
  desktop: [
    ['rect', { x: '2', y: '2.5', width: '12', height: '8.5', rx: '1.2' }],
    ['line', { x1: '5.5', y1: '13.5', x2: '10.5', y2: '13.5' }],
    ['line', { x1: '8', y1: '11', x2: '8', y2: '13.5' }],
  ],
  tablet: [
    ['rect', { x: '3', y: '2', width: '10', height: '12', rx: '1.5' }],
    ['line', { x1: '7', y1: '12', x2: '9', y2: '12' }],
  ],
  mobile: [
    ['rect', { x: '4.5', y: '2', width: '7', height: '12', rx: '1.5' }],
    ['line', { x1: '7.2', y1: '12', x2: '8.8', y2: '12' }],
  ],
  undo: [
    ['polyline', { points: '5.5 4.5 2.5 7.5 5.5 10.5' }],
    ['path', { d: 'M3 7.5h7a3.5 3.5 0 0 1 0 7H8' }],
  ],
  redo: [
    ['polyline', { points: '10.5 4.5 13.5 7.5 10.5 10.5' }],
    ['path', { d: 'M13 7.5H6a3.5 3.5 0 0 0 0 7h2' }],
  ],
  import: [
    ['path', { d: 'M8 2.5v7.5' }],
    ['polyline', { points: '5 7 8 10 11 7' }],
    ['path', { d: 'M3 11.5v2h10v-2' }],
  ],
  export: [
    ['path', { d: 'M8 10V2.5' }],
    ['polyline', { points: '5 5.5 8 2.5 11 5.5' }],
    ['path', { d: 'M3 11.5v2h10v-2' }],
  ],
  key: [
    ['circle', { cx: '5.2', cy: '8', r: '2.7' }],
    ['line', { x1: '7.9', y1: '8', x2: '14', y2: '8' }],
    ['line', { x1: '11.5', y1: '8', x2: '11.5', y2: '10.5' }],
    ['line', { x1: '13.8', y1: '8', x2: '13.8', y2: '10.5' }],
  ],
  server: [
    ['rect', { x: '2.5', y: '2.5', width: '11', height: '4.5', rx: '1' }],
    ['rect', { x: '2.5', y: '9', width: '11', height: '4.5', rx: '1' }],
    ['circle', { cx: '5', cy: '4.8', r: '0.6' }],
    ['circle', { cx: '5', cy: '11.2', r: '0.6' }],
  ],
  globe: [
    ['circle', { cx: '8', cy: '8', r: '5.5' }],
    ['ellipse', { cx: '8', cy: '8', rx: '2.4', ry: '5.5' }],
    ['line', { x1: '2.5', y1: '8', x2: '13.5', y2: '8' }],
  ],
  play: [['polyline', { points: '5 3.5 12.5 8 5 12.5 5 3.5' }]],
  stop: [['rect', { x: '4', y: '4', width: '8', height: '8', rx: '1' }]],
  search: [
    ['circle', { cx: '7', cy: '7', r: '4.2' }],
    ['line', { x1: '10.2', y1: '10.2', x2: '13.5', y2: '13.5' }],
  ],
  sun: [
    ['circle', { cx: '8', cy: '8', r: '2.8' }],
    ['line', { x1: '8', y1: '2', x2: '8', y2: '3.5' }],
    ['line', { x1: '8', y1: '12.5', x2: '8', y2: '14' }],
    ['line', { x1: '2', y1: '8', x2: '3.5', y2: '8' }],
    ['line', { x1: '12.5', y1: '8', x2: '14', y2: '8' }],
  ],
  moon: [['path', { d: 'M12.5 9.8A5 5 0 0 1 6.2 3.5a5.5 5.5 0 1 0 6.3 6.3z' }]],
  layers: [
    ['polyline', { points: '8 2.5 14 5.5 8 8.5 2 5.5 8 2.5' }],
    ['polyline', { points: '2 8.5 8 11.5 14 8.5' }],
    ['polyline', { points: '2 11.2 8 14.2 14 11.2' }],
  ],
  files: [
    ['path', { d: 'M4 2.5h5.5L12.5 5.5V13.5H4z' }],
    ['polyline', { points: '9.5 2.5 9.5 5.5 12.5 5.5' }],
  ],
  blocks: [
    ['rect', { x: '2.5', y: '2.5', width: '4.5', height: '4.5', rx: '1' }],
    ['rect', { x: '9', y: '2.5', width: '4.5', height: '4.5', rx: '1' }],
    ['rect', { x: '2.5', y: '9', width: '4.5', height: '4.5', rx: '1' }],
    ['rect', { x: '9', y: '9', width: '4.5', height: '4.5', rx: '1' }],
  ],
  copy: [
    ['rect', { x: '5.5', y: '5.5', width: '8', height: '8', rx: '1.2' }],
    ['path', { d: 'M3.5 10.5H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v.5' }],
  ],
  trash: [
    ['line', { x1: '3', y1: '4.5', x2: '13', y2: '4.5' }],
    ['path', { d: 'M6 4.5V3h4v1.5' }],
    ['path', { d: 'M4.5 4.5l.7 9h5.6l.7-9' }],
  ],
  up: [['polyline', { points: '4 10 8 6 12 10' }]],
  down: [['polyline', { points: '4 6 8 10 12 6' }]],
  card: [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '2' }],
    ['line', { x1: '4.5', y1: '6', x2: '10', y2: '6' }],
    ['line', { x1: '4.5', y1: '9.5', x2: '11.5', y2: '9.5', 'stroke-opacity': '0.55' }],
  ],
  h3: [
    ['line', { x1: '2.5', y1: '3.5', x2: '2.5', y2: '12.5' }],
    ['line', { x1: '8', y1: '3.5', x2: '8', y2: '12.5' }],
    ['line', { x1: '2.5', y1: '8', x2: '8', y2: '8' }],
    ['path', { d: 'M10.5 6.8a1.5 1.5 0 0 1 2.8.8c0 1-1.3 1.4-1.8 1.5.7.1 1.8.6 1.8 1.7a1.6 1.6 0 0 1-2.8 1' }],
  ],
  'code-snippet': [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['polyline', { points: '5.5 6.5 4 8 5.5 9.5' }],
    ['polyline', { points: '10.5 6.5 12 8 10.5 9.5' }],
    ['line', { x1: '8.5', y1: '6', x2: '7.5', y2: '10' }],
  ],
  'ordered-list': [
    ['line', { x1: '3', y1: '4.5', x2: '4', y2: '4.5' }],
    ['line', { x1: '3', y1: '8', x2: '4', y2: '8' }],
    ['line', { x1: '3', y1: '11.5', x2: '4', y2: '11.5' }],
    ['line', { x1: '6.5', y1: '4.5', x2: '13.5', y2: '4.5' }],
    ['line', { x1: '6.5', y1: '8', x2: '13.5', y2: '8' }],
    ['line', { x1: '6.5', y1: '11.5', x2: '13.5', y2: '11.5' }],
  ],
  'secondary-button': [
    ['rect', { x: '2', y: '4.5', width: '12', height: '7', rx: '2', 'stroke-dasharray': '2 1.5' }],
    ['line', { x1: '5.5', y1: '8', x2: '10.5', y2: '8' }],
  ],
  'radio-group': [
    ['circle', { cx: '4', cy: '5.5', r: '1.8' }],
    ['circle', { cx: '4', cy: '10.5', r: '1.8' }],
    ['line', { x1: '7.5', y1: '5.5', x2: '13.5', y2: '5.5' }],
    ['line', { x1: '7.5', y1: '10.5', x2: '13.5', y2: '10.5' }],
  ],
  'toggle-switch': [
    ['rect', { x: '2', y: '5', width: '12', height: '6', rx: '3' }],
    ['circle', { cx: '10.8', cy: '8', r: '1.6' }],
  ],
  'progress-bar': [
    ['rect', { x: '2', y: '6.2', width: '12', height: '3.6', rx: '1.8' }],
    ['line', { x1: '3.5', y1: '8', x2: '9.5', y2: '8' }],
  ],
  figure: [
    ['rect', { x: '2.5', y: '2.5', width: '11', height: '8', rx: '1.2' }],
    ['line', { x1: '4', y1: '13', x2: '12', y2: '13' }],
  ],
  table: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.2' }],
    ['line', { x1: '2', y1: '6.5', x2: '14', y2: '6.5' }],
    ['line', { x1: '2', y1: '10', x2: '14', y2: '10' }],
    ['line', { x1: '6.5', y1: '3', x2: '6.5', y2: '13' }],
  ],
  pagination: [
    ['polyline', { points: '4 6 2 8 4 10' }],
    ['rect', { x: '6', y: '5.5', width: '4', height: '5', rx: '1' }],
    ['polyline', { points: '12 6 14 8 12 10' }],
  ],
  eye: [
    ['path', { d: 'M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z' }],
    ['circle', { cx: '8', cy: '8', r: '1.8' }],
  ],
  'eye-off': [
    ['path', { d: 'M2 2l12 12' }],
    ['path', { d: 'M6.5 4.2A7 7 0 0 1 14.5 8a9 9 0 0 1-2.2 2.8' }],
    ['path', { d: 'M3.8 5.2A9 9 0 0 0 1.5 8s2.5 4.5 6.5 4.5c1.1 0 2.1-.3 3-.7' }],
  ],
  lock: [
    ['rect', { x: '3.5', y: '7', width: '9', height: '6.5', rx: '1.5' }],
    ['path', { d: 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' }],
  ],
  unlock: [
    ['rect', { x: '3.5', y: '7', width: '9', height: '6.5', rx: '1.5' }],
    ['path', { d: 'M5.5 7V5a2.5 2.5 0 0 1 4.8-.9' }],
  ],
  star: [
    ['path', { d: 'M8 1.8l1.9 3.8 4.2.6-3.1 3 .8 4.2L8 11.4l-3.8 2 .8-4.2-3.1-3 4.2-.6z' }],
  ],
  hexagon: [
    ['path', { d: 'M8 1.8l5.2 3v6.4l-5.2 3-5.2-3V4.8z' }],
  ],
  triangle: [
    ['path', { d: 'M8 2.4l5.8 10.6H2.2z' }],
  ],
  'zoom-in': [
    ['circle', { cx: '7', cy: '7', r: '4.5' }],
    ['line', { x1: '10.2', y1: '10.2', x2: '14', y2: '14' }],
    ['line', { x1: '7', y1: '5', x2: '7', y2: '9' }],
    ['line', { x1: '5', y1: '7', x2: '9', y2: '7' }],
  ],
  'zoom-out': [
    ['circle', { cx: '7', cy: '7', r: '4.5' }],
    ['line', { x1: '10.2', y1: '10.2', x2: '14', y2: '14' }],
    ['line', { x1: '5', y1: '7', x2: '9', y2: '7' }],
  ],
  'align-h-center': [
    ['line', { x1: '8', y1: '2', x2: '8', y2: '14' }],
    ['rect', { x: '4', y: '4', width: '8', height: '3', rx: '0.8' }],
    ['rect', { x: '5.5', y: '9', width: '5', height: '3', rx: '0.8' }],
  ],
  'align-v-center': [
    ['line', { x1: '2', y1: '8', x2: '14', y2: '8' }],
    ['rect', { x: '4', y: '4', width: '3', height: '8', rx: '0.8' }],
    ['rect', { x: '9', y: '5.5', width: '3', height: '5', rx: '0.8' }],
  ],
  book: [
    ['path', { d: 'M2.5 3.2A2.5 2.5 0 0 1 5 2.5h3v11H5a2.5 2.5 0 0 0-2.5 1z' }],
    ['path', { d: 'M13.5 3.2A2.5 2.5 0 0 0 11 2.5H8v11h3a2.5 2.5 0 0 1 2.5 1z' }],
  ],
  help: [
    ['circle', { cx: '8', cy: '8', r: '6' }],
    ['path', { d: 'M6.2 6.2a2 2 0 0 1 3.7.8c0 1.3-1.9 1.6-1.9 2.8' }],
    ['circle', { cx: '8', cy: '11.8', r: '0.5' }],
  ],
  grip: [
    ['circle', { cx: '5.5', cy: '4', r: '0.9' }],
    ['circle', { cx: '10.5', cy: '4', r: '0.9' }],
    ['circle', { cx: '5.5', cy: '8', r: '0.9' }],
    ['circle', { cx: '10.5', cy: '8', r: '0.9' }],
    ['circle', { cx: '5.5', cy: '12', r: '0.9' }],
    ['circle', { cx: '10.5', cy: '12', r: '0.9' }],
  ],
  'cloud-upload': [
    ['path', { d: 'M4.5 12.5h7.2a2.6 2.6 0 0 0 .4-5.1A4 4 0 0 0 4.3 6.2a3.1 3.1 0 0 0 .2 6.3z' }],
    ['line', { x1: '8', y1: '10.5', x2: '8', y2: '6.5' }],
    ['path', { d: 'M6.2 8.2L8 6.4l1.8 1.8' }],
  ],
  flash: [
    ['path', { d: 'M9.2 1.8L3.8 8.8H8l-1.2 5.4 5.4-7H8z' }],
  ],
  terminal: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['path', { d: 'M4.5 6.5L7 8.5l-2.5 2' }],
    ['line', { x1: '8.5', y1: '10.5', x2: '11.5', y2: '10.5' }],
  ],
  template: [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '1.5' }],
    ['line', { x1: '2', y1: '5.5', x2: '14', y2: '5.5' }],
    ['line', { x1: '6', y1: '5.5', x2: '6', y2: '13.5' }],
  ],
  alert: [
    ['path', { d: 'M8 2.2L14 13H2z' }],
    ['line', { x1: '8', y1: '6.2', x2: '8', y2: '9.2' }],
    ['circle', { cx: '8', cy: '11.2', r: '0.5' }],
  ],
  avatar: [
    ['circle', { cx: '8', cy: '8', r: '6' }],
    ['circle', { cx: '8', cy: '6.2', r: '2' }],
    ['path', { d: 'M4.4 12.6a4 4 0 0 1 7.2 0' }],
  ],
  slider: [
    ['line', { x1: '2', y1: '8', x2: '14', y2: '8' }],
    ['circle', { cx: '9.5', cy: '8', r: '2.2' }],
  ],
  metric: [
    ['rect', { x: '2.5', y: '3', width: '11', height: '10', rx: '1.5' }],
    ['path', { d: 'M5 10l2.2-2.8 2 1.6L11.5 5.8' }],
  ],
  kbd: [
    ['rect', { x: '2', y: '4.5', width: '12', height: '7', rx: '1.5' }],
    ['line', { x1: '5', y1: '8', x2: '11', y2: '8' }],
  ],
  bell: [
    ['path', { d: 'M4.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5l1.2 1.5H3.3z' }],
    ['path', { d: 'M6.8 13.2a1.4 1.4 0 0 0 2.4 0' }],
  ],
  team: [
    ['circle', { cx: '5.5', cy: '6', r: '2' }],
    ['circle', { cx: '10.8', cy: '6.5', r: '1.6' }],
    ['path', { d: 'M2.5 13a3 3 0 0 1 6 0' }],
    ['path', { d: 'M9 13a2.6 2.6 0 0 1 4.5-1.6' }],
  ],
  changelog: [
    ['circle', { cx: '4', cy: '4.5', r: '1.2' }],
    ['circle', { cx: '4', cy: '11.5', r: '1.2' }],
    ['line', { x1: '4', y1: '5.7', x2: '4', y2: '10.3' }],
    ['line', { x1: '7', y1: '4.5', x2: '13', y2: '4.5' }],
    ['line', { x1: '7', y1: '11.5', x2: '13', y2: '11.5' }],
  ],
  'flip-h': [
    ['line', { x1: '8', y1: '2', x2: '8', y2: '14' }],
    ['path', { d: 'M2.5 5l3.5 3-3.5 3z' }],
    ['path', { d: 'M13.5 5l-3.5 3 3.5 3z' }],
  ],
  'flip-v': [
    ['line', { x1: '2', y1: '8', x2: '14', y2: '8' }],
    ['path', { d: 'M5 2.5l3 3.5 3-3.5z' }],
    ['path', { d: 'M5 13.5l3-3.5 3 3.5z' }],
  ],
  shadow: [
    ['rect', { x: '3', y: '3', width: '8', height: '8', rx: '1.5' }],
    ['path', { d: 'M6.5 13H12a1.5 1.5 0 0 0 1.5-1.5V6' }],
  ],
  package: [
    ['path', { d: 'M8 1.8L13.5 4.8v6.4L8 14.2 2.5 11.2V4.8z' }],
    ['path', { d: 'M2.5 4.8L8 7.8l5.5-3' }],
    ['line', { x1: '8', y1: '7.8', x2: '8', y2: '14.2' }],
  ],
  'quick-insert': [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '2' }],
    ['line', { x1: '8', y1: '5.2', x2: '8', y2: '10.8' }],
    ['line', { x1: '5.2', y1: '8', x2: '10.8', y2: '8' }],
  ],
  chart: [
    ['line', { x1: '2.5', y1: '13', x2: '13.5', y2: '13' }],
    ['rect', { x1: '3.5', y1: '8', width: '2.2', height: '5', rx: '0.5' }],
    ['rect', { x1: '7', y1: '5', width: '2.2', height: '8', rx: '0.5' }],
    ['rect', { x1: '10.5', y1: '3', width: '2.2', height: '10', rx: '0.5' }],
  ],
  cart: [
    ['path', { d: 'M2 3h2l1.6 6.5h6.6l1.3-4.5H5' }],
    ['circle', { cx: '6.5', cy: '12.5', r: '1' }],
    ['circle', { cx: '11.5', cy: '12.5', r: '1' }],
  ],
  shield: [
    ['path', { d: 'M8 2l5 2v4c0 3.2-2.1 5.3-5 6.2C5.1 13.3 3 11.2 3 8V4z' }],
  ],
  message: [
    ['path', { d: 'M2.5 3.5h11v7.5H6.5l-3 2.5V11h-1z' }],
  ],
  'cursor-select': [
    ['path', { d: 'M3.5 2.5l8.5 5.2-3.8 1.2-1.2 3.8z' }],
  ],
  'anchor-node': [
    ['path', { d: 'M3 12c0-4.5 3.2-7.5 8.5-8.5' }],
    ['rect', { x: '2', y: '11', width: '2.5', height: '2.5', rx: '0.4' }],
    ['rect', { x: '10.5', y: '2.2', width: '2.5', height: '2.5', rx: '0.4' }],
    ['circle', { cx: '7.5', cy: '4.5', r: '1.1' }],
  ],
  'pen-tool': [
    ['path', { d: 'M11.5 2.5l2 2-6.5 6.5-3.2.8.8-3.2z' }],
    ['line', { x1: '9.5', y1: '4.5', x2: '11.5', y2: '6.5' }],
  ],
  'shape-rect': [
    ['rect', { x: '2.5', y: '3.5', width: '11', height: '9', rx: '1.2' }],
  ],
  'shape-ellipse': [
    ['circle', { cx: '8', cy: '8', r: '5.2' }],
  ],
  'shape-poly': [
    ['path', { d: 'M8 2.2l4.8 3.2v5.2L8 13.8 3.2 10.6V5.4z' }],
  ],
  'shape-line': [
    ['line', { x1: '3', y1: '13', x2: '13', y2: '3' }],
    ['circle', { cx: '3', cy: '13', r: '1.1' }],
    ['circle', { cx: '13', cy: '3', r: '1.1' }],
  ],
  'type-tool': [
    ['line', { x1: '3.5', y1: '3.5', x2: '12.5', y2: '3.5' }],
    ['line', { x1: '8', y1: '3.5', x2: '8', y2: '13' }],
    ['line', { x1: '6', y1: '13', x2: '10', y2: '13' }],
  ],
  eyedropper: [
    ['path', { d: 'M10.5 2.5l3 3-2 2-3-3z' }],
    ['path', { d: 'M9 4l-5.5 5.5v3h3L12 7' }],
  ],
  'grid-snap': [
    ['line', { x1: '5.5', y1: '2.5', x2: '5.5', y2: '13.5' }],
    ['line', { x1: '10.5', y1: '2.5', x2: '10.5', y2: '13.5' }],
    ['line', { x1: '2.5', y1: '5.5', x2: '13.5', y2: '5.5' }],
    ['line', { x1: '2.5', y1: '10.5', x2: '13.5', y2: '10.5' }],
  ],
  'align-v-top': [
    ['line', { x1: '2.5', y1: '2.5', x2: '13.5', y2: '2.5' }],
    ['rect', { x: '4.5', y: '4.5', width: '3', height: '7', rx: '0.6' }],
    ['rect', { x: '9', y: '4.5', width: '2.5', height: '4.5', rx: '0.6' }],
  ],
  'align-v-bottom': [
    ['line', { x1: '2.5', y1: '13.5', x2: '13.5', y2: '13.5' }],
    ['rect', { x: '4.5', y: '4.5', width: '3', height: '7', rx: '0.6' }],
    ['rect', { x: '9', y: '7', width: '2.5', height: '4.5', rx: '0.6' }],
  ],
  'info-circle': [
    ['circle', { cx: '8', cy: '8', r: '5.8' }],
    ['line', { x1: '8', y1: '7.4', x2: '8', y2: '11' }],
    ['circle', { cx: '8', cy: '5.2', r: '0.6' }],
  ],
  home: [
    ['path', { d: 'M2.5 7.5L8 2.8l5.5 4.7V13.5h-4v-3.5h-3v3.5h-4z' }],
  ],
  heart: [
    ['path', { d: 'M8 13.4s-5.2-3.2-5.2-6.8A3 3 0 0 1 8 4.6a3 3 0 0 1 5.2 2c0 3.6-5.2 6.8-5.2 6.8z' }],
  ],
  users: [
    ['circle', { cx: '6', cy: '5.5', r: '2.2' }],
    ['path', { d: 'M2.2 13a3.8 3.8 0 0 1 7.6 0' }],
    ['circle', { cx: '11.2', cy: '6.2', r: '1.8' }],
    ['path', { d: 'M10.8 13a3.2 3.2 0 0 1 3 0' }],
  ],
  sigma: [
    ['path', { d: 'M12.5 3.5H4.2L9 8 4.2 12.5h8.3' }],
  ],
  'cube-3d': [
    ['path', { d: 'M8 2l5 2.8v6.4L8 14l-5-2.8V4.8z' }],
    ['path', { d: 'M3 4.8L8 7.6l5-2.8' }],
    ['line', { x1: '8', y1: '7.6', x2: '8', y2: '14' }],
  ],
  'more-horiz': [
    ['circle', { cx: '4', cy: '8', r: '1' }],
    ['circle', { cx: '8', cy: '8', r: '1' }],
    ['circle', { cx: '12', cy: '8', r: '1' }],
  ],
  'panel-left': [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '1.5' }],
    ['line', { x1: '6.2', y1: '2.5', x2: '6.2', y2: '13.5' }],
  ],
  'panel-right': [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '1.5' }],
    ['line', { x1: '9.8', y1: '2.5', x2: '9.8', y2: '13.5' }],
  ],
  mail: [
    ['rect', { x: '2', y: '3.5', width: '12', height: '9', rx: '1.5' }],
    ['path', { d: 'M2.5 4.2L8 8.6l5.5-4.4' }],
  ],
  discount: [
    ['line', { x1: '11.8', y1: '4.2', x2: '4.2', y2: '11.8' }],
    ['circle', { cx: '5', cy: '5', r: '1.2' }],
    ['circle', { cx: '11', cy: '11', r: '1.2' }],
  ],
  media: [
    ['rect', { x: '2', y: '3', width: '12', height: '10', rx: '1.5' }],
    ['path', { d: 'M6.5 5.8l4 2.2-4 2.2z' }],
  ],
  'task-run': [
    ['circle', { cx: '8', cy: '8', r: '5.5' }],
    ['path', { d: 'M6.6 5.6l4.2 2.4-4.2 2.4z' }],
  ],
  'link-chain': [
    ['path', { d: 'M6.8 9.2l2.4-2.4' }],
    ['path', { d: 'M5.5 6.8L4 8.3a2.4 2.4 0 0 0 3.4 3.4l1.5-1.5' }],
    ['path', { d: 'M10.5 9.2l1.5-1.5A2.4 2.4 0 0 0 8.6 4.3L7.1 5.8' }],
  ],
  anchor: [
    ['circle', { cx: '8', cy: '4.2', r: '1.4' }],
    ['line', { x1: '8', y1: '5.6', x2: '8', y2: '13.5' }],
    ['path', { d: 'M3.2 9.5a4.8 4.8 0 0 0 9.6 0' }],
    ['line', { x1: '5.5', y1: '7.8', x2: '10.5', y2: '7.8' }],
  ],
  settings: [
    ['circle', { cx: '8', cy: '8', r: '2.2' }],
    ['path', { d: 'M8 2.2v1.4M8 12.4v1.4M2.2 8h1.4M12.4 8h1.4M3.9 3.9l1 1M11.1 11.1l1 1M12.1 3.9l-1 1M4.9 11.1l-1 1' }],
  ],
  plus: [
    ['line', { x1: '8', y1: '2.5', x2: '8', y2: '13.5' }],
    ['line', { x1: '2.5', y1: '8', x2: '13.5', y2: '8' }],
  ],
  sliders: [
    ['line', { x1: '2.5', y1: '5', x2: '13.5', y2: '5' }],
    ['circle', { cx: '6', cy: '5', r: '1.6' }],
    ['line', { x1: '2.5', y1: '11', x2: '13.5', y2: '11' }],
    ['circle', { cx: '10.5', cy: '11', r: '1.6' }],
  ],
  close: [
    ['line', { x1: '3.5', y1: '3.5', x2: '12.5', y2: '12.5' }],
    ['line', { x1: '12.5', y1: '3.5', x2: '3.5', y2: '12.5' }],
  ],
  palette: [
    ['path', { d: 'M8 2a6 6 0 1 0 0 12h1.2a1.3 1.3 0 0 0 1.3-1.3c0-.5-.3-.9-.5-1.2a1.2 1.2 0 0 1 1-1.9h1.1A1.9 1.9 0 0 0 14 7.7 5.7 5.7 0 0 0 8 2z' }],
    ['circle', { cx: '5.5', cy: '6.5', r: '0.8' }],
    ['circle', { cx: '8.5', cy: '5.2', r: '0.8' }],
    ['circle', { cx: '11', cy: '7', r: '0.8' }],
    ['circle', { cx: '5.8', cy: '10', r: '0.8' }],
  ],
  contrast: [
    ['circle', { cx: '8', cy: '8', r: '5.5' }],
    ['path', { d: 'M8 2.5v11a5.5 5.5 0 0 0 0-11z' }],
  ],
  dock: [
    ['rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '1.5' }],
    ['line', { x1: '6', y1: '2.5', x2: '6', y2: '13.5' }],
  ],
  'chevron-right': [['polyline', { points: '6 4 10 8 6 12' }]],
  'chevron-down': [['polyline', { points: '4 6 8 10 12 6' }]],
};

export const ALL_ICON_NAMES = Object.keys(ICON_SHAPES) as IconName[];

export function serializeIconSvg(name: IconName, size = 24, color = 'currentColor'): string {
  const cleanColor = /^#[0-9a-fA-F]{3,8}$/.test(color.trim()) || color === 'currentColor' ? color.trim() : 'currentColor';
  const px = Math.max(12, Math.min(256, Math.round(Number(size) || 24)));
  const specs = ICON_SHAPES[name] ?? ICON_SHAPES.star;
  const children = specs
    .map(([elName, attrs]) => {
      const tag = elName === 'rect' && 'rx' in attrs && 'ry' in attrs && !('width' in attrs) ? 'ellipse' : elName;
      const attrStr = Object.entries(attrs)
        .map(([k, v]) => `${k}="${v.replace(/"/g, '&quot;')}"`)
        .join(' ');
      return `<${tag} ${attrStr}/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${px}" height="${px}" fill="none" stroke="${cleanColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${children}</svg>`;
}

export function createIcon(name: IconName, size = 16): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.4');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('k-icon');

  const specs = ICON_SHAPES[name] ?? ICON_SHAPES.container;
  for (const [elName, attrs] of specs) {
    const tag = elName === 'rect' && 'rx' in attrs && 'ry' in attrs && !('width' in attrs) ? 'ellipse' : elName;
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    svg.appendChild(node);
  }
  return svg;
}
