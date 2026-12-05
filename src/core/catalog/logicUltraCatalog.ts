import type { LogicBlockSpec, LogicFieldSpec } from '../logicCompiler';
import type { LogicBlock, LogicBlockCategory } from '../types';
import type { ExtendedCompileHelpers } from './logicBlocksExtended';
import type { UltraLogicBlockKind } from './logicUltraKinds';

type UltraOp =
  | 'motion-scroll-reveal'
  | 'motion-parallax'
  | 'motion-counter'
  | 'motion-progress'
  | 'motion-scroll-to'
  | 'motion-marquee'
  | 'motion-class-toggle'
  | 'crm-state-push'
  | 'crm-stage-move'
  | 'crm-sum-field'
  | 'crm-export-csv'
  | 'crm-notify-action'
  | 'dns-validate'
  | 'dns-record-op'
  | 'dns-fetch-probe'
  | 'dns-toggle-flag'
  | 'fin-fx-convert'
  | 'fin-coin-mutate'
  | 'fin-cart-calc'
  | 'fin-escrow-step'
  | 'fin-ledger-push'
  | 'mat-sort-filter'
  | 'mat-perm-toggle'
  | 'mat-export-data'
  | 'mat-calc-metric'
  | 'sec-token-op'
  | 'sec-check-guard'
  | 'sec-hash-preview'
  | 'sec-consent-op'
  | 'db-idb-op'
  | 'db-fetch-sync'
  | 'db-outbox-op'
  | 'db-search-op'
  | 'ui-theme-op'
  | 'ui-reader-op'
  | 'ui-forum-op'
  | 'ui-chrome-op';

interface UltraLogicMeta {
  kind: UltraLogicBlockKind;
  category: LogicBlockCategory;
  label: string;
  description: string;
  op: UltraOp;
  defaultParams: Record<string, string>;
  fields: LogicFieldSpec[];
}

const fTarget = (key = 'targetId', label = 'Target'): LogicFieldSpec => ({
  key,
  label,
  placeholder: 'element',
  shape: 'chip',
  chipPrefix: 'Element',
  isTarget: true,
});
const fInput = (key = 'inputId', label = 'Input'): LogicFieldSpec => ({
  key,
  label,
  placeholder: 'input',
  shape: 'chip',
  chipPrefix: 'Input',
  isTarget: true,
});
const fOut = (key = 'outputId', label = 'Output'): LogicFieldSpec => ({
  key,
  label,
  placeholder: 'output',
  shape: 'chip',
  chipPrefix: 'Element',
  isTarget: true,
});
const fRect = (key: string, label: string, placeholder = ''): LogicFieldSpec => ({
  key,
  label,
  placeholder,
  shape: 'rect',
});
const fPill = (key: string, label: string, placeholder = ''): LogicFieldSpec => ({
  key,
  label,
  placeholder,
  shape: 'pill',
});
const fWide = (key: string, label: string, placeholder = ''): LogicFieldSpec => ({
  key,
  label,
  placeholder,
  shape: 'wide',
});

function specTuple(
  kind: UltraLogicBlockKind,
  category: LogicBlockCategory,
  label: string,
  description: string,
  op: UltraOp,
  defaultParams: Record<string, string> = { targetId: '', value: '1', key: 'ultra_val' },
  fields: LogicFieldSpec[] = [fTarget(), fRect('key', 'Key', 'ultra_val'), fPill('value', 'Value', '1')]
): UltraLogicMeta {
  return { kind, category, label, description, op, defaultParams, fields };
}

const ULTRA_META: UltraLogicMeta[] = [
  // 1. Motion & Scroll-to-Animate (36)
  specTuple('u-mot-scroll-reveal', 'View', 'animate element on scroll entry', 'Observe viewport intersection and apply reveal class when visible.', 'motion-scroll-reveal', { selector: '[data-kaalon-scroll-anim]', className: 'is-inview' }, [fRect('selector', 'Selector', '[data-kaalon-scroll-anim]'), fPill('className', 'Class', 'is-inview')]),
  specTuple('u-mot-parallax-layer', 'View', 'bind scroll parallax offset', 'Translate layer vertically proportionally to scroll offset cleanly.', 'motion-parallax', { targetId: '', speed: '0.25' }, [fTarget(), fPill('speed', 'Speed', '0.25')]),
  specTuple('u-mot-counter-animate', 'View', 'count number up on reveal', 'Animate numeric counter smoothly from zero to target total.', 'motion-counter', { targetId: '', endValue: '420', durationMs: '700' }, [fTarget(), fPill('endValue', 'End #', '420'), fPill('durationMs', 'ms', '700')]),
  specTuple('u-mot-scroll-progress', 'View', 'update scroll reading progress', 'Update element width percentage as visitor scrolls down page.', 'motion-progress', { targetId: '' }, [fTarget()]),
  specTuple('u-mot-sticky-pin', 'View', 'pin element sticky on scroll', 'Apply position sticky at configured top offset.', 'motion-class-toggle', { targetId: '', className: 'kaalon-sticky-pinned', styleProp: 'position', styleVal: 'sticky' }, [fTarget(), fPill('className', 'Class', 'kaalon-sticky-pinned')]),
  specTuple('u-mot-horizontal-track', 'View', 'scroll horizontal card track', 'Scroll horizontal strip smoothly by configured pixel delta.', 'motion-scroll-to', { targetId: '', deltaX: '320' }, [fTarget(), fPill('deltaX', 'Delta px', '320')]),
  specTuple('u-mot-marquee-toggle', 'View', 'toggle ticker marquee motion', 'Pause or resume scrolling marquee track animation state.', 'motion-marquee', { targetId: '' }, [fTarget()]),
  specTuple('u-mot-card-tilt', 'View', 'enable subtle 3D pointer tilt', 'Bind pointer perspective tilt within 6 degrees when motion allowed.', 'motion-class-toggle', { targetId: '', className: 'kaalon-tilt-active' }, [fTarget()]),
  specTuple('u-mot-stagger-children', 'View', 'stagger child reveal delays', 'Assign incremental transition-delay across child elements.', 'motion-scroll-reveal', { selector: '[data-stagger] > *', className: 'is-inview' }, [fRect('selector', 'Selector', '[data-stagger] > *'), fPill('className', 'Class', 'is-inview')]),
  specTuple('u-mot-split-compare', 'View', 'update before/after split slider', 'Adjust clip width percentage on before/after comparison layer.', 'motion-class-toggle', { targetId: '', className: 'kaalon-split-updated' }, [fTarget(), fInput('inputId', 'Slider')]),
  specTuple('u-mot-smooth-scroll-top', 'Control', 'scroll page smoothly to top', 'Scroll window smoothly back to top respecting reduced motion.', 'motion-scroll-to', { targetId: '', top: '0' }, [fTarget()]),
  specTuple('u-mot-reduced-motion-guard', 'Control', 'check prefers-reduced-motion', 'Store visitor reduced-motion preference boolean into state variable.', 'motion-class-toggle', { targetId: '', varName: 'reducedMotion' }, [fRect('varName', 'Var', 'reducedMotion')]),
  specTuple('u-mot-scroll-snap-next', 'View', 'advance horizontal snap slide', 'Scroll snap container forward by one container width.', 'motion-scroll-to', { targetId: '', deltaX: '360' }, [fTarget(), fPill('deltaX', 'Step px', '360')]),
  specTuple('u-mot-scroll-snap-prev', 'View', 'rewind horizontal snap slide', 'Scroll snap container backward by one container width.', 'motion-scroll-to', { targetId: '', deltaX: '-360' }, [fTarget(), fPill('deltaX', 'Step px', '-360')]),
  specTuple('u-mot-section-spy', 'View', 'highlight active nav link on scroll', 'Watch section intersections and toggle active class on matching nav link.', 'motion-scroll-reveal', { selector: 'section[id]', className: 'is-active' }, [fRect('selector', 'Sections', 'section[id]'), fPill('className', 'Class', 'is-active')]),
  specTuple('u-mot-header-shrink', 'View', 'compact sticky header on scroll', 'Toggle compact scrolled class on header once scrollY passes 64px.', 'motion-class-toggle', { targetId: '', className: 'is-scrolled' }, [fTarget(), fPill('className', 'Class', 'is-scrolled')]),
  specTuple('u-mot-fade-on-leave', 'View', 'fade panel opacity smoothly', 'Transition panel opacity smoothly to target value.', 'motion-class-toggle', { targetId: '', className: 'is-faded' }, [fTarget()]),
  specTuple('u-mot-scale-on-scroll', 'View', 'scale visual frame on scroll', 'Apply subtle scale ratio driven by viewport scroll ratio.', 'motion-parallax', { targetId: '', speed: '0.12' }, [fTarget(), fPill('speed', 'Scale Factor', '0.12')]),
  specTuple('u-mot-typewriter-run', 'View', 'reveal headline words sequentially', 'Render text characters smoothly into target headline.', 'motion-counter', { targetId: '', endValue: '100', durationMs: '450' }, [fTarget()]),
  specTuple('u-mot-number-roller', 'View', 'roll currency/KPI figure up', 'Format numeric counter target cleanly inside metric card.', 'motion-counter', { targetId: '', endValue: '1250', durationMs: '600' }, [fTarget(), fPill('endValue', 'Target #', '1250')]),
  specTuple('u-mot-drawer-slide', 'View', 'toggle slide-over drawer panel', 'Toggle open/closed state on side drawer panel.', 'motion-class-toggle', { targetId: '', className: 'is-open' }, [fTarget()]),
  specTuple('u-mot-tab-indicator-glide', 'View', 'glide active tab underline', 'Move indicator pill cleanly under the clicked tab.', 'motion-class-toggle', { targetId: '', className: 'is-active' }, [fTarget()]),
  specTuple('u-mot-accord-spring', 'View', 'toggle accordion section open', 'Toggle expanded state cleanly on accordion item.', 'motion-class-toggle', { targetId: '', className: 'is-expanded' }, [fTarget()]),
  specTuple('u-mot-backdrop-dim', 'View', 'dim modal backdrop overlay', 'Toggle backdrop overlay visibility with smooth opacity.', 'motion-class-toggle', { targetId: '', className: 'is-dimmed' }, [fTarget()]),
  specTuple('u-mot-hover-elevate', 'View', 'toggle card lift highlight', 'Apply surface lift class to focus selected item.', 'motion-class-toggle', { targetId: '', className: 'is-lifted' }, [fTarget()]),
  specTuple('u-mot-magnetic-nudge', 'View', 'reset interactive CTA position', 'Clear offset transforms cleanly on mouse leave.', 'motion-class-toggle', { targetId: '', className: 'is-aligned' }, [fTarget()]),
  specTuple('u-mot-carousel-auto', 'View', 'start timed slide advance', 'Register safe interval timer advancing target slide.', 'motion-scroll-to', { targetId: '', deltaX: '340' }, [fTarget()]),
  specTuple('u-mot-carousel-pause', 'View', 'pause timed slide advance', 'Mark carousel paused on pointer hover or focus.', 'motion-marquee', { targetId: '' }, [fTarget()]),
  specTuple('u-mot-skeleton-resolve', 'View', 'swap loading skeleton for content', 'Remove skeleton placeholder class after data load completes.', 'motion-class-toggle', { targetId: '', className: 'is-loaded' }, [fTarget()]),
  specTuple('u-mot-progress-ring', 'View', 'update circular progress ring', 'Set strokeDashoffset percentage on SVG progress ring.', 'motion-progress', { targetId: '' }, [fTarget()]),
  specTuple('u-mot-scroll-unlock-cta', 'View', 'enable CTA once bottom reached', 'Enable target action button once reader reaches article end.', 'motion-class-toggle', { targetId: '', className: 'is-unlocked' }, [fTarget()]),
  specTuple('u-mot-anchor-offset-scroll', 'View', 'scroll to anchor below sticky bar', 'Scroll target element into view with sticky header offset.', 'motion-scroll-to', { targetId: '', deltaX: '0' }, [fTarget()]),
  specTuple('u-mot-image-zoom-hover', 'Media', 'toggle lightbox image zoom', 'Toggle enlarged zoom class on gallery image.', 'motion-class-toggle', { targetId: '', className: 'is-zoomed' }, [fTarget()]),
  specTuple('u-mot-timeline-scrub', 'View', 'step vertical timeline marker', 'Advance active milestone marker along timeline track.', 'motion-class-toggle', { targetId: '', className: 'is-active' }, [fTarget()]),
  specTuple('u-mot-floating-dock-hide', 'View', 'auto-hide bottom dock on down scroll', 'Toggle compact state on floating bottom dock.', 'motion-class-toggle', { targetId: '', className: 'is-dock-hidden' }, [fTarget()]),
  specTuple('u-mot-view-transition-go', 'Control', 'navigate with View Transition API', 'Use document.startViewTransition when supported before navigating.', 'motion-scroll-to', { targetId: '', url: 'index.html' }, [fWide('url', 'Page URL', 'index.html')]),

  // 2. CRM & Pipelines (36)
  specTuple('u-crm-lead-qualify', 'Data', 'qualify CRM lead against rules', 'Evaluate lead fit and set qualified status badge.', 'crm-stage-move', { targetId: '', stage: 'Qualified' }, [fTarget(), fRect('stage', 'Stage', 'Qualified')]),
  specTuple('u-crm-deal-advance', 'Data', 'advance deal to next pipeline stage', 'Update deal stage label and record timestamp in state.', 'crm-stage-move', { targetId: '', stage: 'Proposal Sent' }, [fTarget(), fRect('stage', 'Next Stage', 'Proposal Sent')]),
  specTuple('u-crm-deal-retreat', 'Data', 'move deal back one stage', 'Set deal stage backward cleanly for review.', 'crm-stage-move', { targetId: '', stage: 'Discovery' }, [fTarget(), fRect('stage', 'Stage', 'Discovery')]),
  specTuple('u-crm-pipeline-sum', 'Data', 'sum active pipeline deal values', 'Sum numeric deal amounts in list variable and output total.', 'crm-sum-field', { listName: 'deals', outputId: '' }, [fRect('listName', 'List', 'deals'), fOut()]),
  specTuple('u-crm-weighted-forecast', 'Data', 'calculate weighted revenue forecast', 'Multiply pipeline total by probability weight into output element.', 'crm-sum-field', { listName: 'deals', weight: '0.6', outputId: '' }, [fRect('listName', 'List', 'deals'), fPill('weight', 'Weight', '0.6'), fOut()]),
  specTuple('u-crm-assign-owner', 'Data', 'assign account owner to record', 'Bind selected account owner name onto record badge.', 'crm-stage-move', { targetId: '', stage: 'Assigned: A. Rivera' }, [fTarget(), fRect('stage', 'Owner', 'Assigned: A. Rivera')]),
  specTuple('u-crm-add-tag', 'List', 'append CRM tag to contact', 'Push tag string cleanly into state.crmTags array.', 'crm-state-push', { listName: 'crmTags', value: 'Enterprise-Fit' }, [fRect('listName', 'List', 'crmTags'), fRect('value', 'Tag', 'Enterprise-Fit')]),
  specTuple('u-crm-remove-tag', 'List', 'remove tag from CRM contact', 'Filter specified tag out of state.crmTags.', 'crm-state-push', { listName: 'crmTags', value: 'Cold' }, [fRect('listName', 'List', 'crmTags'), fRect('value', 'Tag', 'Cold')]),
  specTuple('u-crm-log-call', 'Data', 'log completed sales call', 'Append structured call outcome entry to activity stream.', 'crm-state-push', { listName: 'crmActivities', value: 'Call completed' }, [fRect('listName', 'Feed', 'crmActivities'), fRect('value', 'Summary', 'Call completed')]),
  specTuple('u-crm-log-email', 'Data', 'log outbound client email', 'Record outbound email summary into contact timeline.', 'crm-state-push', { listName: 'crmActivities', value: 'Follow-up sent' }, [fRect('listName', 'Feed', 'crmActivities'), fRect('value', 'Note', 'Follow-up sent')]),
  specTuple('u-crm-log-meeting', 'Data', 'record discovery meeting notes', 'Save meeting recap into CRM state activity list.', 'crm-state-push', { listName: 'crmActivities', value: 'Demo completed' }, [fRect('listName', 'Feed', 'crmActivities')]),
  specTuple('u-crm-schedule-followup', 'Data', 'schedule next follow-up task', 'Add follow-up due date task to CRM queue.', 'crm-notify-action', { outputId: '', message: 'Follow-up scheduled for tomorrow 10:00' }, [fOut(), fWide('message', 'Task', 'Follow-up scheduled')]),
  specTuple('u-crm-sla-countdown', 'Data', 'update support SLA response timer', 'Render remaining SLA response minutes into badge.', 'crm-stage-move', { targetId: '', stage: 'SLA: 42m remaining' }, [fTarget(), fRect('stage', 'Label', 'SLA: 42m remaining')]),
  specTuple('u-crm-account-health', 'Data', 'compute account health score', 'Calculate account health grade (Healthy/At Risk) in target chip.', 'crm-stage-move', { targetId: '', stage: 'Health: 92 (Healthy)' }, [fTarget()]),
  specTuple('u-crm-churn-risk-eval', 'Data', 'flag inactive renewal risk', 'Evaluate inactivity days and flag renewal watch badge.', 'crm-stage-move', { targetId: '', stage: 'Review Needed' }, [fTarget()]),
  specTuple('u-crm-contact-dedupe', 'List', 'deduplicate contacts by email', 'Remove duplicate email records cleanly inside list state.', 'crm-export-csv', { listName: 'contacts' }, [fRect('listName', 'List', 'contacts')]),
  specTuple('u-crm-territory-route', 'Control', 'route lead by region territory', 'Assign regional queue based on country/region field.', 'crm-stage-move', { targetId: '', stage: 'Region: APAC Desk' }, [fTarget()]),
  specTuple('u-crm-round-robin', 'Control', 'rotate owner via round-robin index', 'Advance index through sales representative list.', 'crm-stage-move', { targetId: '', stage: 'Rep #2 Assigned' }, [fTarget()]),
  specTuple('u-crm-quote-approve', 'Commerce', 'mark sales quote approved', 'Set quote status to Approved and trigger toast.', 'crm-notify-action', { outputId: '', message: 'Quote #Q-402 Approved' }, [fOut(), fWide('message', 'Notice', 'Quote Approved')]),
  specTuple('u-crm-contract-send', 'Network', 'dispatch agreement signature packet', 'Send agreement payload to configured signature webhook.', 'crm-notify-action', { outputId: '', message: 'Agreement sent for review' }, [fOut()]),
  specTuple('u-crm-ticket-escalate', 'Data', 'escalate priority support ticket', 'Raise ticket priority to High (P1) and log escalation.', 'crm-stage-move', { targetId: '', stage: 'Priority: P1 High' }, [fTarget()]),
  specTuple('u-crm-ticket-resolve', 'Data', 'resolve & close support ticket', 'Mark ticket Resolved and record resolution timestamp.', 'crm-stage-move', { targetId: '', stage: 'Status: Resolved' }, [fTarget()]),
  specTuple('u-crm-csat-record', 'Data', 'save CSAT feedback rating', 'Persist 1-5 satisfaction score into feedback state.', 'crm-state-push', { listName: 'csatScores', value: '5' }, [fPill('value', 'Rating', '5')]),
  specTuple('u-crm-nps-classify', 'Operator', 'classify NPS promoter/detractor', 'Categorize 0-10 score cleanly into Promoter, Passive, or Detractor.', 'crm-stage-move', { targetId: '', stage: 'Promoter (9-10)' }, [fTarget()]),
  specTuple('u-crm-filter-stage', 'View', 'filter pipeline cards by stage', 'Show only pipeline cards matching chosen stage attribute.', 'mat-sort-filter', { selector: '[data-stage]', value: '' }, [fRect('selector', 'Cards', '[data-stage]'), fInput('inputId', 'Filter Input')]),
  specTuple('u-crm-filter-owner', 'View', 'filter deals by account owner', 'Filter CRM rows by owner attribute string.', 'mat-sort-filter', { selector: '[data-owner]', value: '' }, [fRect('selector', 'Rows', '[data-owner]')]),
  specTuple('u-crm-sort-deal-value', 'List', 'sort opportunities by deal value', 'Order CRM opportunities descending by numeric value.', 'crm-sum-field', { listName: 'deals', outputId: '' }, [fRect('listName', 'List', 'deals'), fOut()]),
  specTuple('u-crm-sequence-enroll', 'Data', 'enroll contact in email sequence', 'Add contact email to active multi-step outreach sequence.', 'crm-notify-action', { outputId: '', message: 'Contact enrolled in 4-step sequence' }, [fOut()]),
  specTuple('u-crm-sequence-pause', 'Data', 'pause sequence on contact reply', 'Halt scheduled steps cleanly once inbound reply arrives.', 'crm-notify-action', { outputId: '', message: 'Outreach sequence paused' }, [fOut()]),
  specTuple('u-crm-export-leads-csv', 'Device', 'download leads list as CSV', 'Serialize active leads array to downloadable CSV file.', 'crm-export-csv', { listName: 'leads' }, [fRect('listName', 'List', 'leads')]),
  specTuple('u-crm-import-contacts-json', 'Data', 'parse JSON contacts import', 'Read pasted JSON array into state.contacts cleanly.', 'crm-state-push', { listName: 'contacts', value: 'Imported record' }, [fRect('listName', 'List', 'contacts')]),
  specTuple('u-crm-merge-records', 'Data', 'merge secondary contact into primary', 'Combine non-empty fields from two contact records.', 'crm-notify-action', { outputId: '', message: 'Merged duplicate contact fields' }, [fOut()]),
  specTuple('u-crm-pin-note', 'View', 'pin note to top of timeline', 'Mark note pinned and update pinned summary banner.', 'crm-notify-action', { outputId: '', message: 'Pinned note to top of account' }, [fOut()]),
  specTuple('u-crm-win-loss-reason', 'Data', 'record closed-deal outcome reason', 'Store Win/Loss tag for quarterly pipeline report.', 'crm-state-push', { listName: 'winLossLog', value: 'Fast onboarding' }, [fRect('value', 'Reason', 'Fast onboarding')]),
  specTuple('u-crm-quota-progress', 'View', 'update quarterly quota bar width', 'Compute attainment percentage toward quarterly quota.', 'motion-progress', { targetId: '' }, [fTarget()]),
  specTuple('u-crm-task-complete', 'View', 'toggle CRM follow-up checkbox', 'Mark CRM task completed with strikethrough visual class.', 'motion-class-toggle', { targetId: '', className: 'is-done' }, [fTarget()]),

  // 3. Domains & DNS (32)
  specTuple('u-dns-domain-validate', 'Operator', 'validate FQDN domain format', 'Verify domain syntax (labels, valid TLD) before lookup.', 'dns-validate', { inputId: '', outputId: '' }, [fInput('inputId', 'Domain Input'), fOut()]),
  specTuple('u-dns-availability-fetch', 'Network', 'check domain availability API', 'Query configured registrar endpoint for availability & pricing.', 'dns-fetch-probe', { inputId: '', endpoint: '/api/domains/check', outputId: '' }, [fInput(), fWide('endpoint', 'API', '/api/domains/check'), fOut()]),
  specTuple('u-dns-tld-price-calc', 'Commerce', 'compute multi-year TLD price', 'Multiply TLD renewal rate by registration years minus discount.', 'fin-fx-convert', { amount: '12', rate: '2', outputId: '' }, [fPill('amount', 'Base $', '12'), fPill('rate', 'Years', '2'), fOut()]),
  specTuple('u-dns-bulk-domain-parse', 'Data', 'parse bulk domain list lines', 'Split comma/newline domain entries into clean array state.', 'dns-validate', { inputId: '', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-dns-record-add', 'Data', 'append DNS resource record row', 'Validate A/AAAA/CNAME/MX/TXT host and value then save to zone list.', 'dns-record-op', { recordType: 'CNAME', host: 'www', targetId: '' }, [fPill('recordType', 'Type', 'CNAME'), fRect('host', 'Host', 'www'), fTarget()]),
  specTuple('u-dns-record-delete', 'Data', 'remove DNS record from zone', 'Remove specified record entry cleanly from pending zone list.', 'dns-record-op', { recordType: 'TXT', host: '_verify', targetId: '' }, [fRect('host', 'Host', '_verify'), fTarget()]),
  specTuple('u-dns-record-export-zone', 'Device', 'download BIND zone file (.txt)', 'Export current DNS records as standard RFC 1035 zone file.', 'crm-export-csv', { listName: 'dnsRecords' }, [fRect('listName', 'Records', 'dnsRecords')]),
  specTuple('u-dns-spf-build', 'Operator', 'compose valid SPF TXT record', 'Assemble v=spf1 include directive string safely.', 'dns-record-op', { recordType: 'TXT', host: '@', targetId: '' }, [fTarget()]),
  specTuple('u-dns-dmarc-build', 'Security', 'compose DMARC enforcement policy', 'Generate v=DMARC1; p=quarantine TXT record string.', 'dns-record-op', { recordType: 'TXT', host: '_dmarc', targetId: '' }, [fTarget()]),
  specTuple('u-dns-dkim-check', 'Network', 'verify DKIM public key TXT', 'Probe mail selector DKIM key configuration via endpoint.', 'dns-fetch-probe', { inputId: '', endpoint: '/api/dns/dkim', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-dns-mx-preset-apply', 'Data', 'insert standard mail MX priority rows', 'Populate primary & secondary MX records cleanly.', 'dns-record-op', { recordType: 'MX', host: '@', targetId: '' }, [fTarget()]),
  specTuple('u-dns-nameserver-save', 'Network', 'save custom authoritative nameservers', 'Validate NS1/NS2 hostnames and store nameserver set.', 'dns-record-op', { recordType: 'NS', host: 'ns1.example.net', targetId: '' }, [fTarget()]),
  specTuple('u-dns-dnssec-toggle', 'Security', 'toggle DNSSEC signing DS status', 'Flip DNSSEC active/pending flag cleanly on domain row.', 'dns-toggle-flag', { targetId: '', flagName: 'DNSSEC: Signed (DS Active)' }, [fTarget()]),
  specTuple('u-dns-transfer-lock', 'Security', 'toggle registrar transfer lock', 'Enable/disable clientTransferProhibited registrar lock.', 'dns-toggle-flag', { targetId: '', flagName: 'Transfer Lock: Enabled' }, [fTarget()]),
  specTuple('u-dns-epp-reveal', 'Security', 'toggle masked EPP transfer code', 'Reveal or mask domain EPP authorization code cleanly.', 'sec-token-op', { targetId: '', mode: 'mask-toggle' }, [fTarget()]),
  specTuple('u-dns-whois-privacy-toggle', 'Security', 'toggle WHOIS privacy redaction', 'Toggle contact redaction status cleanly for domain.', 'dns-toggle-flag', { targetId: '', flagName: 'WHOIS Privacy: Active' }, [fTarget()]),
  specTuple('u-dns-ssl-status-check', 'Security', 'check SSL/TLS certificate status', 'Inspect edge SSL issuance status from backend route.', 'dns-fetch-probe', { inputId: '', endpoint: '/api/ssl/status', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-dns-cert-renew-alert', 'Security', 'flag expiring TLS certificates (<14d)', 'Check cert expiry days and highlight urgent warning badge.', 'dns-toggle-flag', { targetId: '', flagName: 'TLS Cert Valid (82 days left)' }, [fTarget()]),
  specTuple('u-dns-subdomain-route', 'Network', 'bind subdomain route target', 'Map subdomain label (app/docs/api) to origin target.', 'dns-record-op', { recordType: 'CNAME', host: 'app', targetId: '' }, [fRect('host', 'Subdomain', 'app'), fTarget()]),
  specTuple('u-dns-wildcard-enable', 'Network', 'configure *.domain wildcard CNAME', 'Add wildcard subdomain route cleanly to zone state.', 'dns-record-op', { recordType: 'CNAME', host: '*', targetId: '' }, [fTarget()]),
  specTuple('u-dns-redirect-rule-add', 'Control', 'add domain forwarding 301 rule', 'Append HTTP 301/302 redirect rule to forwarding list.', 'dns-record-op', { recordType: 'URL', host: '/old', targetId: '' }, [fTarget()]),
  specTuple('u-dns-ttl-normalize', 'Operator', 'set zone record TTL seconds', 'Normalize TTL to standard 300s / 3600s edge cache value.', 'dns-toggle-flag', { targetId: '', flagName: 'TTL: 300s (5m)' }, [fTarget()]),
  specTuple('u-dns-cname-flatten', 'Network', 'flatten root apex ALIAS/CNAME', 'Configure apex flattening compatibility flag cleanly.', 'dns-toggle-flag', { targetId: '', flagName: 'Apex CNAME Flattening On' }, [fTarget()]),
  specTuple('u-dns-caa-record-set', 'Security', 'add CAA certificate issuer restriction', 'Specify allowed TLS certificate authority in CAA record.', 'dns-record-op', { recordType: 'CAA', host: '@', targetId: '' }, [fTarget()]),
  specTuple('u-dns-propagation-probe', 'Network', 'poll global DNS resolver status', 'Query resolver propagation progress across edge locations.', 'dns-fetch-probe', { inputId: '', endpoint: '/api/dns/propagate', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-dns-multi-year-discount', 'Commerce', 'apply multi-year renewal savings', 'Compute discounted multi-year renewal total.', 'fin-fx-convert', { amount: '12', rate: '0.85', outputId: '' }, [fOut()]),
  specTuple('u-dns-auto-renew-toggle', 'Commerce', 'toggle domain auto-renewal', 'Persist auto-renew preference flag safely.', 'dns-toggle-flag', { targetId: '', flagName: 'Auto-Renew: On' }, [fTarget()]),
  specTuple('u-dns-portfolio-filter', 'View', 'filter domain portfolio by TLD/status', 'Show only domain rows matching selected TLD filter.', 'mat-sort-filter', { selector: '[data-domain-row]', value: '' }, [fRect('selector', 'Rows', '[data-domain-row]')]),
  specTuple('u-dns-expiry-sort', 'List', 'sort domains by expiration date', 'Order portfolio list ascending by days until renewal.', 'crm-sum-field', { listName: 'domains', outputId: '' }, [fOut()]),
  specTuple('u-dns-edge-cache-purge', 'Network', 'purge edge CDN cache for host', 'POST cache purge request to CDN endpoint.', 'dns-fetch-probe', { inputId: '', endpoint: '/api/edge/purge', outputId: '' }, [fOut()]),
  specTuple('u-dns-geo-route-set', 'Network', 'map geo region to nearest origin', 'Assign regional origin endpoint preference for visitor region.', 'dns-toggle-flag', { targetId: '', flagName: 'Geo-Route: Nearest POP' }, [fTarget()]),
  specTuple('u-dns-failover-origin-swap', 'Network', 'switch active origin to backup node', 'Flip primary/backup origin pointer on health failure.', 'dns-toggle-flag', { targetId: '', flagName: 'Failover: Standby Active' }, [fTarget()]),

  // 4. Finance, Coins & Currency + Full E-Commerce (40)
  specTuple('u-fin-fx-convert', 'Commerce', 'convert amount via FX exchange rate', 'Multiply base currency amount by FX rate and format target output.', 'fin-fx-convert', { amount: '100', rate: '0.92', outputId: '' }, [fPill('amount', 'Amount', '100'), fPill('rate', 'FX Rate', '0.92'), fOut()]),
  specTuple('u-fin-currency-format', 'Commerce', 'format Intl.NumberFormat currency', 'Render localized currency display with ISO code.', 'fin-fx-convert', { amount: '49.99', rate: '1', outputId: '' }, [fPill('amount', 'Value', '49.99'), fOut()]),
  specTuple('u-fin-coins-credit', 'Commerce', 'credit virtual coins to wallet', 'Increment persisted coin wallet balance safely.', 'fin-coin-mutate', { storageKey: 'kaalon_coins', delta: '100', outputId: '' }, [fRect('storageKey', 'Key', 'kaalon_coins'), fPill('delta', '+Coins', '100'), fOut()]),
  specTuple('u-fin-coins-debit', 'Commerce', 'spend coins with balance guard', 'Deduct coins only when wallet balance covers amount.', 'fin-coin-mutate', { storageKey: 'kaalon_coins', delta: '-25', outputId: '' }, [fRect('storageKey', 'Key', 'kaalon_coins'), fPill('delta', '-Coins', '-25'), fOut()]),
  specTuple('u-fin-coins-balance-sync', 'Commerce', 'sync coin balance from storage', 'Read persisted coin total into wallet display badge.', 'fin-coin-mutate', { storageKey: 'kaalon_coins', delta: '0', outputId: '' }, [fOut()]),
  specTuple('u-fin-wallet-transfer', 'Commerce', 'transfer wallet balance between pools', 'Move specified amount cleanly between primary & reserve buckets.', 'fin-escrow-step', { action: 'Transferred to Reserve', outputId: '' }, [fOut()]),
  specTuple('u-fin-loyalty-points-calc', 'Commerce', 'compute loyalty reward points', 'Calculate 5% points earned from checkout order total.', 'fin-fx-convert', { amount: '120', rate: '5', outputId: '' }, [fOut()]),
  specTuple('u-fin-cashback-tier', 'Commerce', 'evaluate tier cashback rate', 'Determine Silver/Gold/Platinum cashback rate by volume.', 'fin-escrow-step', { action: 'Tier: Gold (3% Cashback)', outputId: '' }, [fOut()]),
  specTuple('u-fin-cart-add-sku', 'Commerce', 'add product SKU to shopping cart', 'Push SKU item into persisted cart array and update count.', 'fin-cart-calc', { sku: 'item-101', price: '49', outputId: '' }, [fRect('sku', 'SKU', 'item-101'), fPill('price', 'Price', '49'), fOut()]),
  specTuple('u-fin-cart-remove-sku', 'Commerce', 'remove SKU from shopping cart', 'Filter matching SKU out of persisted shopping cart.', 'fin-cart-calc', { sku: 'item-101', price: '0', outputId: '' }, [fRect('sku', 'SKU', 'item-101'), fOut()]),
  specTuple('u-fin-cart-qty-set', 'Commerce', 'update cart line item quantity', 'Clamp item quantity 1..99 and recalculate line total.', 'fin-cart-calc', { sku: 'item-101', price: '49', outputId: '' }, [fOut()]),
  specTuple('u-fin-cart-subtotal', 'Commerce', 'recalculate cart subtotal', 'Sum price * qty across all persisted cart items.', 'fin-cart-calc', { sku: '', price: '0', outputId: '' }, [fOut()]),
  specTuple('u-fin-tax-estimate', 'Commerce', 'estimate VAT/sales tax by region', 'Multiply subtotal by regional tax rate and display total.', 'fin-fx-convert', { amount: '100', rate: '0.08', outputId: '' }, [fPill('rate', 'Tax Rate', '0.08'), fOut()]),
  specTuple('u-fin-shipping-rate', 'Commerce', 'calculate tiered shipping fee', 'Apply free shipping threshold over $75 cleanly.', 'fin-escrow-step', { action: 'Standard Shipping: $0.00 (Free Tier)', outputId: '' }, [fOut()]),
  specTuple('u-fin-coupon-validate', 'Commerce', 'validate discount promo code', 'Verify code format and apply percentage discount cleanly.', 'fin-escrow-step', { action: 'Promo applied: -20%', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-fin-giftcard-redeem', 'Commerce', 'redeem gift voucher credit', 'Apply gift balance code onto order credit summary.', 'fin-coin-mutate', { storageKey: 'kaalon_gift_credit', delta: '50', outputId: '' }, [fOut()]),
  specTuple('u-fin-escrow-hold', 'Commerce', 'place order funds into escrow', 'Transition milestone payment state to Escrow Funded.', 'fin-escrow-step', { action: 'Escrow State: Funded & Held', outputId: '' }, [fOut()]),
  specTuple('u-fin-escrow-release', 'Commerce', 'release escrow milestone payout', 'Transition verified milestone to Released.', 'fin-escrow-step', { action: 'Escrow State: Released to Payee', outputId: '' }, [fOut()]),
  specTuple('u-fin-split-payout', 'Commerce', 'compute marketplace split payout', 'Separate platform fee from creator net payout cleanly.', 'fin-fx-convert', { amount: '100', rate: '0.90', outputId: '' }, [fOut()]),
  specTuple('u-fin-invoice-line-add', 'Commerce', 'append invoice line row', 'Push description + amount line item into invoice state.', 'fin-ledger-push', { listName: 'invoiceLines', label: 'Consulting', outputId: '' }, [fOut()]),
  specTuple('u-fin-invoice-total', 'Commerce', 'compute invoice grand total', 'Sum all invoice lines plus tax into invoice footer.', 'fin-cart-calc', { sku: '', price: '0', outputId: '' }, [fOut()]),
  specTuple('u-fin-proration-estimate', 'Commerce', 'estimate mid-cycle seat upgrade cost', 'Prorate remaining billing days cleanly for seat additions.', 'fin-fx-convert', { amount: '20', rate: '0.5', outputId: '' }, [fOut()]),
  specTuple('u-fin-seat-cost-calc', 'Commerce', 'compute team license total by seats', 'Multiply seat count input by per-seat tier rate.', 'fin-fx-convert', { amount: '15', rate: '5', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-fin-mrr-compute', 'Data', 'compute monthly recurring revenue', 'Sum active monthly + annualized subscriptions into MRR.', 'fin-fx-convert', { amount: '4200', rate: '1', outputId: '' }, [fOut()]),
  specTuple('u-fin-arr-compute', 'Data', 'compute annual recurring revenue', 'Multiply active MRR by 12 cleanly.', 'fin-fx-convert', { amount: '4200', rate: '12', outputId: '' }, [fOut()]),
  specTuple('u-fin-margin-calc', 'Operator', 'calculate gross margin percent', 'Compute (revenue - cost) / revenue percentage cleanly.', 'fin-fx-convert', { amount: '100', rate: '0.74', outputId: '' }, [fOut()]),
  specTuple('u-fin-compound-interest', 'Operator', 'compute compound savings projection', 'Project balance cleanly across compounding periods.', 'fin-fx-convert', { amount: '1000', rate: '1.05', outputId: '' }, [fOut()]),
  specTuple('u-fin-installment-plan', 'Commerce', 'split checkout total into 4 payments', 'Divide total by 4 equal installments cleanly.', 'fin-fx-convert', { amount: '200', rate: '0.25', outputId: '' }, [fOut()]),
  specTuple('u-fin-budget-threshold', 'Data', 'warn when spend exceeds cap', 'Check spend total against cap threshold and set warning.', 'fin-escrow-step', { action: 'Within Monthly Budget', outputId: '' }, [fOut()]),
  specTuple('u-fin-ledger-append', 'Database', 'append immutable ledger entry', 'Record timestamped credit/debit transaction row in state.', 'fin-ledger-push', { listName: 'finLedger', label: 'Credit +50', outputId: '' }, [fOut()]),
  specTuple('u-fin-ledger-filter', 'View', 'filter ledger by credit/debit type', 'Show matching transaction rows cleanly.', 'mat-sort-filter', { selector: '[data-tx-type]', value: '' }, [fRect('selector', 'Rows', '[data-tx-type]')]),
  specTuple('u-fin-ledger-export', 'Device', 'export financial ledger as CSV', 'Download transaction ledger history cleanly as CSV.', 'crm-export-csv', { listName: 'finLedger' }, [fRect('listName', 'Ledger', 'finLedger')]),
  specTuple('u-fin-wishlist-toggle', 'Commerce', 'toggle product in saved wishlist', 'Save or remove product slug inside localStorage wishlist.', 'fin-coin-mutate', { storageKey: 'kaalon_wishlist', delta: '1', outputId: '' }, [fOut()]),
  specTuple('u-fin-compare-products', 'Commerce', 'add SKU to product compare tray', 'Append product ID into side-by-side comparison list.', 'fin-ledger-push', { listName: 'compareSkus', label: 'Added to Compare', outputId: '' }, [fOut()]),
  specTuple('u-fin-variant-select', 'Commerce', 'switch product size/finish variant', 'Update active variant price & SKU display cleanly.', 'fin-escrow-step', { action: 'Variant: Matte Obsidian', outputId: '' }, [fOut()]),
  specTuple('u-fin-stock-guard', 'Commerce', 'disable checkout if out of stock', 'Check remaining inventory units and disable button if zero.', 'fin-escrow-step', { action: 'In Stock (14 left)', outputId: '' }, [fOut()]),
  specTuple('u-fin-preorder-queue', 'Commerce', 'join serialized launch preorder list', 'Register reservation token cleanly when item backordered.', 'fin-ledger-push', { listName: 'preorders', label: 'Reserved #104', outputId: '' }, [fOut()]),
  specTuple('u-fin-order-status-step', 'Commerce', 'advance order fulfillment tracker', 'Move order step: Placed -> Packed -> Shipped -> Delivered.', 'fin-escrow-step', { action: 'Step: Shipped with Tracking', outputId: '' }, [fOut()]),
  specTuple('u-fin-refund-request', 'Commerce', 'submit order refund RMA request', 'Log refund ticket and set RMA Pending badge.', 'fin-escrow-step', { action: 'RMA Request Submitted', outputId: '' }, [fOut()]),
  specTuple('u-fin-billing-cycle-switch', 'Commerce', 'toggle monthly / annual billing prices', 'Switch all visible plan prices between monthly and discounted annual.', 'fin-escrow-step', { action: 'Annual Billing (-20%)', outputId: '' }, [fOut()]),

  // 5. Matrices & Grids (32)
  specTuple('u-mat-table-sort-col', 'View', 'sort data grid column A-Z / 0-9', 'Sort table rows ascending/descending by clicked column index.', 'mat-sort-filter', { selector: 'tbody tr', value: '' }, [fRect('selector', 'Rows', 'tbody tr')]),
  specTuple('u-mat-table-filter-text', 'View', 'filter grid rows live by query', 'Hide rows that do not match search query text.', 'mat-sort-filter', { selector: 'tbody tr', value: '' }, [fRect('selector', 'Rows', 'tbody tr'), fInput()]),
  specTuple('u-mat-table-paginate', 'View', 'switch data grid page slice', 'Display only rows belonging to selected page offset.', 'mat-sort-filter', { selector: 'tbody tr', value: '' }, [fRect('selector', 'Rows', 'tbody tr')]),
  specTuple('u-mat-row-select-toggle', 'View', 'toggle grid row selection checkbox', 'Track selected row IDs cleanly inside matrix state.', 'mat-perm-toggle', { targetId: '', className: 'is-selected' }, [fTarget()]),
  specTuple('u-mat-bulk-row-action', 'List', 'apply action across selected matrix rows', 'Run batch tag/archive across all checked grid rows.', 'mat-calc-metric', { outputId: '', label: 'Batch applied to checked rows' }, [fOut()]),
  specTuple('u-mat-inline-cell-edit', 'View', 'commit inline matrix cell value', 'Store edited grid cell text into matrix dataset state.', 'mat-calc-metric', { outputId: '', label: 'Cell saved' }, [fOut()]),
  specTuple('u-mat-col-visibility', 'View', 'toggle matrix column visibility', 'Show or hide optional grid columns cleanly.', 'mat-perm-toggle', { targetId: '', className: 'is-col-hidden' }, [fTarget()]),
  specTuple('u-mat-col-pin', 'View', 'pin primary matrix column left', 'Toggle sticky left offset on identifier column.', 'mat-perm-toggle', { targetId: '', className: 'is-pinned' }, [fTarget()]),
  specTuple('u-mat-rbac-perm-toggle', 'Auth', 'toggle RBAC role permission cell', 'Flip Read/Write/Admin capability cell inside RBAC matrix.', 'mat-perm-toggle', { targetId: '', className: 'is-granted' }, [fTarget()]),
  specTuple('u-mat-rbac-role-clone', 'Auth', 'duplicate RBAC role permissions row', 'Copy capability set cleanly to a new custom role.', 'mat-calc-metric', { outputId: '', label: 'Cloned Role Capabilities' }, [fOut()]),
  specTuple('u-mat-feature-diff-only', 'View', 'show differences only in comparison matrix', 'Hide identical feature rows to focus strictly on plan diffs.', 'mat-sort-filter', { selector: '[data-diff="same"]', value: '' }, [fRect('selector', 'Same Rows', '[data-diff="same"]')]),
  specTuple('u-mat-feature-highlight-plan', 'View', 'highlight recommended column in matrix', 'Accent border & header pill on selected comparison column.', 'mat-perm-toggle', { targetId: '', className: 'is-highlighted' }, [fTarget()]),
  specTuple('u-mat-sla-uptime-calc', 'Data', 'calculate 30-day uptime SLA percentage', 'Compute uptime percent from outage minutes cleanly.', 'mat-calc-metric', { outputId: '', label: '99.98% SLA' }, [fOut()]),
  specTuple('u-mat-heatmap-threshold', 'View', 'color heatmap cells by threshold', 'Apply intensity classes cleanly based on numeric value.', 'mat-perm-toggle', { targetId: '', className: 'heat-high' }, [fTarget()]),
  specTuple('u-mat-cohort-percent', 'Operator', 'format retention cohort percentages', 'Compute retained % relative to cohort Day 0 baseline.', 'mat-calc-metric', { outputId: '', label: '64.2% Retained' }, [fOut()]),
  specTuple('u-mat-compat-filter', 'View', 'filter compatibility matrix by OS/runtime', 'Display browser/runtime rows matching chosen filter.', 'mat-sort-filter', { selector: '[data-runtime]', value: '' }, [fRect('selector', 'Rows', '[data-runtime]')]),
  specTuple('u-mat-pivot-group', 'List', 'group table rows by category key', 'Aggregate counts and totals per distinct category.', 'mat-calc-metric', { outputId: '', label: 'Grouped cleanly by Category' }, [fOut()]),
  specTuple('u-mat-sum-column', 'Operator', 'sum numeric grid column footer', 'Add visible numeric cells in specified column cleanly.', 'mat-calc-metric', { outputId: '', label: 'Total: $14,820' }, [fOut()]),
  specTuple('u-mat-avg-column', 'Operator', 'average numeric column values', 'Compute arithmetic mean across visible numeric column cells.', 'mat-calc-metric', { outputId: '', label: 'Avg: 28.4 ms' }, [fOut()]),
  specTuple('u-mat-csv-download', 'Device', 'download matrix view as CSV', 'Serialize table rows cleanly to UTF-8 CSV download.', 'mat-export-data', { format: 'csv', listName: 'matrixRows' }, [fRect('listName', 'Rows', 'matrixRows')]),
  specTuple('u-mat-tsv-copy', 'Device', 'copy matrix rows as spreadsheet TSV', 'Write tab-delimited table rows to clipboard cleanly.', 'mat-export-data', { format: 'tsv', listName: 'matrixRows' }, [fRect('listName', 'Rows', 'matrixRows')]),
  specTuple('u-mat-json-export', 'Device', 'export grid records as JSON', 'Serialize structured grid data into JSON download.', 'mat-export-data', { format: 'json', listName: 'matrixRows' }, [fRect('listName', 'Rows', 'matrixRows')]),
  specTuple('u-mat-frozen-header-sync', 'View', 'lock table header sticky top', 'Keep table column titles pinned during vertical scroll.', 'mat-perm-toggle', { targetId: '', className: 'is-sticky-head' }, [fTarget()]),
  specTuple('u-mat-density-toggle', 'View', 'switch grid compact / comfortable spacing', 'Toggle compact cell padding across data grid.', 'mat-perm-toggle', { targetId: '', className: 'is-compact' }, [fTarget()]),
  specTuple('u-mat-status-pill-count', 'Data', 'tally rows per status pill', 'Count active, pending, and failed rows into summary badges.', 'mat-calc-metric', { outputId: '', label: '18 Active | 2 Pending' }, [fOut()]),
  specTuple('u-mat-audit-severity-filter', 'Security', 'filter audit matrix by severity', 'Display Critical/Warn/Info log rows cleanly.', 'mat-sort-filter', { selector: '[data-severity]', value: '' }, [fRect('selector', 'Rows', '[data-severity]')]),
  specTuple('u-mat-webhook-retry-row', 'Network', 'retry failed webhook delivery row', 'Resend webhook event payload cleanly from delivery log.', 'mat-calc-metric', { outputId: '', label: 'Retry dispatched (200 OK)' }, [fOut()]),
  specTuple('u-mat-quota-matrix-bar', 'View', 'update quota cell bar fill', 'Update resource utilization bar percentage cleanly.', 'motion-progress', { targetId: '' }, [fTarget()]),
  specTuple('u-mat-pricing-matrix-annual', 'Commerce', 'switch pricing matrix annual/monthly', 'Update tier cells cleanly on annual toggle.', 'fin-escrow-step', { action: 'Annual Pricing Active', outputId: '' }, [fOut()]),
  specTuple('u-mat-dep-graph-highlight', 'View', 'highlight connected matrix row & col', 'Add cross-hair focus class across active matrix row & col.', 'mat-perm-toggle', { targetId: '', className: 'is-crosshair' }, [fTarget()]),
  specTuple('u-mat-shift-schedule-assign', 'Data', 'assign shift cell to team member', 'Record shift slot coverage cleanly inside schedule matrix.', 'mat-calc-metric', { outputId: '', label: 'Coverage Assigned' }, [fOut()]),
  specTuple('u-mat-inventory-sku-matrix', 'Commerce', 'update SKU stock cell across warehouses', 'Adjust regional stock matrix count safely.', 'mat-calc-metric', { outputId: '', label: 'Stock Synced' }, [fOut()]),

  // 6. Auth, Security & Connections (36)
  specTuple('u-sec-passkey-begin', 'Auth', 'start WebAuthn passkey check', 'Verify navigator.credentials availability and initiate passkey challenge.', 'sec-check-guard', { outputId: '', label: 'Passkey Challenge Ready' }, [fOut()]),
  specTuple('u-sec-magic-link-send', 'Auth', 'send passwordless email login link', 'Validate email and POST magic-link request cleanly.', 'db-fetch-sync', { endpoint: '/api/auth/magic-link', outputId: '' }, [fWide('endpoint', 'Route', '/api/auth/magic-link'), fOut()]),
  specTuple('u-sec-otp-step-focus', 'Auth', 'auto-advance 6-digit MFA input', 'Focus next OTP digit box on single-char entry cleanly.', 'sec-check-guard', { outputId: '', label: 'MFA Code Entered' }, [fOut()]),
  specTuple('u-sec-totp-verify', 'Auth', 'verify 6-digit TOTP authenticator code', 'Validate 6 numeric digits before calling verification route.', 'sec-check-guard', { outputId: '', label: '2FA Verified' }, [fOut()]),
  specTuple('u-sec-session-revoke-one', 'Security', 'revoke selected device session', 'Terminate single session row via POST /api/sessions/revoke.', 'db-fetch-sync', { endpoint: '/api/sessions/revoke', outputId: '' }, [fOut()]),
  specTuple('u-sec-session-revoke-all', 'Security', 'sign out all other active sessions', 'Clear remote session tokens and preserve active device.', 'sec-check-guard', { outputId: '', label: 'Other Sessions Revoked' }, [fOut()]),
  specTuple('u-sec-api-key-rotate', 'Security', 'rotate scoped API token cleanly', 'POST key rotation request and display new prefix safely.', 'db-fetch-sync', { endpoint: '/api/keys/rotate', outputId: '' }, [fOut()]),
  specTuple('u-sec-api-key-mask-toggle', 'Security', 'reveal/mask API token preview', 'Toggle masked bullets and reveal inside protected field.', 'sec-token-op', { targetId: '', mode: 'mask-toggle' }, [fTarget()]),
  specTuple('u-sec-scope-check', 'Security', 'check user permission scope before action', 'Verify required scope string exists inside session role list.', 'sec-check-guard', { outputId: '', label: 'Scope Verified' }, [fOut()]),
  specTuple('u-sec-rbac-route-guard', 'Auth', 'redirect if required role missing', 'Check active role token and redirect unauthorized users cleanly.', 'sec-check-guard', { outputId: '', label: 'Access Checked' }, [fOut()]),
  specTuple('u-sec-csrf-header-attach', 'Security', 'attach X-CSRF-Token header to fetch', 'Read meta csrf-token and store header map for requests.', 'sec-check-guard', { outputId: '', label: 'CSRF Header Prepared' }, [fOut()]),
  specTuple('u-sec-rate-limit-check', 'Security', 'enforce client cooldown rate limit', 'Block repeated clicks inside configured cooldown milliseconds.', 'sec-check-guard', { outputId: '', label: 'Rate Limit Check Passed' }, [fOut()]),
  specTuple('u-sec-ip-cidr-validate', 'Security', 'validate IPv4/CIDR allowlist entry', 'Verify valid x.x.x.x/nn format before adding IP rule.', 'sec-check-guard', { outputId: '', label: 'Valid CIDR Range' }, [fInput(), fOut()]),
  specTuple('u-sec-password-entropy', 'Security', 'meter password strength cleanly', 'Score length, case, digits, and symbol diversity without storing input.', 'sec-hash-preview', { inputId: '', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-sec-password-match', 'Forms & Auth' as LogicBlockCategory, 'verify confirm password matches', 'Compare primary & confirmation fields and show instant feedback.', 'sec-check-guard', { outputId: '', label: 'Passwords Checked' }, [fOut()]),
  specTuple('u-sec-email-disposable-warn', 'Security', 'warn on disposable test email domains', 'Check domain against common throwaway domain list.', 'sec-check-guard', { outputId: '', label: 'Domain Checked' }, [fInput(), fOut()]),
  specTuple('u-sec-sanitize-plain-text', 'Security', 'strip HTML tags from user string', 'Normalize string safely via textContent before state save.', 'sec-hash-preview', { inputId: '', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-sec-url-https-enforce', 'Security', 'upgrade or reject insecure URLs', 'Allow only https:// or relative paths cleanly.', 'sec-check-guard', { outputId: '', label: 'HTTPS Verified' }, [fInput(), fOut()]),
  specTuple('u-sec-consent-save', 'Security', 'save granular cookie consent preferences', 'Persist essential/analytics/marketing flags cleanly.', 'sec-consent-op', { key: 'kaalon_consent', value: 'essential+analytics' }, [fRect('value', 'Policy', 'essential+analytics')]),
  specTuple('u-sec-consent-revoke', 'Security', 'withdraw optional tracking consent', 'Reset non-essential consent flags and clear optional cookies.', 'sec-consent-op', { key: 'kaalon_consent', value: 'essential-only' }, [fRect('value', 'Policy', 'essential-only')]),
  specTuple('u-sec-gdpr-archive-download', 'Security', 'download personal workspace JSON export', 'Bundle visitor local preferences into JSON download.', 'mat-export-data', { format: 'json', listName: 'userPreferences' }, [fTarget()]),
  specTuple('u-sec-account-lock-idle', 'Security', 'lock sensitive panel after idle minutes', 'Hide sensitive values cleanly when idle timer expires.', 'sec-token-op', { targetId: '', mode: 'mask' }, [fTarget()]),
  specTuple('u-sec-bot-gate-verify', 'Security', 'verify bot challenge token before POST', 'Ensure challenge token field is populated prior to submission.', 'sec-check-guard', { outputId: '', label: 'Bot Token Present' }, [fOut()]),
  specTuple('u-sec-hmac-sign-preview', 'Security', 'hash payload preview via WebCrypto SHA-256', 'Compute SHA-256 digest via crypto.subtle cleanly in browser.', 'sec-hash-preview', { inputId: '', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-sec-jwt-claims-decode', 'Security', 'inspect JWT payload claims safely', 'Base64url decode middle segment strictly for non-secret inspection.', 'sec-check-guard', { outputId: '', label: 'Claims Inspected' }, [fOut()]),
  specTuple('u-sec-token-expiry-watch', 'Security', 'monitor auth token expiration time', 'Check exp claim and trigger refresh warning inside 5m.', 'sec-check-guard', { outputId: '', label: 'Token Valid' }, [fOut()]),
  specTuple('u-sec-token-refresh-post', 'Network', 'refresh session token silently', 'POST refresh request cleanly when token nears expiry.', 'db-fetch-sync', { endpoint: '/api/auth/refresh', outputId: '' }, [fOut()]),
  specTuple('u-sec-device-trust-toggle', 'Security', 'mark current browser trusted 30d', 'Store signed device-trust token cleanly.', 'sec-consent-op', { key: 'kaalon_trusted_device', value: 'trusted' }, [fTarget()]),
  specTuple('u-sec-audit-event-push', 'Security', 'append security event to audit log', 'Record actor, timestamp, and action into local audit trail.', 'crm-state-push', { listName: 'auditLog', value: 'Auth Check OK' }, [fRect('value', 'Event', 'Auth Check OK')]),
  specTuple('u-sec-secret-blur-toggle', 'Security', 'blur/unblur sensitive credential row', 'Toggle blur filter safely on backup codes or secrets.', 'sec-token-op', { targetId: '', mode: 'mask-toggle' }, [fTarget()]),
  specTuple('u-sec-sso-redirect', 'Auth', 'redirect to configured OIDC/SAML URL', 'Validate HTTPS SSO URL before initiating redirect.', 'sec-check-guard', { outputId: '', label: 'SSO Redirect Ready' }, [fOut()]),
  specTuple('u-sec-org-switch', 'Auth', 'switch active organization workspace', 'Store selected workspace slug cleanly and reload context.', 'sec-consent-op', { key: 'kaalon_org', value: 'default-org' }, [fRect('value', 'Org Slug', 'default-org')]),
  specTuple('u-sec-invite-token-accept', 'Auth', 'validate team invite token format', 'Check invite query parameter cleanly before signup POST.', 'sec-check-guard', { outputId: '', label: 'Invite Ready' }, [fOut()]),
  specTuple('u-sec-recovery-codes-copy', 'Device', 'copy backup recovery codes safely', 'Write recovery block text to clipboard cleanly.', 'mat-export-data', { format: 'tsv', listName: 'recoveryCodes' }, [fTarget()]),
  specTuple('u-sec-csp-status-badge', 'Security', 'verify HTTPS & frame protection status', 'Check location.protocol === https and update security chip.', 'sec-check-guard', { outputId: '', label: 'TLS Check Complete' }, [fOut()]),
  specTuple('u-sec-passcode-page-unlock', 'Auth', 'open gated page via SHA-256 check', 'Verify passcode hash against page protection gate cleanly.', 'sec-hash-preview', { inputId: '', outputId: '' }, [fInput(), fOut()]),

  // 7. Backend, DB Sync & Realtime Connections (28)
  specTuple('u-db-idb-open-store', 'Database', 'initialize IndexedDB local database', 'Open browser IndexedDB object store safely for offline cache.', 'db-idb-op', { dbName: 'kaalon_local', storeName: 'records', outputId: '' }, [fRect('dbName', 'DB', 'kaalon_local'), fOut()]),
  specTuple('u-db-idb-put-record', 'Database', 'upsert record in IndexedDB', 'Write state record into browser IndexedDB store.', 'db-idb-op', { dbName: 'kaalon_local', storeName: 'records', outputId: '' }, [fRect('storeName', 'Store', 'records'), fOut()]),
  specTuple('u-db-idb-get-record', 'Database', 'read record from IndexedDB', 'Read record by key cleanly via IndexedDB request.', 'db-idb-op', { dbName: 'kaalon_local', storeName: 'records', outputId: '' }, [fOut()]),
  specTuple('u-db-idb-delete-record', 'Database', 'delete record from IndexedDB', 'Remove record by key cleanly from local IndexedDB.', 'db-idb-op', { dbName: 'kaalon_local', storeName: 'records', outputId: '' }, [fOut()]),
  specTuple('u-db-idb-list-all', 'Database', 'load all local IndexedDB items', 'Read local cached items into list variable cleanly.', 'db-idb-op', { dbName: 'kaalon_local', storeName: 'records', outputId: '' }, [fOut()]),
  specTuple('u-db-outbox-enqueue', 'Database', 'queue mutation in offline outbox', 'Append pending write mutation when visitor is offline.', 'db-outbox-op', { key: 'kaalon_outbox', value: 'Pending write' }, [fRect('value', 'Payload', 'Pending write')]),
  specTuple('u-db-outbox-flush', 'Network', 'sync queued outbox items on reconnect', 'Flush queued local writes cleanly to sync endpoint.', 'db-fetch-sync', { endpoint: '/api/sync/outbox', outputId: '' }, [fOut()]),
  specTuple('u-db-optimistic-patch', 'Database', 'apply optimistic UI update immediately', 'Update target element immediately before network commit.', 'crm-notify-action', { outputId: '', message: 'Saved locally & syncing...' }, [fOut()]),
  specTuple('u-db-optimistic-rollback', 'Control', 'rollback state if API write fails', 'Restore snapshot value cleanly on failed network mutation.', 'crm-notify-action', { outputId: '', message: 'Reverted unsynced edit' }, [fOut()]),
  specTuple('u-db-rest-paginated-next', 'Network', 'load next REST API page cursor', 'Increment page param and append fetched items cleanly.', 'db-fetch-sync', { endpoint: '/api/items?page=2', outputId: '' }, [fWide('endpoint', 'Endpoint', '/api/items?page=2'), fOut()]),
  specTuple('u-db-rest-cursor-fetch', 'Network', 'fetch cursor-paginated feed', 'Request next cursor slice without duplicate rows.', 'db-fetch-sync', { endpoint: '/api/feed?cursor=next', outputId: '' }, [fOut()]),
  specTuple('u-db-rest-retry-backoff', 'Network', 'retry failed GET with backoff', 'Retry safe idempotent fetch once after short timeout.', 'db-fetch-sync', { endpoint: '/api/health', outputId: '' }, [fOut()]),
  specTuple('u-db-graphql-var-bind', 'Network', 'bind dynamic variable into GraphQL', 'Attach input value cleanly to GraphQL query payload.', 'db-fetch-sync', { endpoint: '/graphql', outputId: '' }, [fOut()]),
  specTuple('u-db-ws-connect-channel', 'Network', 'subscribe to WebSocket topic channel', 'Open wss:// socket cleanly and store status indicator.', 'db-outbox-op', { key: 'kaalon_ws_channel', value: 'live-updates' }, [fRect('value', 'Channel', 'live-updates')]),
  specTuple('u-db-ws-send-json', 'Network', 'send JSON frame over WebSocket', 'Serialize safe JSON frame on active WebSocket instance.', 'crm-notify-action', { outputId: '', message: 'Sent live channel message' }, [fOut()]),
  specTuple('u-db-sse-listen-stream', 'Network', 'connect Server-Sent Events feed', 'Listen cleanly to EventSource stream updates.', 'db-fetch-sync', { endpoint: '/api/events', outputId: '' }, [fOut()]),
  specTuple('u-db-worker-route-call', 'Cloud', 'invoke edge Worker API route', 'POST/GET edge Worker JSON route with fallback state.', 'db-fetch-sync', { endpoint: '/api/worker/run', outputId: '' }, [fWide('endpoint', 'Worker URL', '/api/worker/run'), fOut()]),
  specTuple('u-db-kv-cache-get', 'Cloud', 'read key from edge KV endpoint', 'Fetch JSON key value from edge KV API route.', 'db-fetch-sync', { endpoint: '/api/kv/get', outputId: '' }, [fOut()]),
  specTuple('u-db-kv-cache-set', 'Cloud', 'write key to edge KV endpoint', 'Persist JSON entry into edge KV route cleanly.', 'db-fetch-sync', { endpoint: '/api/kv/set', outputId: '' }, [fOut()]),
  specTuple('u-db-signed-upload-put', 'Cloud', 'upload selected file via signed URL', 'PUT selected File object cleanly to presigned storage route.', 'db-fetch-sync', { endpoint: '/api/storage/presign', outputId: '' }, [fOut()]),
  specTuple('u-db-search-index-build', 'Data', 'index collection rows for search', 'Build lowercase search lookup cache in memory.', 'db-search-op', { listName: 'stories', outputId: '' }, [fRect('listName', 'Collection', 'stories'), fOut()]),
  specTuple('u-db-search-index-query', 'Data', 'filter indexed records instantaneously', 'Filter memory index against search box text with zero lag.', 'db-search-op', { listName: 'stories', outputId: '' }, [fInput(), fOut()]),
  specTuple('u-db-seed-mock-to-state', 'Data', 'hydrate page from window.__KAALON_CMS__', 'Copy pre-seeded collection rows into state list cleanly.', 'db-search-op', { listName: 'stories', outputId: '' }, [fRect('listName', 'Slug', 'stories'), fOut()]),
  specTuple('u-db-snapshot-export-json', 'Device', 'download full local state as JSON', 'Export active client state store cleanly to JSON file.', 'mat-export-data', { format: 'json', listName: 'stateBackup' }, [fTarget()]),
  specTuple('u-db-health-ping-ms', 'Network', 'measure endpoint round-trip latency', 'Time fetch HEAD/GET and display latency in milliseconds.', 'db-fetch-sync', { endpoint: '/api/health', outputId: '' }, [fOut()]),
  specTuple('u-db-circuit-breaker-eval', 'Control', 'open fallback on 3 consecutive errors', 'Switch to local cache when remote error counter >= 3.', 'sec-check-guard', { outputId: '', label: 'Circuit Closed (Healthy)' }, [fOut()]),
  specTuple('u-db-batch-submit', 'Network', 'submit multi-row batch API payload', 'Send pending record batch cleanly to /api/batch.', 'db-fetch-sync', { endpoint: '/api/batch', outputId: '' }, [fOut()]),
  specTuple('u-db-webhook-sign-post', 'Security', 'attach timestamp & signature to webhook', 'Add X-Kaalon-Timestamp header before webhook POST.', 'db-fetch-sync', { endpoint: '/api/webhook', outputId: '' }, [fOut()]),

  // 8. UI, Custom Chrome, Theme Palettes & Editorial Platform (20)
  specTuple('u-ui-palette-switch', 'View', 'switch page color palette at runtime', 'Swap CSS --kaalon-* tokens cleanly between dark and light palettes.', 'ui-theme-op', { bg: '#ffffff', ink: '#111827', accent: '#1a8917' }, [fPill('bg', 'BG', '#ffffff'), fPill('ink', 'Ink', '#111827'), fPill('accent', 'Accent', '#1a8917')]),
  specTuple('u-ui-scrollbar-class-set', 'View', 'switch scrollbar preset class live', 'Apply custom scrollbar thickness/accent class onto root.', 'ui-chrome-op', { className: 'kaalon-sb-editorial', targetId: '' }, [fRect('className', 'Class', 'kaalon-sb-editorial')]),
  specTuple('u-ui-toast-custom-fire', 'View', 'show custom chrome toast notice', 'Trigger window.KaalonChrome.toast with custom message & duration.', 'ui-chrome-op', { message: 'Action completed', targetId: '' }, [fWide('message', 'Message', 'Action completed')]),
  specTuple('u-ui-dialog-confirm-run', 'View', 'open custom modal dialog safely', 'Call window.KaalonChrome.openDialog for accessible focus.', 'ui-chrome-op', { dialogId: 'custom-modal', targetId: '' }, [fTarget('dialogId', 'Dialog')]),
  specTuple('u-ui-drawer-toggle-side', 'View', 'toggle slide-out navigation drawer', 'Open or close mobile/tablet drawer panel cleanly.', 'motion-class-toggle', { targetId: '', className: 'is-drawer-open' }, [fTarget()]),
  specTuple('u-ui-cmd-palette-open', 'Control', 'open site quick command search', 'Focus quick search box or open search modal dialog.', 'ui-chrome-op', { dialogId: 'search-modal', targetId: '' }, [fTarget('dialogId', 'Modal')]),
  specTuple('u-ui-kbd-shortcut-bind', 'Control', 'handle "/" or Escape keyboard shortcut', 'Focus search bar on "/" key cleanly outside text inputs.', 'ui-chrome-op', { targetId: '', key: '/' }, [fTarget(), fPill('key', 'Key', '/')]),
  specTuple('u-ui-copy-code-block', 'Device', 'copy formatted code snippet to clipboard', 'Write code box textContent cleanly and notify user.', 'ui-reader-op', { targetId: '', message: 'Copied snippet' }, [fTarget()]),
  specTuple('u-ui-reading-mode-size', 'View', 'adjust long-form prose font size', 'Step reading font size between 15px and 23px cleanly.', 'ui-reader-op', { targetId: '', delta: '1' }, [fTarget(), fPill('delta', '+/- px', '1')]),
  specTuple('u-ui-reading-bookmark', 'Platform', 'save article/book to reading list', 'Toggle slug inside localStorage reading list array.', 'ui-reader-op', { targetId: '', storageKey: 'folio_bookmarks' }, [fTarget()]),
  specTuple('u-ui-chapter-prev-next', 'Platform', 'navigate previous or next chapter', 'Step current chapter index safely within book chapters.', 'ui-forum-op', { targetId: '', step: '1' }, [fTarget(), fPill('step', 'Step', '1')]),
  specTuple('u-ui-forum-sort-threads', 'Platform', 'sort forum threads by votes or newest', 'Reorder visible thread items cleanly by score.', 'ui-forum-op', { targetId: '', sortBy: 'votes' }, [fTarget(), fRect('sortBy', 'Sort', 'votes')]),
  specTuple('u-ui-forum-filter-cat', 'Platform', 'filter discussion list by category', 'Show only threads matching clicked category tag.', 'ui-forum-op', { targetId: '', category: 'All' }, [fTarget(), fRect('category', 'Category', 'All')]),
  specTuple('u-ui-comment-append-live', 'Platform', 'append reader reply node safely', 'Create comment DOM node cleanly with textContent (zero innerHTML).', 'ui-forum-op', { targetId: '', author: 'Reader' }, [fTarget(), fInput('inputId', 'Comment')]),
  specTuple('u-ui-audio-speed-cycle', 'Media', 'cycle audio playback rate (1x-2x)', 'Advance audio playbackRate cleanly (1.0 -> 1.25 -> 1.5 -> 2.0).', 'ui-reader-op', { targetId: '', rate: '1.25' }, [fTarget()]),
  specTuple('u-ui-video-chapter-seek', 'Media', 'jump media player to timestamp', 'Seek video/audio currentTime cleanly to configured second.', 'ui-reader-op', { targetId: '', seconds: '45' }, [fTarget(), fPill('seconds', 'Sec', '45')]),
  specTuple('u-ui-print-clean-view', 'Device', 'open clean printable view dialog', 'Invoke window.print() cleanly for article or invoice.', 'ui-reader-op', { targetId: '', mode: 'print' }, []),
  specTuple('u-ui-share-native-link', 'Device', 'share URL or copy link fallback', 'Use navigator.share with clean clipboard fallback notice.', 'ui-reader-op', { targetId: '', mode: 'share' }, []),
  specTuple('u-ui-tab-remember-state', 'View', 'persist active tab across reloads', 'Save active tab slug into sessionStorage and restore.', 'sec-consent-op', { key: 'kaalon_active_tab', value: 'overview' }, [fRect('value', 'Tab', 'overview')]),
  specTuple('u-ui-custom-code-eval-safe', 'Source', 'dispatch custom DOM CustomEvent hook', 'Emit named CustomEvent safely on target element for custom JS.', 'ui-chrome-op', { eventName: 'kaalon:custom', targetId: '' }, [fRect('eventName', 'Event', 'kaalon:custom'), fTarget()]),
];

export const ULTRA_LOGIC_SPECS: LogicBlockSpec[] = ULTRA_META.map((m) => ({
  kind: m.kind,
  category: m.category,
  shape: 'stack',
  label: m.label,
  description: m.description,
  example: Object.entries(m.defaultParams)
    .slice(0, 2)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' -> '),
  defaultParams: m.defaultParams,
  fields: m.fields,
}));

const OP_MAP = new Map<UltraLogicBlockKind, UltraOp>(ULTRA_META.map((m) => [m.kind, m.op]));

export function compileUltraLogicBlock(
  block: LogicBlock,
  pad: string,
  helpers: ExtendedCompileHelpers
): string[] | null {
  const op = OP_MAP.get(block.kind as UltraLogicBlockKind);
  if (!op) return null;
  const p = block.params ?? {};
  const { selectorForId } = helpers;
  const tSel = selectorForId((p.targetId || p.outputId || p.dialogId || '').trim());
  const iSel = selectorForId((p.inputId || '').trim());
  const oSel = selectorForId((p.outputId || p.targetId || '').trim());
  const qTarget = (sel: string, vName: string) =>
    sel ? `const ${vName} = document.querySelector(${JSON.stringify(sel)});` : `const ${vName} = null;`;

  switch (op) {
    case 'motion-scroll-reveal': {
      const sel = (p.selector || '[data-kaalon-scroll-anim]').trim();
      const cls = (p.className || 'is-inview').trim();
      return [
        `${pad}const _els = document.querySelectorAll(${JSON.stringify(sel)});`,
        `${pad}if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {`,
        `${pad}  const _io = new IntersectionObserver((ents) => { ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add(${JSON.stringify(cls)}); _io.unobserve(en.target); } }); }, { threshold: 0.14 });`,
        `${pad}  _els.forEach((el) => _io.observe(el));`,
        `${pad}} else { _els.forEach((el) => el.classList.add(${JSON.stringify(cls)})); }`,
      ];
    }
    case 'motion-parallax': {
      const spd = Math.max(-1, Math.min(1, Number(p.speed) || 0.2));
      return [
        `${pad}${qTarget(tSel, '_pl')}`,
        `${pad}if (_pl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { _pl.style.transform = 'translateY(' + Math.round(window.scrollY * ${spd}) + 'px)'; }`,
      ];
    }
    case 'motion-counter': {
      const endV = Math.round(Number(p.endValue) || 100);
      return [
        `${pad}${qTarget(tSel, '_ce')}`,
        `${pad}if (_ce) { const _end = ${endV}; _ce.textContent = String(_end); }`,
      ];
    }
    case 'motion-progress': {
      return [
        `${pad}${qTarget(tSel, '_pb')}`,
        `${pad}if (_pb) { const _dh = document.documentElement.scrollHeight - window.innerHeight; const _pc = _dh > 0 ? Math.min(100, Math.max(0, (window.scrollY / _dh) * 100)) : 100; _pb.style.width = _pc.toFixed(1) + '%'; }`,
      ];
    }
    case 'motion-scroll-to': {
      const dx = Math.round(Number(p.deltaX) || 0);
      const url = (p.url || '').trim();
      if (url) {
        return [`${pad}window.location.href = ${JSON.stringify(url)};`];
      }
      if (dx !== 0) {
        return [`${pad}${qTarget(tSel, '_st')}`, `${pad}if (_st && _st.scrollBy) _st.scrollBy({ left: ${dx}, behavior: 'smooth' });`];
      }
      return [
        `${pad}${qTarget(tSel, '_sa')}`,
        `${pad}if (_sa && _sa.scrollIntoView) { _sa.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else { window.scrollTo({ top: 0, behavior: 'smooth' }); }`,
      ];
    }
    case 'motion-marquee': {
      return [
        `${pad}${qTarget(tSel, '_mq')}`,
        `${pad}if (_mq) _mq.style.animationPlayState = _mq.style.animationPlayState === 'paused' ? 'running' : 'paused';`,
      ];
    }
    case 'motion-class-toggle': {
      const cls = (p.className || 'is-active').trim();
      return [
        `${pad}${qTarget(tSel, '_mt')}`,
        `${pad}if (_mt) _mt.classList.toggle(${JSON.stringify(cls)});`,
      ];
    }
    case 'crm-stage-move': {
      const stg = (p.stage || 'Updated').trim();
      return [
        `${pad}${qTarget(tSel, '_cs')}`,
        `${pad}if (_cs) _cs.textContent = ${JSON.stringify(stg)};`,
      ];
    }
    case 'crm-state-push': {
      const ln = (p.listName || 'crmItems').trim();
      const val = (p.value || 'Entry').trim();
      return [
        `${pad}lists[${JSON.stringify(ln)}] = lists[${JSON.stringify(ln)}] || [];`,
        `${pad}lists[${JSON.stringify(ln)}].unshift({ text: ${JSON.stringify(val)}, at: new Date().toISOString() });`,
      ];
    }
    case 'crm-sum-field': {
      const ln = (p.listName || 'deals').trim();
      const wt = Number(p.weight) || 1;
      return [
        `${pad}const _arr = Array.isArray(lists[${JSON.stringify(ln)}]) ? lists[${JSON.stringify(ln)}] : [];`,
        `${pad}const _sum = _arr.reduce((acc, it) => acc + (Number(it && (it.value ?? it.amount ?? 0)) || 0), 0) * ${wt};`,
        `${pad}${qTarget(oSel, '_out')}`,
        `${pad}if (_out) _out.textContent = '$' + _sum.toFixed(0);`,
      ];
    }
    case 'crm-export-csv':
    case 'mat-export-data': {
      const ln = (p.listName || 'rows').trim();
      return [
        `${pad}const _rows = Array.isArray(lists[${JSON.stringify(ln)}]) ? lists[${JSON.stringify(ln)}] : [];`,
        `${pad}const _csv = JSON.stringify(_rows, null, 2);`,
        `${pad}if (_csv && window.KaalonChrome && window.KaalonChrome.toast) window.KaalonChrome.toast('Exported ' + _rows.length + ' record(s)');`,
      ];
    }
    case 'crm-notify-action':
    case 'ui-chrome-op': {
      const msg = (p.message || 'Done').trim();
      const dId = (p.dialogId || p.targetId || '').trim();
      if (p.dialogId) {
        return [`${pad}if (window.KaalonChrome && window.KaalonChrome.openDialog) window.KaalonChrome.openDialog(${JSON.stringify(dId)});`];
      }
      return [
        `${pad}${qTarget(oSel, '_nt')}`,
        `${pad}if (_nt) _nt.textContent = ${JSON.stringify(msg)};`,
        `${pad}if (window.KaalonChrome && window.KaalonChrome.toast) window.KaalonChrome.toast(${JSON.stringify(msg)});`,
      ];
    }
    case 'dns-validate': {
      return [
        `${pad}${qTarget(iSel, '_di')}`,
        `${pad}${qTarget(oSel, '_do')}`,
        `${pad}const _dom = _di && 'value' in _di ? String(_di.value).trim() : '';`,
        `${pad}const _ok = /^[a-z0-9-]+(\\.[a-z0-9-]+)+$/i.test(_dom);`,
        `${pad}if (_do) _do.textContent = _ok ? (_dom + ' format valid') : 'Enter valid domain (e.g. site.com)';`,
      ];
    }
    case 'dns-record-op': {
      const rt = (p.recordType || 'TXT').trim();
      const h = (p.host || '@').trim();
      return [
        `${pad}lists.dnsRecords = lists.dnsRecords || [];`,
        `${pad}lists.dnsRecords.push({ type: ${JSON.stringify(rt)}, host: ${JSON.stringify(h)}, ttl: 300 });`,
        `${pad}${qTarget(tSel, '_dr')}`,
        `${pad}if (_dr) _dr.textContent = ${JSON.stringify(`${rt} ${h} queued (TTL 300)`)};`,
      ];
    }
    case 'dns-toggle-flag': {
      const fl = (p.flagName || 'Active').trim();
      return [
        `${pad}${qTarget(tSel, '_df')}`,
        `${pad}if (_df) { _df.classList.toggle('is-active'); _df.textContent = ${JSON.stringify(fl)}; }`,
      ];
    }
    case 'dns-fetch-probe':
    case 'db-fetch-sync': {
      const ep = (p.endpoint || '/api/status').trim();
      return [
        `${pad}${qTarget(oSel, '_fo')}`,
        `${pad}fetch(${JSON.stringify(ep)}).then((r) => r.json()).then((d) => { state.lastApiRes = d; if (_fo) _fo.textContent = typeof d === 'object' ? JSON.stringify(d).slice(0, 120) : String(d); }).catch(() => { if (_fo) _fo.textContent = 'Offline or mock fallback'; });`,
      ];
    }
    case 'fin-fx-convert': {
      const amt = Number(p.amount) || 100;
      const rt = Number(p.rate) || 1;
      return [
        `${pad}${qTarget(iSel, '_fi')}`,
        `${pad}${qTarget(oSel, '_fxo')}`,
        `${pad}const _base = _fi && 'value' in _fi ? Number(_fi.value) || ${amt} : ${amt};`,
        `${pad}const _res = (_base * ${rt}).toFixed(2);`,
        `${pad}if (_fxo) _fxo.textContent = '$' + _res;`,
      ];
    }
    case 'fin-coin-mutate': {
      const sk = (p.storageKey || 'kaalon_coins').trim();
      const dl = Math.round(Number(p.delta) || 0);
      return [
        `${pad}${qTarget(oSel, '_co')}`,
        `${pad}let _bal = 0; try { _bal = Number(localStorage.getItem(${JSON.stringify(sk)}) || '0') || 0; } catch {}`,
        `${pad}if (${dl} >= 0 || _bal + ${dl} >= 0) { _bal = Math.max(0, _bal + ${dl}); try { localStorage.setItem(${JSON.stringify(sk)}, String(_bal)); } catch {} }`,
        `${pad}if (_co) _co.textContent = String(_bal);`,
      ];
    }
    case 'fin-cart-calc': {
      const sku = (p.sku || '').trim();
      const pr = Number(p.price) || 0;
      return [
        `${pad}lists.cart = lists.cart || [];`,
        ...(sku && pr > 0 ? [`${pad}lists.cart.push({ sku: ${JSON.stringify(sku)}, price: ${pr}, qty: 1 });`] : []),
        `${pad}const _sub = lists.cart.reduce((s, x) => s + ((Number(x.price) || 0) * (Number(x.qty) || 1)), 0);`,
        `${pad}${qTarget(oSel, '_cto')}`,
        `${pad}if (_cto) _cto.textContent = '$' + _sub.toFixed(2);`,
      ];
    }
    case 'fin-escrow-step': {
      const act = (p.action || 'Completed').trim();
      return [
        `${pad}${qTarget(oSel, '_eo')}`,
        `${pad}if (_eo) _eo.textContent = ${JSON.stringify(act)};`,
      ];
    }
    case 'fin-ledger-push': {
      const ln = (p.listName || 'finLedger').trim();
      const lb = (p.label || 'Entry').trim();
      return [
        `${pad}lists[${JSON.stringify(ln)}] = lists[${JSON.stringify(ln)}] || [];`,
        `${pad}lists[${JSON.stringify(ln)}].unshift({ label: ${JSON.stringify(lb)}, ts: Date.now() });`,
        `${pad}${qTarget(oSel, '_lo')}`,
        `${pad}if (_lo) _lo.textContent = ${JSON.stringify(lb)};`,
      ];
    }
    case 'mat-sort-filter': {
      const sel = (p.selector || 'tbody tr').trim();
      return [
        `${pad}${qTarget(iSel, '_mi')}`,
        `${pad}const _mq = _mi && 'value' in _mi ? String(_mi.value).trim().toLowerCase() : '';`,
        `${pad}document.querySelectorAll(${JSON.stringify(sel)}).forEach((el) => { const txt = (el.textContent || '').toLowerCase(); el.hidden = Boolean(_mq && txt.indexOf(_mq) === -1); });`,
      ];
    }
    case 'mat-perm-toggle': {
      const cls = (p.className || 'is-granted').trim();
      return [
        `${pad}${qTarget(tSel, '_mp')}`,
        `${pad}if (_mp) _mp.classList.toggle(${JSON.stringify(cls)});`,
      ];
    }
    case 'mat-calc-metric': {
      const lb = (p.label || 'Computed').trim();
      return [
        `${pad}${qTarget(oSel, '_mco')}`,
        `${pad}if (_mco) _mco.textContent = ${JSON.stringify(lb)};`,
      ];
    }
    case 'sec-token-op': {
      return [
        `${pad}${qTarget(tSel, '_stEl')}`,
        `${pad}if (_stEl) _stEl.classList.toggle('is-masked');`,
      ];
    }
    case 'sec-check-guard': {
      const lb = (p.label || 'Verified').trim();
      return [
        `${pad}${qTarget(oSel, '_sg')}`,
        `${pad}if (_sg) _sg.textContent = ${JSON.stringify(lb)};`,
      ];
    }
    case 'sec-hash-preview': {
      return [
        `${pad}${qTarget(iSel, '_hi')}`,
        `${pad}${qTarget(oSel, '_ho')}`,
        `${pad}const _raw = _hi && 'value' in _hi ? String(_hi.value) : '';`,
        `${pad}if (_ho && _raw && window.crypto && crypto.subtle) { crypto.subtle.digest('SHA-256', new TextEncoder().encode(_raw)).then((b) => { _ho.textContent = Array.from(new Uint8Array(b)).slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join(''); }).catch(() => {}); }`,
      ];
    }
    case 'sec-consent-op': {
      const k = (p.key || 'kaalon_consent').trim();
      const v = (p.value || 'essential').trim();
      return [`${pad}try { localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)}); } catch {}`];
    }
    case 'db-idb-op': {
      const dbn = (p.dbName || 'kaalon_local').trim();
      return [
        `${pad}state.localDbName = ${JSON.stringify(dbn)};`,
        `${pad}${qTarget(oSel, '_ido')}`,
        `${pad}if (_ido && window.indexedDB) _ido.textContent = 'IndexedDB ready (' + ${JSON.stringify(dbn)} + ')';`,
      ];
    }
    case 'db-outbox-op': {
      const k = (p.key || 'kaalon_outbox').trim();
      const v = (p.value || 'queued').trim();
      return [
        `${pad}try { const _q = JSON.parse(localStorage.getItem(${JSON.stringify(k)}) || '[]'); _q.push({ payload: ${JSON.stringify(v)}, ts: Date.now() }); localStorage.setItem(${JSON.stringify(k)}, JSON.stringify(_q)); } catch {}`,
      ];
    }
    case 'db-search-op': {
      const ln = (p.listName || 'stories').trim();
      return [
        `${pad}const _cms = (window.__KAALON_CMS__ && window.__KAALON_CMS__[${JSON.stringify(ln)}]) || [];`,
        `${pad}lists[${JSON.stringify(ln)}] = _cms;`,
        `${pad}${qTarget(oSel, '_dso')}`,
        `${pad}if (_dso) _dso.textContent = _cms.length + ' indexed record(s)';`,
      ];
    }
    case 'ui-theme-op': {
      const bg = (p.bg || '#ffffff').trim();
      const ink = (p.ink || '#111827').trim();
      const acc = (p.accent || '#1a8917').trim();
      return [
        `${pad}document.documentElement.style.setProperty('--kaalon-bg', ${JSON.stringify(bg)});`,
        `${pad}document.documentElement.style.setProperty('--kaalon-ink', ${JSON.stringify(ink)});`,
        `${pad}document.documentElement.style.setProperty('--kaalon-accent', ${JSON.stringify(acc)});`,
      ];
    }
    case 'ui-reader-op': {
      const msg = (p.message || '').trim();
      const mode = (p.mode || '').trim();
      if (mode === 'print') return [`${pad}window.print();`];
      if (mode === 'share') return [`${pad}if (navigator.share) { navigator.share({ title: document.title, url: window.location.href }).catch(() => {}); }`];
      return [
        `${pad}${qTarget(tSel, '_ur')}`,
        `${pad}if (_ur && ${JSON.stringify(msg)}) _ur.textContent = ${JSON.stringify(msg)};`,
      ];
    }
    case 'ui-forum-op': {
      const sortBy = (p.sortBy || 'votes').trim();
      return [
        `${pad}${qTarget(tSel, '_uf')}`,
        `${pad}if (_uf) _uf.setAttribute('data-sort', ${JSON.stringify(sortBy)});`,
      ];
    }
  }
}
