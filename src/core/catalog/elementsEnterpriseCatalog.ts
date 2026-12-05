import { createNodeId } from '../id';
import type { IconName } from '../../ui/icons';
import type { BlockCategory, BlockDefinition, CanvasNode, NodeBinding } from '../types';

const SAFE_ENT_SVG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%230b0c10'/%3E%3Crect x='24' y='24' width='592' height='312' rx='10' fill='%2314161d' stroke='%23252834'/%3E%3Crect x='48' y='52' width='180' height='16' rx='4' fill='%232563eb'/%3E%3Crect x='48' y='88' width='544' height='196' rx='8' fill='%230d0e12' stroke='%2321232b'/%3E%3C/svg%3E";

const elNode = (
  tag: string,
  label: string,
  opts: {
    text?: string;
    attrs?: Record<string, string>;
    styles?: Record<string, string>;
    binding?: NodeBinding;
    children?: CanvasNode[];
  } = {}
): CanvasNode => ({
  id: createNodeId(tag),
  tag,
  label,
  text: opts.text,
  attrs: opts.attrs ?? {},
  styles: { desktop: opts.styles ?? {} },
  binding: opts.binding,
  children: opts.children ?? [],
});

interface EntElementBp {
  id: string;
  label: string;
  category: BlockCategory;
  icon: IconName;
  archetype:
    | 'panel'
    | 'grid2'
    | 'grid3'
    | 'headline'
    | 'badge-pill'
    | 'input-field'
    | 'select-field'
    | 'form-row'
    | 'action-btn'
    | 'kpi-tile'
    | 'data-table'
    | 'api-widget'
    | 'price-tag'
    | 'auth-chip'
    | 'feed-card'
    | 'safe-image'
    | 'nav-item'
    | 'code-box';
  detail?: string;
  endpoint?: string;
}

const ENT_ELEMENT_BLUEPRINTS: EntElementBp[] = [
  // Layout (14)
  { id: 'ent-lay-sidebar-pane', label: 'Fixed Left Workspace Pane', category: 'Layout', icon: 'layout', archetype: 'grid2', detail: '260px sidebar paired with flexible content frame.' },
  { id: 'ent-lay-split-inspector', label: 'Two-Column Detail Split', category: 'Layout', icon: 'grid-2', archetype: 'grid2', detail: 'Primary stream with 320px summary column.' },
  { id: 'ent-lay-four-col-bar', label: 'Four-Metric Grid Row', category: 'Layout', icon: 'grid-4', archetype: 'grid3', detail: 'Four balanced horizontal stat containers.' },
  { id: 'ent-lay-command-bar', label: 'Sticky Action Toolbar', category: 'Layout', icon: 'flex-row', archetype: 'grid3', detail: 'Title, filter input, and primary button.' },
  { id: 'ent-lay-drawer-shell', label: 'Slide-Over Detail Drawer', category: 'Layout', icon: 'container', archetype: 'panel', detail: 'Structured overlay panel with close trigger.' },
  { id: 'ent-lay-empty-state', label: 'No Records Empty Box', category: 'Layout', icon: 'container', archetype: 'panel', detail: 'No matching entries found for the selected filter.' },
  { id: 'ent-lay-subnav-rail', label: 'Vertical Settings Nav Box', category: 'Layout', icon: 'list', archetype: 'panel', detail: 'Profile, Team, Billing, API Keys' },
  { id: 'ent-lay-status-banner', label: 'Inline Maintenance Notice', category: 'Layout', icon: 'alert', archetype: 'panel', detail: 'Scheduled maintenance window: Sunday 02:00 UTC.' },
  { id: 'ent-lay-kv-table', label: 'Metadata Summary Card', category: 'Layout', icon: 'card', archetype: 'grid2', detail: 'Region: us-east-1 | Runtime: Workers' },
  { id: 'ent-lay-tab-surface', label: 'Tabbed Content Frame', category: 'Layout', icon: 'tabs', archetype: 'panel', detail: 'Bordered container paired with tab navigation.' },
  { id: 'ent-lay-accordion-stack', label: 'Accordion Group Frame', category: 'Layout', icon: 'accordion', archetype: 'panel', detail: 'Grouped expandable FAQ disclosure rows.' },
  { id: 'ent-lay-scroll-feed', label: 'Bounded Scrollable Feed', category: 'Layout', icon: 'flex-col', archetype: 'panel', detail: 'Fixed-height feed panel with thin dark scrollbar.' },
  { id: 'ent-lay-action-footer', label: 'Sticky Dialog Footer Row', category: 'Layout', icon: 'flex-row', archetype: 'grid2', detail: 'Cancel and Save Changes action pair.' },
  { id: 'ent-lay-inset-warning', label: 'Danger Zone Frame', category: 'Layout', icon: 'shield', archetype: 'panel', detail: 'Destructive workspace controls with confirmation step.' },

  // Typography (12)
  { id: 'ent-typ-page-title', label: 'Enterprise Page Title H1', category: 'Typography', icon: 'heading', archetype: 'headline', detail: 'Operations Overview' },
  { id: 'ent-typ-section-title', label: 'Section Subheading H2', category: 'Typography', icon: 'subheading', archetype: 'headline', detail: 'Deployment Architecture' },
  { id: 'ent-typ-mono-id', label: 'Monospace Record ID Label', category: 'Typography', icon: 'kbd', archetype: 'badge-pill', detail: 'req_01J9XK2M8P' },
  { id: 'ent-typ-kpi-delta', label: 'Positive Trend Label', category: 'Typography', icon: 'metric', archetype: 'badge-pill', detail: '+12.4% month-over-month' },
  { id: 'ent-typ-sla-note', label: 'Uptime Compliance Line', category: 'Typography', icon: 'paragraph', archetype: 'panel', detail: 'Measured rolling availability across primary API nodes.' },
  { id: 'ent-typ-legal-clause', label: 'Plain Policy Summary Text', category: 'Typography', icon: 'paragraph', archetype: 'panel', detail: 'Data stays encrypted in transit over TLS 1.3 and stored with AES-256.' },
  { id: 'ent-typ-changelog-tag', label: 'Release Version Pill', category: 'Typography', icon: 'changelog', archetype: 'badge-pill', detail: 'Release 2.2.0' },
  { id: 'ent-typ-doc-callout', label: 'Technical Reference Note', category: 'Typography', icon: 'quote', archetype: 'panel', detail: 'Set CORS allowlist headers explicitly before deploying public endpoints.' },
  { id: 'ent-typ-stat-caption', label: 'Tabular Metric Caption', category: 'Typography', icon: 'typography', archetype: 'panel', detail: '99.95% measured quarterly delivery rate.' },
  { id: 'ent-typ-kbd-hint', label: 'Keyboard Shortcut Pill', category: 'Typography', icon: 'kbd', archetype: 'badge-pill', detail: 'Ctrl+K' },
  { id: 'ent-typ-empty-hint', label: 'Muted Secondary Hint', category: 'Typography', icon: 'paragraph', archetype: 'panel', detail: 'Run diagnostics or import a snapshot to inspect historical revisions.' },
  { id: 'ent-typ-timestamp', label: 'ISO Timestamp Badge', category: 'Typography', icon: 'badge', archetype: 'badge-pill', detail: '2026-12-03T06:00:00Z' },

  // Forms & Input (16)
  { id: 'ent-frm-vat-input', label: 'EU VAT Number Field', category: 'Forms & Input', icon: 'input', archetype: 'input-field', detail: 'DE123456789' },
  { id: 'ent-frm-tz-select', label: 'IANA Timezone Selector', category: 'Forms & Input', icon: 'select', archetype: 'select-field', detail: 'UTC | America/New_York | Europe/London' },
  { id: 'ent-frm-slug-input', label: 'URL Slug Input Field', category: 'Forms & Input', icon: 'input', archetype: 'input-field', detail: 'quarterly-report' },
  { id: 'ent-frm-webhook-url', label: 'Webhook Endpoint Input', category: 'Forms & Input', icon: 'input', archetype: 'input-field', detail: 'https://hooks.example.com/events' },
  { id: 'ent-frm-seat-count', label: 'Workspace Seat Number Input', category: 'Forms & Input', icon: 'input', archetype: 'input-field', detail: '5' },
  { id: 'ent-frm-date-slot', label: 'Appointment Date Input', category: 'Forms & Input', icon: 'input', archetype: 'input-field', detail: '2026-12-15' },
  { id: 'ent-frm-role-select', label: 'Member Role Selector', category: 'Forms & Input', icon: 'select', archetype: 'select-field', detail: 'Admin | Editor | Viewer' },
  { id: 'ent-frm-sla-select', label: 'Ticket Priority Selector', category: 'Forms & Input', icon: 'select', archetype: 'select-field', detail: 'P1 Critical | P2 High | P3 Normal' },
  { id: 'ent-frm-invite-row', label: 'Team Member Invite Form', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'colleague@company.com' },
  { id: 'ent-frm-coupon-row', label: 'Billing Promo Code Form', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'Enter promo code' },
  { id: 'ent-frm-waitlist-row', label: 'Capacity Waitlist Form', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'work@company.com' },
  { id: 'ent-frm-ticket-note', label: 'Support Note Composer', category: 'Forms & Input', icon: 'textarea', archetype: 'form-row', detail: 'Add internal handoff note' },
  { id: 'ent-frm-ip-cidr', label: 'IP Allowlist CIDR Input', category: 'Forms & Input', icon: 'shield', archetype: 'input-field', detail: '203.0.113.0/24' },
  { id: 'ent-frm-locale-select', label: 'Site Locale Selector', category: 'Forms & Input', icon: 'globe', archetype: 'select-field', detail: 'en-US | es-ES | fr-FR | de-DE' },
  { id: 'ent-frm-order-lookup', label: 'Order Reference Search', category: 'Forms & Input', icon: 'search', archetype: 'form-row', detail: 'Order ID (e.g. ORD-4091)' },
  { id: 'ent-frm-support-triage', label: 'Incident Triage Form Row', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'Describe affected service' },

  // Interactive (14)
  { id: 'ent-int-export-csv', label: 'Export CSV Action Button', category: 'Interactive', icon: 'export', archetype: 'action-btn', detail: 'Export CSV' },
  { id: 'ent-int-download-ics', label: 'Add to Calendar (.ics) Btn', category: 'Interactive', icon: 'button', archetype: 'action-btn', detail: 'Download .ics Invite' },
  { id: 'ent-int-print-pdf', label: 'Print / Save PDF Button', category: 'Interactive', icon: 'button', archetype: 'action-btn', detail: 'Print Receipt' },
  { id: 'ent-int-share-native', label: 'Share Page Native Button', category: 'Interactive', icon: 'link', archetype: 'action-btn', detail: 'Share Link' },
  { id: 'ent-int-escalate-btn', label: 'Escalate Ticket Button', category: 'Interactive', icon: 'alert', archetype: 'action-btn', detail: 'Escalate to On-Call' },
  { id: 'ent-int-approve-btn', label: 'Approve Workflow Button', category: 'Interactive', icon: 'button', archetype: 'action-btn', detail: 'Approve Request' },
  { id: 'ent-int-billing-toggle', label: 'Monthly / Annual Toggle', category: 'Interactive', icon: 'toggle-switch', archetype: 'action-btn', detail: 'Switch Billing Cycle' },
  { id: 'ent-int-rtl-switch', label: 'LTR / RTL Direction Btn', category: 'Interactive', icon: 'globe', archetype: 'action-btn', detail: 'Toggle RTL' },
  { id: 'ent-int-fullscreen-btn', label: 'Fullscreen Stage Button', category: 'Interactive', icon: 'zoom-in', archetype: 'action-btn', detail: 'Fullscreen' },
  { id: 'ent-int-wakelock-btn', label: 'Screen Wake Lock Toggle', category: 'Interactive', icon: 'eye', archetype: 'action-btn', detail: 'Keep Screen Awake' },
  { id: 'ent-int-gdpr-btn', label: 'Download My Data JSON Btn', category: 'Interactive', icon: 'shield', archetype: 'action-btn', detail: 'Export Local Data' },
  { id: 'ent-int-replay-dlq', label: 'Replay Offline Queue Btn', category: 'Interactive', icon: 'redo', archetype: 'action-btn', detail: 'Sync Pending Queue' },
  { id: 'ent-int-ping-health', label: 'Run Health Check Button', category: 'Interactive', icon: 'server', archetype: 'action-btn', detail: 'Probe Endpoints' },
  { id: 'ent-int-copy-bundle', label: 'Copy Diagnostics Button', category: 'Interactive', icon: 'copy', archetype: 'action-btn', detail: 'Copy Support Info' },

  // Data & Charts (18)
  { id: 'ent-dat-lead-score', label: 'CRM Lead Score Tile', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '84 / 100' },
  { id: 'ent-dat-sla-uptime', label: 'Rolling Uptime Percentage', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '99.972%' },
  { id: 'ent-dat-weighted-arr', label: 'Weighted Pipeline Forecast', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '$142,800' },
  { id: 'ent-dat-queue-depth', label: 'Open Tickets Queue Count', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '14 open' },
  { id: 'ent-dat-csat-score', label: 'Customer Satisfaction Avg', category: 'Data & Charts', icon: 'star', archetype: 'kpi-tile', detail: '4.8 / 5.0' },
  { id: 'ent-dat-quota-bar', label: 'Metered Usage Progress Bar', category: 'Data & Charts', icon: 'progress-bar', archetype: 'panel', detail: '68,400 / 100,000 requests used this cycle.' },
  { id: 'ent-dat-funnel-rows', label: 'Conversion Funnel Breakdown', category: 'Data & Charts', icon: 'chart', archetype: 'data-table', detail: 'Stage | Visitors | Conversion' },
  { id: 'ent-dat-crm-table', label: 'Active Deals Pipeline Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Account | Stage | Amount | Owner' },
  { id: 'ent-dat-ticket-table', label: 'Support SLA Queue Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Ticket | Priority | SLA Left | Assignee' },
  { id: 'ent-dat-booking-table', label: 'Upcoming Bookings Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Client | Slot | Timezone | Status' },
  { id: 'ent-dat-invoice-table', label: 'Billing History Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Invoice # | Date | Amount | State' },
  { id: 'ent-dat-service-table', label: 'Service Latency Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Region | Status | RTT | Errors' },
  { id: 'ent-dat-cms-table', label: 'CMS Collection Entries Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Title | Slug | Status | Updated' },
  { id: 'ent-dat-audit-table', label: 'Admin Action Audit Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Actor | Action | Target | Timestamp' },
  { id: 'ent-dat-utm-card', label: 'UTM Attribution Summary', category: 'Data & Charts', icon: 'chart', archetype: 'kpi-tile', detail: 'Source / Medium / Campaign' },
  { id: 'ent-dat-vitals-card', label: 'Browser Nav Timing Readout', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '112 ms DOM Load' },
  { id: 'ent-dat-quota-card', label: 'Storage Estimate Readout', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '2.4 MB Local Usage' },
  { id: 'ent-dat-ab-split-tile', label: 'Experiment Assignment Tile', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: 'Cohort: Variant A' },

  // API & Database (18)
  { id: 'ent-api-cms-grid', label: 'CMS JSON Collection Feed', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Loads data/posts.json cleanly.', endpoint: 'data/posts.json' },
  { id: 'ent-api-crm-sync', label: 'CRM Deals Sync Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/crm/deals.', endpoint: '/api/crm/deals' },
  { id: 'ent-api-slots-feed', label: 'Calendar Slots Live Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/calendar/slots.', endpoint: '/api/calendar/slots' },
  { id: 'ent-api-billing-usage', label: 'Metered Usage Live Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/billing/usage.', endpoint: '/api/billing/usage' },
  { id: 'ent-api-flags-panel', label: 'Remote Feature Flags Card', category: 'API & Database', icon: 'flash', archetype: 'api-widget', detail: 'Polls /api/flags cleanly.', endpoint: '/api/flags' },
  { id: 'ent-api-health-probe', label: 'Service Health Live Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Reads /api/health status.', endpoint: '/api/health' },
  { id: 'ent-api-webhook-outbox', label: 'Webhook Outbox Queue Card', category: 'API & Database', icon: 'cloud-upload', archetype: 'api-widget', detail: 'Replays pending /api/sync jobs.', endpoint: '/api/sync' },
  { id: 'ent-api-supa-profiles', label: 'Supabase Profiles Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Queries workspace member rows.', endpoint: '/api/supabase/profiles' },
  { id: 'ent-api-d1-invoices', label: 'Cloudflare D1 Invoices Box', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Reads paged billing rows.', endpoint: '/api/d1/invoices' },
  { id: 'ent-api-kv-notices', label: 'Cloudflare KV Banner Feed', category: 'API & Database', icon: 'cloud-upload', archetype: 'api-widget', detail: 'Reads global announcement.', endpoint: '/api/kv/notice' },
  { id: 'ent-api-r2-artifacts', label: 'Cloudflare R2 Exports Card', category: 'API & Database', icon: 'cloud-upload', archetype: 'api-widget', detail: 'Lists signed archive URLs.', endpoint: '/api/r2/exports' },
  { id: 'ent-api-pg-metrics', label: 'PostgreSQL Summary Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/pg/summary.', endpoint: '/api/pg/summary' },
  { id: 'ent-api-mysql-orders', label: 'MySQL Orders Live Feed', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/mysql/orders.', endpoint: '/api/mysql/orders' },
  { id: 'ent-api-mongo-logs', label: 'MongoDB Activity Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/mongo/logs.', endpoint: '/api/mongo/logs' },
  { id: 'ent-api-php-leads', label: 'PHP Leads Handler Tile', category: 'API & Database', icon: 'code', archetype: 'api-widget', detail: 'Submits cleanly to leads.php.', endpoint: 'api/leads.php' },
  { id: 'ent-api-laravel-jobs', label: 'Laravel Queue Status Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/queue/jobs.', endpoint: '/api/queue/jobs' },
  { id: 'ent-api-rails-audit', label: 'Rails Audit Events Feed', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /audit_events.json.', endpoint: '/audit_events.json' },
  { id: 'ent-api-fastapi-eval', label: 'FastAPI Worker Task Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to /api/tasks/status.', endpoint: '/api/tasks/status' },

  // Commerce (18)
  { id: 'ent-shp-seat-proration', label: 'Seat Proration Summary Box', category: 'Commerce', icon: 'cart', archetype: 'panel', detail: 'Added seats prorated across remaining days in billing cycle.' },
  { id: 'ent-shp-vat-field-box', label: 'B2B Tax & VAT Exemption Box', category: 'Commerce', icon: 'shield', archetype: 'form-row', detail: 'Enter EU VAT ID' },
  { id: 'ent-shp-annual-card', label: 'Annual Discount Tier Card', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: '$39 / mo (billed yearly)' },
  { id: 'ent-shp-enterprise-sla', label: 'Enterprise SLA Quote Card', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: 'Custom Volume Pricing' },
  { id: 'ent-shp-overage-notice', label: 'Usage Overage Rate Card', category: 'Commerce', icon: 'alert', archetype: 'panel', detail: 'Metered requests beyond quota billed at $0.01 per 1k.' },
  { id: 'ent-shp-trial-badge', label: 'Free Trial Days Left Pill', category: 'Commerce', icon: 'badge', archetype: 'badge-pill', detail: '14-Day Trial Active' },
  { id: 'ent-shp-dunning-bar', label: 'Past-Due Payment Alert Bar', category: 'Commerce', icon: 'alert', archetype: 'panel', detail: 'Update payment method to avoid service interruption.' },
  { id: 'ent-shp-credit-balance', label: 'Account Credit Balance Tile', category: 'Commerce', icon: 'metric', archetype: 'kpi-tile', detail: '$25.00 Account Credit' },
  { id: 'ent-shp-portal-cta', label: 'Manage Billing Portal Btn', category: 'Commerce', icon: 'cart', archetype: 'action-btn', detail: 'Open Billing Portal' },
  { id: 'ent-shp-invoice-receipt', label: 'Printable Invoice Block', category: 'Commerce', icon: 'list', archetype: 'panel', detail: 'Paid invoice receipt #INV-2026-88.' },
  { id: 'ent-shp-bundle-sku', label: 'Hardware + Cloud Bundle Card', category: 'Commerce', icon: 'cart', archetype: 'safe-image', detail: 'Starter Terminal Kit — $199' },
  { id: 'ent-shp-seat-stepper', label: 'Team Seats Counter Row', category: 'Commerce', icon: 'grid-2', archetype: 'grid2', detail: 'Active Seats: 5' },
  { id: 'ent-shp-currency-pill', label: 'Multi-Currency Price Tag', category: 'Commerce', icon: 'badge', archetype: 'badge-pill', detail: 'USD / EUR / GBP' },
  { id: 'ent-shp-sla-addon', label: 'Priority Support Add-On', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: '+$99 / month' },
  { id: 'ent-shp-refund-window', label: '30-Day Refund Guarantee Note', category: 'Commerce', icon: 'shield', archetype: 'panel', detail: 'Full refund available within 30 days of initial billing.' },
  { id: 'ent-shp-upsell-banner', label: 'Quota Upgrade Prompt Box', category: 'Commerce', icon: 'alert', archetype: 'panel', detail: 'Approaching seat limit — add capacity cleanly.' },
  { id: 'ent-shp-checkout-trust', label: 'Encrypted Checkout Note', category: 'Commerce', icon: 'lock', archetype: 'badge-pill', detail: 'Hosted Payment Link (Zero Raw Card Storage)' },
  { id: 'ent-shp-renewal-chip', label: 'Next Renewal Date Chip', category: 'Commerce', icon: 'badge', archetype: 'badge-pill', detail: 'Renews Monthly on Day 1' },

  // Auth & Security (16)
  { id: 'ent-sec-sso-saml-card', label: 'Enterprise SAML SSO Card', category: 'Auth & Security', icon: 'shield', archetype: 'auth-chip', detail: 'Authenticate via configured SAML 2.0 or OIDC identity provider.' },
  { id: 'ent-sec-mfa-enroll', label: 'TOTP Authenticator Enroll Box', category: 'Auth & Security', icon: 'lock', archetype: 'panel', detail: 'Scan QR secret and enter 6-digit verification code.' },
  { id: 'ent-sec-recovery-codes', label: 'Backup Recovery Codes Box', category: 'Auth & Security', icon: 'key', archetype: 'code-box', detail: 'K9P2-881A  |  M4T7-319C\nX2W9-504D  |  Q7L1-662F' },
  { id: 'ent-sec-api-key-row', label: 'Scoped API Key Display Row', category: 'Auth & Security', icon: 'key', archetype: 'grid2', detail: 'kl_live_****8f2a (Read-only)' },
  { id: 'ent-sec-session-row', label: 'Active Device Session Card', category: 'Auth & Security', icon: 'desktop', archetype: 'panel', detail: 'Windows Desktop Chrome — Current Session' },
  { id: 'ent-sec-cookie-matrix', label: 'Granular Privacy Matrix', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Essential (Locked On) | Analytics (Optional)' },
  { id: 'ent-sec-gdpr-box', label: 'GDPR Self-Export Card', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Download a portable copy of local workspace preferences.' },
  { id: 'ent-sec-rbac-role-chip', label: 'RBAC Role Assignment Pill', category: 'Auth & Security', icon: 'lock', archetype: 'badge-pill', detail: 'Role: Workspace Owner' },
  { id: 'ent-sec-audit-badge', label: 'Audit Trail Active Pill', category: 'Auth & Security', icon: 'shield', archetype: 'badge-pill', detail: 'Audit Logging Enabled' },
  { id: 'ent-sec-csp-report-card', label: 'Strict CSP Policy Card', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Blocks inline scripts and restricts frame ancestors.' },
  { id: 'ent-sec-turnstile-box', label: 'Turnstile Bot Check Slot', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Renders Cloudflare Turnstile challenge cleanly before submit.' },
  { id: 'ent-sec-passkey-list', label: 'Registered Passkeys List', category: 'Auth & Security', icon: 'key', archetype: 'panel', detail: 'Hardware Security Key — Added Nov 2026' },
  { id: 'ent-sec-ip-policy-box', label: 'IP Allowlist Guard Notice', category: 'Auth & Security', icon: 'lock', archetype: 'panel', detail: 'Admin endpoints restricted to configured office CIDR ranges.' },
  { id: 'ent-sec-rate-limit-pill', label: 'API Rate-Limit Status Pill', category: 'Auth & Security', icon: 'metric', archetype: 'badge-pill', detail: '60 req/min allowance' },
  { id: 'ent-sec-revoke-all-btn', label: 'Revoke All Sessions Button', category: 'Auth & Security', icon: 'unlock', archetype: 'action-btn', detail: 'Sign Out All Devices' },
  { id: 'ent-sec-incident-box', label: 'Security Advisory Notice', category: 'Auth & Security', icon: 'alert', archetype: 'panel', detail: 'All TLS certificates verified across edge endpoints.' },

  // Social & Content (14)
  { id: 'ent-soc-case-study', label: 'Customer Case Study Card', category: 'Social & Content', icon: 'card', archetype: 'feed-card', detail: 'Migrated 40 marketing sites into static edge archives.' },
  { id: 'ent-soc-toc-widget', label: 'Article Table of Contents', category: 'Social & Content', icon: 'list', archetype: 'panel', detail: 'Overview / Architecture / Benchmarks / Deployment' },
  { id: 'ent-soc-reading-pill', label: 'Estimated Reading Time Chip', category: 'Social & Content', icon: 'badge', archetype: 'badge-pill', detail: '6 min read' },
  { id: 'ent-soc-cms-article', label: 'Headless CMS Entry Card', category: 'Social & Content', icon: 'paragraph', archetype: 'feed-card', detail: 'Dynamic title, excerpt, author, and publish date.' },
  { id: 'ent-soc-release-entry', label: 'Changelog Release Entry', category: 'Social & Content', icon: 'changelog', archetype: 'feed-card', detail: 'v2.2.0 — Added Design Tokens, CMS JSON export, and Audit checks.' },
  { id: 'ent-soc-speaker-tile', label: 'Conference Speaker Tile', category: 'Social & Content', icon: 'avatar', archetype: 'feed-card', detail: 'Principal Systems Architect — Static Infrastructure' },
  { id: 'ent-soc-webinar-card', label: 'Live Workshop Card', category: 'Social & Content', icon: 'video', archetype: 'feed-card', detail: 'Designing Reusable Tokens & Components — Thu 15:00 UTC' },
  { id: 'ent-soc-press-quote', label: 'Editorial Review Excerpt', category: 'Social & Content', icon: 'quote', archetype: 'panel', detail: 'Deterministic builds with clean static HTML and CSS tokens.' },
  { id: 'ent-soc-doc-feedback', label: 'Was This Helpful Prompt', category: 'Social & Content', icon: 'help', archetype: 'grid2', detail: 'Helpful / Needs clarification' },
  { id: 'ent-soc-thread-reply', label: 'Nested Comment Reply Row', category: 'Social & Content', icon: 'message', archetype: 'feed-card', detail: 'Confirmed working in Firefox 132 and Chromium 130.' },
  { id: 'ent-soc-tag-filter', label: 'Editorial Tag Filter Row', category: 'Social & Content', icon: 'blocks', archetype: 'grid3', detail: 'Engineering / Security / Guides' },
  { id: 'ent-soc-author-strip', label: 'Byline & Verified Date Row', category: 'Social & Content', icon: 'avatar', archetype: 'grid2', detail: 'Technical Docs Team | Updated Dec 2026' },
  { id: 'ent-soc-archive-month', label: 'Monthly Archive Link Tile', category: 'Social & Content', icon: 'book', archetype: 'panel', detail: 'December 2026 (8 entries)' },
  { id: 'ent-soc-cta-digest', label: 'Quarterly Engineering Digest', category: 'Social & Content', icon: 'mail', archetype: 'form-row', detail: 'Subscribe with work email' },

  // Platforms & Apps (16)
  { id: 'ent-plt-cal-day-slot', label: 'Bookable 30-Min Time Slot', category: 'Platforms & Apps', icon: 'button', archetype: 'action-btn', detail: '10:30 AM (UTC)' },
  { id: 'ent-plt-cal-summary', label: 'Booking Confirmation Card', category: 'Platforms & Apps', icon: 'card', archetype: 'panel', detail: 'Ref: BK-8421 — Calendar invite ready for download.' },
  { id: 'ent-plt-crm-deal-card', label: 'Kanban Deal Stage Card', category: 'Platforms & Apps', icon: 'card', archetype: 'feed-card', detail: 'Northstar Renewal — $24,000 (Proposal)' },
  { id: 'ent-plt-sla-ticket-card', label: 'Priority Ticket Card', category: 'Platforms & Apps', icon: 'alert', archetype: 'feed-card', detail: 'P1 Critical — SSL Renewal Failure (42m SLA)' },
  { id: 'ent-plt-status-region', label: 'Edge Region Uptime Row', category: 'Platforms & Apps', icon: 'server', archetype: 'grid3', detail: 'North America / Europe / Asia-Pacific' },
  { id: 'ent-plt-pwa-offline', label: 'Offline Mode Status Pill', category: 'Platforms & Apps', icon: 'badge', archetype: 'badge-pill', detail: 'Network: Online' },
  { id: 'ent-plt-collab-pill', label: 'Live Tab Sync Status Pill', category: 'Platforms & Apps', icon: 'team', archetype: 'badge-pill', detail: '2 active editors in workspace' },
  { id: 'ent-plt-wf-node-card', label: 'Workflow Step Status Tile', category: 'Platforms & Apps', icon: 'flash', archetype: 'panel', detail: 'Step 2: Schema Verified -> Ready for Dispatch' },
  { id: 'ent-plt-dlq-counter', label: 'Offline Retry Queue Pill', category: 'Platforms & Apps', icon: 'cloud-upload', archetype: 'badge-pill', detail: '0 pending queued jobs' },
  { id: 'ent-plt-dns-txt-row', label: 'DNS TXT Verification Card', category: 'Platforms & Apps', icon: 'globe', archetype: 'code-box', detail: '_kaalon-verify.example.com  TXT  kv=verified-2026' },
  { id: 'ent-plt-mail-dkim', label: 'Email SPF / DKIM Check Row', category: 'Platforms & Apps', icon: 'mail', archetype: 'panel', detail: 'SPF Pass | DKIM Signed | DMARC Quarantine' },
  { id: 'ent-plt-store-pickup', label: 'Pickup Window Selector', category: 'Platforms & Apps', icon: 'select', archetype: 'select-field', detail: 'Today 14:00 - 16:00 | Tomorrow 10:00 - 12:00' },
  { id: 'ent-plt-reader-chapter', label: 'Book Chapter Nav Footer', category: 'Platforms & Apps', icon: 'book', archetype: 'grid2', detail: 'Previous Chapter | Next Chapter' },
  { id: 'ent-plt-search-facet', label: 'Search Filter Sidebar Card', category: 'Platforms & Apps', icon: 'search', archetype: 'panel', detail: 'Filter by Type, Updated Window, and Region' },
  { id: 'ent-plt-inbox-thread', label: 'Support Thread Preview Row', category: 'Platforms & Apps', icon: 'message', archetype: 'feed-card', detail: 'Re: Domain Transfer — Answered 12m ago' },
  { id: 'ent-plt-incident-row', label: 'Status Incident Timeline Row', category: 'Platforms & Apps', icon: 'changelog', archetype: 'feed-card', detail: 'Resolved: Edge cache purge delay (08:14 UTC)' },

  // AI & LLM (12)
  { id: 'ent-ai-guardrail-pill', label: 'PII Redaction Active Pill', category: 'AI & LLM', icon: 'shield', archetype: 'badge-pill', detail: 'Redacts tokens/emails before BYOK calls' },
  { id: 'ent-ai-eval-score', label: 'Prompt Eval Accuracy Card', category: 'AI & LLM', icon: 'metric', archetype: 'kpi-tile', detail: '94% JSON Schema Match' },
  { id: 'ent-ai-model-picker', label: 'BYOK Model Endpoint Select', category: 'AI & LLM', icon: 'select', archetype: 'select-field', detail: 'OpenAI-Compatible | Anthropic-Proxy | Local Ollama' },
  { id: 'ent-ai-citation-card', label: 'Grounded Source Citation Box', category: 'AI & LLM', icon: 'book', archetype: 'panel', detail: 'Source: docs/architecture.md (Lines 14-42)' },
  { id: 'ent-ai-stream-holder', label: 'Streaming Output Stage', category: 'AI & LLM', icon: 'flash', archetype: 'panel', detail: 'Model reply streams cleanly into plain text nodes.' },
  { id: 'ent-ai-cost-budget', label: 'Daily Session Token Budget', category: 'AI & LLM', icon: 'metric', archetype: 'kpi-tile', detail: '0 / 50,000 session tokens' },
  { id: 'ent-ai-system-preset', label: 'System Prompt Preset Box', category: 'AI & LLM', icon: 'code', archetype: 'code-box', detail: 'Return concise plain-text answers without speculation.' },
  { id: 'ent-ai-rag-chunk', label: 'Indexed Document Snippet', category: 'AI & LLM', icon: 'files', archetype: 'feed-card', detail: 'Chunk #4 — Relevance Score 0.91' },
  { id: 'ent-ai-feedback-row', label: 'Model Output Rating Strip', category: 'AI & LLM', icon: 'grid-2', archetype: 'grid2', detail: 'Accurate | Inaccurate' },
  { id: 'ent-ai-retry-banner', label: 'Rate Limit Cooldown Notice', category: 'AI & LLM', icon: 'alert', archetype: 'panel', detail: 'Provider rate limit active — fallback FAQ answers ready.' },
  { id: 'ent-ai-export-chat', label: 'Export Transcript Markdown', category: 'AI & LLM', icon: 'export', archetype: 'action-btn', detail: 'Download .md Transcript' },
  { id: 'ent-ai-optout-toggle', label: 'Local-Only No-Send Notice', category: 'AI & LLM', icon: 'lock', archetype: 'panel', detail: 'Visitor must enter a personal API key to query remote models.' },

  // Builder Kit (10)
  { id: 'ent-kit-token-swatch', label: 'Design Token Color Chip', category: 'Builder Kit', icon: 'surface', archetype: 'panel', detail: 'Bound to --site-accent CSS custom property.' },
  { id: 'ent-kit-cmp-slot', label: 'Synced Component Container', category: 'Builder Kit', icon: 'layers', archetype: 'panel', detail: 'Editable master pattern synced across project pages.' },
  { id: 'ent-kit-seo-preview', label: 'Search Snippet Preview Box', category: 'Builder Kit', icon: 'search', archetype: 'panel', detail: 'Shows live title, canonical URL, and meta description.' },
  { id: 'ent-kit-sitemap-list', label: 'Published Routes List Box', category: 'Builder Kit', icon: 'globe', archetype: 'panel', detail: '/index.html, /pricing.html, /docs.html' },
  { id: 'ent-kit-grid-preset', label: '12-Column Architectural Row', category: 'Builder Kit', icon: 'grid-3', archetype: 'grid3', detail: 'Three aligned columns using CSS Grid.' },
  { id: 'ent-kit-snapshot-card', label: 'Version Checkpoint Note', category: 'Builder Kit', icon: 'changelog', archetype: 'panel', detail: 'Restore any saved snapshot cleanly in Enterprise Studio.' },
  { id: 'ent-kit-readiness-tile', label: 'WCAG & SEO Audit Badge', category: 'Builder Kit', icon: 'shield', archetype: 'kpi-tile', detail: 'Audit Score: 100 / 100' },
  { id: 'ent-kit-cms-schema', label: 'CMS Fields Mapping Row', category: 'Builder Kit', icon: 'table', archetype: 'grid3', detail: 'title | summary | slug' },
  { id: 'ent-kit-layer-callout', label: 'Canvas Structure Guide Box', category: 'Builder Kit', icon: 'layers', archetype: 'panel', detail: 'Semantic section > container > content hierarchy.' },
  { id: 'ent-kit-redirect-row', label: 'Static 301 Redirect Summary', category: 'Builder Kit', icon: 'link', archetype: 'code-box', detail: '/old-docs  /docs.html  301' },

  // Media (10)
  { id: 'ent-med-diagram-frame', label: 'Architecture Diagram Card', category: 'Media', icon: 'image', archetype: 'safe-image', detail: 'Fallback-safe SVG architectural schematic.' },
  { id: 'ent-med-showcase-shot', label: 'Product Frame with Fallback', category: 'Media', icon: 'image', archetype: 'safe-image', detail: 'High-contrast workspace capture with SVG fallback.' },
  { id: 'ent-med-aspect-16x9', label: '16:9 Responsive Media Box', category: 'Media', icon: 'video', archetype: 'safe-image', detail: 'Maintains 16:9 frame without cumulative layout shift.' },
  { id: 'ent-med-avatar-row', label: 'Team Member Portrait Card', category: 'Media', icon: 'avatar', archetype: 'safe-image', detail: 'Verified team contributor profile card.' },
  { id: 'ent-med-gallery-duo', label: 'Side-by-Side Visual Pair', category: 'Media', icon: 'grid-2', archetype: 'grid2', detail: 'Before and after comparison layout.' },
  { id: 'ent-med-video-poster', label: 'Deferred Video Poster Tile', category: 'Media', icon: 'play', archetype: 'safe-image', detail: 'Loads player cleanly only on visitor interaction.' },
  { id: 'ent-med-audio-brief', label: 'Audio Briefing Note Card', category: 'Media', icon: 'audio', archetype: 'panel', detail: 'Quarterly Engineering Briefing (12:40)' },
  { id: 'ent-med-brand-mark', label: 'Borderless SVG Brand Tile', category: 'Media', icon: 'svg-box', archetype: 'safe-image', detail: 'Vector logotype preview tile.' },
  { id: 'ent-med-press-kit-row', label: 'Press Asset Download Row', category: 'Media', icon: 'export', archetype: 'panel', detail: 'SVG Marks & Logos (.zip archive ready).' },
  { id: 'ent-med-dimension-tag', label: 'Image Resolution Meta Pill', category: 'Media', icon: 'badge', archetype: 'badge-pill', detail: '1280 x 720 px | SVG Fallback' },

  // Navigation (12)
  { id: 'ent-nav-mega-col', label: 'Multi-Link Nav Column', category: 'Navigation', icon: 'list', archetype: 'panel', detail: 'Platform / Connectors / Security / Docs' },
  { id: 'ent-nav-crumb-schema', label: 'Breadcrumb Schema Row', category: 'Navigation', icon: 'breadcrumbs', archetype: 'grid3', detail: 'Home / Enterprise / Settings' },
  { id: 'ent-nav-pager-bar', label: 'Numbered Table Pagination', category: 'Navigation', icon: 'pagination', archetype: 'grid3', detail: 'Previous | Page 1 of 5 | Next' },
  { id: 'ent-nav-env-switcher', label: 'Environment Route Switch', category: 'Navigation', icon: 'globe', archetype: 'grid2', detail: 'Production | Staging' },
  { id: 'ent-nav-sticky-toc', label: 'Right-Rail Docs TOC Box', category: 'Navigation', icon: 'list', archetype: 'panel', detail: 'Introduction / Tokens / CMS / Audits' },
  { id: 'ent-nav-back-top', label: 'Back to Top Anchor Link', category: 'Navigation', icon: 'up', archetype: 'nav-item', detail: 'Back to top' },
  { id: 'ent-nav-skip-main', label: 'WCAG Skip Navigation Link', category: 'Navigation', icon: 'link', archetype: 'nav-item', detail: 'Skip to main content' },
  { id: 'ent-nav-status-page', label: 'External System Status Link', category: 'Navigation', icon: 'server', archetype: 'nav-item', detail: 'System Status' },
  { id: 'ent-nav-quick-links', label: 'Footer Utility Link Strip', category: 'Navigation', icon: 'grid-3', archetype: 'grid3', detail: 'Security / Privacy / Terms' },
  { id: 'ent-nav-locale-bar', label: 'Language Selector Strip', category: 'Navigation', icon: 'globe', archetype: 'grid3', detail: 'English / Espanol / Deutsch' },
  { id: 'ent-nav-version-link', label: 'Versioned Docs Link Pill', category: 'Navigation', icon: 'changelog', archetype: 'nav-item', detail: 'Docs v2.2' },
  { id: 'ent-nav-anchor-index', label: 'Section Index Pill Row', category: 'Navigation', icon: 'grid-3', archetype: 'grid3', detail: 'Overview / Pricing / FAQ' },

  // Code (10)
  { id: 'ent-cod-robots-txt', label: 'robots.txt Policy Snippet', category: 'Code', icon: 'code', archetype: 'code-box', detail: 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml' },
  { id: 'ent-cod-redirects', label: 'Cloudflare _redirects Block', category: 'Code', icon: 'code-snippet', archetype: 'code-box', detail: '/legacy  /docs.html  301\n/home    /index.html 301' },
  { id: 'ent-cod-json-ld', label: 'Schema.org JSON-LD Sample', category: 'Code', icon: 'code', archetype: 'code-box', detail: '{\n  "@context": "https://schema.org",\n  "@type": "WebPage"\n}' },
  { id: 'ent-cod-tokens-css', label: 'Design Tokens CSS Block', category: 'Code', icon: 'code-snippet', archetype: 'code-box', detail: ':root {\n  --site-bg: #0b0c10;\n  --site-accent: #3b82f6;\n}' },
  { id: 'ent-cod-cms-json', label: 'Static CMS JSON Payload', category: 'Code', icon: 'code', archetype: 'code-box', detail: '{\n  "slug": "posts",\n  "items": [{ "title": "Release 2.2.0" }]\n}' },
  { id: 'ent-cod-wrangler-d1', label: 'Wrangler D1 & R2 Config', category: 'Code', icon: 'server', archetype: 'code-box', detail: '"d1_databases": [{ "binding": "DB", "database_name": "app_db" }]' },
  { id: 'ent-cod-csp-strict', label: 'Strict CSP _headers Block', category: 'Code', icon: 'shield', archetype: 'code-box', detail: "/*\n  Content-Security-Policy: default-src 'self' https:;" },
  { id: 'ent-cod-webhook-hmac', label: 'Webhook Signature Header', category: 'Code', icon: 'key', archetype: 'code-box', detail: 'X-Idempotency-Key: 6f9b2c1a-4d30-4e92' },
  { id: 'ent-cod-postgres-idx', label: 'Postgres Composite Index SQL', category: 'Code', icon: 'code-snippet', archetype: 'code-box', detail: 'CREATE INDEX idx_deals_stage ON deals(tenant_id, stage);' },
  { id: 'ent-cod-docker-multi', label: 'Minimal Nginx Dockerfile', category: 'Code', icon: 'terminal', archetype: 'code-box', detail: 'FROM nginx:1.27-alpine\nCOPY dist /usr/share/nginx/html' },
];

function buildEntElementNode(bp: EntElementBp): CanvasNode {
  const txt = bp.detail || bp.label;
  switch (bp.archetype) {
    case 'headline':
      return elNode(bp.id === 'ent-typ-page-title' ? 'h1' : 'h2', bp.label, {
        text: txt,
        styles: { margin: '0', 'font-size': bp.id === 'ent-typ-page-title' ? '34px' : '24px', 'letter-spacing': '-0.02em', color: '#f3f4f6' },
      });
    case 'badge-pill':
      return elNode('span', bp.label, {
        text: txt,
        styles: { display: 'inline-block', padding: '5px 11px', 'border-radius': '999px', background: '#14161d', border: '1px solid #252834', 'font-size': '12px', color: '#93c5fd', 'font-family': 'ui-monospace, monospace' },
      });
    case 'input-field':
      return elNode('input', bp.label, {
        attrs: { type: 'text', placeholder: txt, 'aria-label': bp.label },
        styles: { width: '100%', padding: '10px 12px', background: '#0d0e12', border: '1px solid #252834', 'border-radius': '6px', color: '#f3f4f6', 'font-size': '14px' },
      });
    case 'select-field': {
      const opts = txt.split('|').map((s) => s.trim()).filter(Boolean);
      return elNode('select', bp.label, {
        attrs: { 'aria-label': bp.label },
        styles: { padding: '10px 12px', background: '#0d0e12', border: '1px solid #252834', 'border-radius': '6px', color: '#f3f4f6', 'font-size': '14px' },
        children: (opts.length ? opts : ['Default']).map((o) => elNode('option', o, { text: o, attrs: { value: o } })),
      });
    }
    case 'form-row':
      return elNode('form', bp.label, {
        styles: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap', width: '100%' },
        children: [
          elNode('input', 'Input', {
            attrs: { type: 'text', placeholder: txt, 'aria-label': bp.label },
            styles: { flex: '1', 'min-width': '180px', padding: '10px 12px', background: '#0d0e12', border: '1px solid #252834', 'border-radius': '6px', color: '#f3f4f6' },
          }),
          elNode('button', 'Submit', {
            text: 'Submit',
            attrs: { type: 'submit' },
            styles: { padding: '10px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', cursor: 'pointer', 'font-weight': '600' },
          }),
        ],
      });
    case 'action-btn':
      return elNode('button', bp.label, {
        text: txt,
        attrs: { type: 'button' },
        styles: { padding: '10px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', cursor: 'pointer', 'font-size': '14px', 'font-weight': '600' },
      });
    case 'kpi-tile':
      return elNode('div', bp.label, {
        styles: { padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '4px' },
        children: [
          elNode('span', 'Metric Label', { text: bp.label, styles: { 'font-size': '12px', color: '#9ca3af' } }),
          elNode('strong', 'Metric Value', { text: txt, styles: { 'font-size': '22px', color: '#f3f4f6', 'font-variant-numeric': 'tabular-nums' } }),
        ],
      });
    case 'data-table': {
      const cols = txt.split('|').map((s) => s.trim()).filter(Boolean);
      return elNode('table', bp.label, {
        styles: { width: '100%', 'border-collapse': 'collapse', background: '#0d0e12', border: '1px solid #21232b', 'font-size': '13px', color: '#e5e7eb' },
        children: [
          elNode('thead', 'Header', {
            children: [
              elNode('tr', 'Columns', {
                children: cols.map((c) =>
                  elNode('th', c, {
                    text: c,
                    styles: { padding: '10px 12px', 'text-align': 'left', 'border-bottom': '1px solid #21232b', color: '#9ca3af' },
                  })
                ),
              }),
            ],
          }),
          elNode('tbody', 'Rows', {
            children: [
              elNode('tr', 'Sample Row', {
                children: cols.map((c, i) =>
                  elNode('td', c, {
                    text: i === 0 ? 'Sample Record' : 'Active',
                    styles: { padding: '10px 12px', 'border-bottom': '1px solid #181a22' },
                  })
                ),
              }),
            ],
          }),
        ],
      });
    }
    case 'api-widget':
      return elNode('div', bp.label, {
        styles: { padding: '16px', background: '#0d0e12', border: '1px solid #252834', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '6px' },
        binding: {
          source: 'rest',
          method: 'GET',
          endpoint: bp.endpoint || '/api/status',
          bindTarget: 'text',
          trigger: 'load',
          fallbackText: txt,
          loadingText: 'Loading endpoint...',
        },
        children: [
          elNode('strong', 'Endpoint Label', { text: bp.label, styles: { 'font-size': '13.5px', color: '#f3f4f6' } }),
          elNode('span', 'Response Body', { text: txt, styles: { 'font-size': '13px', color: '#9ca3af' } }),
        ],
      });
    case 'price-tag':
      return elNode('div', bp.label, {
        styles: { padding: '18px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '8px' },
        children: [
          elNode('span', 'Plan', { text: bp.label, styles: { 'font-size': '14px', 'font-weight': '600', color: '#f3f4f6' } }),
          elNode('strong', 'Rate', { text: txt, styles: { 'font-size': '22px', color: '#60a5fa' } }),
          elNode('button', 'Choose Plan', { text: 'Choose Plan', attrs: { type: 'button' }, styles: { padding: '8px 14px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', cursor: 'pointer' } }),
        ],
      });
    case 'safe-image':
      return elNode('div', bp.label, {
        styles: { display: 'flex', 'flex-direction': 'column', gap: '8px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', padding: '10px' },
        children: [
          elNode('img', `${bp.label} Image`, {
            attrs: { src: SAFE_ENT_SVG, 'data-kaalon-fallback-src': SAFE_ENT_SVG, alt: txt, loading: 'lazy' },
            styles: { width: '100%', height: 'auto', 'border-radius': '6px', display: 'block' },
          }),
          elNode('span', 'Caption', { text: txt, styles: { 'font-size': '12.5px', color: '#9ca3af' } }),
        ],
      });
    case 'nav-item':
      return elNode('a', bp.label, {
        text: txt,
        attrs: { href: 'https://example.com', target: '_blank', rel: 'noopener noreferrer' },
        styles: { display: 'inline-block', color: '#60a5fa', 'text-decoration': 'none', 'font-size': '13.5px', 'font-weight': '500' },
      });
    case 'code-box':
      return elNode('pre', bp.label, {
        text: txt,
        styles: { margin: '0', padding: '14px', background: '#08080a', color: '#e5e7eb', border: '1px solid #21232b', 'border-radius': '8px', 'font-family': 'ui-monospace, monospace', 'font-size': '12px', 'overflow-x': 'auto' },
      });
    case 'grid2':
    case 'grid3': {
      const cols = bp.archetype === 'grid2' ? 2 : 3;
      return elNode('div', bp.label, {
        styles: { display: 'grid', 'grid-template-columns': `repeat(${cols}, minmax(0, 1fr))`, gap: '12px' },
        children: Array.from({ length: cols }, (_, i) =>
          elNode('div', `Slot ${i + 1}`, {
            text: i === 0 ? txt : `Pane ${i + 1}`,
            styles: { padding: '14px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '6px', 'font-size': '13px', color: '#e5e7eb' },
          })
        ),
      });
    }
    default:
      return elNode('div', bp.label, {
        styles: { padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '6px' },
        children: [
          elNode('strong', 'Title', { text: bp.label, styles: { 'font-size': '14px', color: '#f3f4f6' } }),
          elNode('p', 'Detail', { text: txt, styles: { margin: '0', 'font-size': '13px', color: '#9ca3af', 'line-height': '1.5' } }),
        ],
      });
  }
}

export const ENTERPRISE_BLOCK_DEFINITIONS: BlockDefinition[] = ENT_ELEMENT_BLUEPRINTS.map((bp) => ({
  id: bp.id,
  label: bp.label,
  category: bp.category,
  tag:
    bp.archetype === 'headline'
      ? bp.id === 'ent-typ-page-title'
        ? 'h1'
        : 'h2'
      : bp.archetype === 'input-field'
        ? 'input'
        : bp.archetype === 'select-field'
          ? 'select'
          : bp.archetype === 'form-row'
            ? 'form'
            : bp.archetype === 'action-btn'
              ? 'button'
              : bp.archetype === 'data-table'
                ? 'table'
                : bp.archetype === 'nav-item'
                  ? 'a'
                  : bp.archetype === 'code-box'
                    ? 'pre'
                    : 'div',
  icon: bp.icon,
  canHaveChildren: bp.archetype !== 'input-field',
  createNode: () => buildEntElementNode(bp),
}));
