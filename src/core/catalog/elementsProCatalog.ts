import { createNodeId } from '../id';
import type { IconName } from '../../ui/icons';
import type { BlockCategory, BlockDefinition, CanvasNode, NodeBinding } from '../types';

const SAFE_SVG_PLACEHOLDER =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%230d0e12'/%3E%3Crect x='24' y='24' width='592' height='312' rx='12' fill='%2314161d' stroke='%23252834'/%3E%3Ccircle cx='240' cy='150' r='24' fill='%232563eb'/%3E%3Cpath d='M160 268L250 182L315 240L392 162L480 268Z' fill='%23323642'/%3E%3C/svg%3E";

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

interface ProElementBlueprint {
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
    | 'input-validated'
    | 'select-field'
    | 'form-row'
    | 'action-btn'
    | 'kpi-tile'
    | 'data-table'
    | 'api-widget'
    | 'price-tag'
    | 'auth-chip'
    | 'feed-card'
    | 'platform-tile'
    | 'ai-prompt'
    | 'builder-slot'
    | 'safe-image'
    | 'nav-item'
    | 'code-box';
  detail?: string;
  endpoint?: string;
}

const PRO_ELEMENT_BLUEPRINTS: ProElementBlueprint[] = [
  // Layout (14)
  { id: 'pro-split-shell', label: 'Two-Pane App Shell', category: 'Layout', icon: 'grid-2', archetype: 'grid2', detail: 'Adaptive sidebar and workspace pane.' },
  { id: 'pro-three-col-rack', label: 'Three-Column Feature Rack', category: 'Layout', icon: 'grid-3', archetype: 'grid3', detail: 'Balanced three-card responsive row.' },
  { id: 'pro-bento-tile', label: 'Bordered Surface Panel', category: 'Layout', icon: 'container', archetype: 'panel', detail: 'Clean bordered dark panel with inner spacing.' },
  { id: 'pro-sticky-aside', label: 'Sticky Side Column', category: 'Layout', icon: 'layout', archetype: 'panel', detail: 'Fixed top offset sidebar card for docs and TOCs.' },
  { id: 'pro-masonry-card', label: 'Compact Mosaic Tile', category: 'Layout', icon: 'grid-4', archetype: 'panel', detail: 'Equal-padding tile for multi-card grids.' },
  { id: 'pro-empty-fallback-box', label: 'Empty State Fallback Box', category: 'Layout', icon: 'container', archetype: 'panel', detail: 'No data matches your current filter.' },
  { id: 'pro-skeleton-card', label: 'Loading Placeholder Block', category: 'Layout', icon: 'layout', archetype: 'panel', detail: 'Placeholder layout while content loads cleanly.' },
  { id: 'pro-callout-notice', label: 'Inline Notice Frame', category: 'Layout', icon: 'alert', archetype: 'panel', detail: 'Important operational note for page visitors.' },
  { id: 'pro-keyvalue-row', label: 'Key-Value Summary Row', category: 'Layout', icon: 'flex-row', archetype: 'grid2', detail: 'Two-column specification item and value.' },
  { id: 'pro-step-container', label: 'Sequential Step Box', category: 'Layout', icon: 'list', archetype: 'panel', detail: 'Numbered workflow stage container.' },
  { id: 'pro-header-cluster', label: 'Toolbar Action Cluster', category: 'Layout', icon: 'flex-row', archetype: 'grid2', detail: 'Horizontal action bar for page controls.' },
  { id: 'pro-inset-frame', label: 'Nested Sub-Panel', category: 'Layout', icon: 'container', archetype: 'panel', detail: 'Inner padded sub-region with hairline border.' },
  { id: 'pro-card-stack', label: 'Stacked List Container', category: 'Layout', icon: 'flex-col', archetype: 'panel', detail: 'Vertical stack container with 12px row spacing.' },
  { id: 'pro-footer-mini-box', label: 'Compact Footer Strip', category: 'Layout', icon: 'footer', archetype: 'grid2', detail: 'Simple copyright and legal links pair.' },

  // Typography (12)
  { id: 'pro-display-h1', label: 'Display Title H1', category: 'Typography', icon: 'heading', archetype: 'headline', detail: 'Focused primary page headline' },
  { id: 'pro-section-h2', label: 'Section Heading H2', category: 'Typography', icon: 'subheading', archetype: 'headline', detail: 'Structured section heading' },
  { id: 'pro-lead-copy', label: 'Lead Summary Paragraph', category: 'Typography', icon: 'paragraph', archetype: 'panel', detail: 'Clear factual opening copy kept to a readable measure.' },
  { id: 'pro-kbd-combo', label: 'Shortcut Hint Pill', category: 'Typography', icon: 'kbd', archetype: 'badge-pill', detail: 'Ctrl + K' },
  { id: 'pro-version-tag', label: 'Release Version Pill', category: 'Typography', icon: 'badge', archetype: 'badge-pill', detail: 'v2.1.0 LTS' },
  { id: 'pro-status-pill', label: 'System Status Pill', category: 'Typography', icon: 'badge', archetype: 'badge-pill', detail: 'Operational' },
  { id: 'pro-legal-caption', label: 'Fine Print Caption', category: 'Typography', icon: 'paragraph', archetype: 'panel', detail: 'All billing amounts exclude regional VAT where applicable.' },
  { id: 'pro-quote-attribution', label: 'Customer Quote Block', category: 'Typography', icon: 'quote', archetype: 'panel', detail: '"Cut deploy setup time in half across six regional services." — Engineering Lead' },
  { id: 'pro-stat-highlight', label: 'Inline Stat Pair', category: 'Typography', icon: 'metric', archetype: 'kpi-tile', detail: '99.98% Uptime' },
  { id: 'pro-changelog-entry', label: 'Release Note Entry', category: 'Typography', icon: 'changelog', archetype: 'panel', detail: 'Added per-country visibility gates and D1 pagination support.' },
  { id: 'pro-code-inline-label', label: 'Monospace Endpoint Tag', category: 'Typography', icon: 'code', archetype: 'badge-pill', detail: 'POST /api/v1/events' },
  { id: 'pro-faq-answer-text', label: 'FAQ Question & Answer Item', category: 'Typography', icon: 'help', archetype: 'panel', detail: 'Projects export to clean static HTML, CSS, and JS or multi-file .zip archives.' },

  // Forms & Input (20)
  { id: 'pro-input-email-req', label: 'Validated Email Input', category: 'Forms & Input', icon: 'input', archetype: 'input-validated', detail: 'you@example.com' },
  { id: 'pro-input-phone-intl', label: 'Phone Number Input', category: 'Forms & Input', icon: 'input', archetype: 'input-validated', detail: '+1 (555) 234-5678' },
  { id: 'pro-input-url-https', label: 'HTTPS Website URL Input', category: 'Forms & Input', icon: 'input', archetype: 'input-validated', detail: 'https://example.com' },
  { id: 'pro-input-password-new', label: 'Password Input (New)', category: 'Forms & Input', icon: 'lock', archetype: 'input-validated', detail: 'Minimum 12 characters' },
  { id: 'pro-input-otp-six', label: '6-Digit Verification Input', category: 'Forms & Input', icon: 'shield', archetype: 'input-validated', detail: '000000' },
  { id: 'pro-input-search-filter', label: 'Live Filter Search Box', category: 'Forms & Input', icon: 'search', archetype: 'input-validated', detail: 'Filter records...' },
  { id: 'pro-input-date-picker', label: 'Calendar Date Picker', category: 'Forms & Input', icon: 'input', archetype: 'input-validated', detail: 'YYYY-MM-DD' },
  { id: 'pro-input-number-qty', label: 'Numeric Quantity Box', category: 'Forms & Input', icon: 'input', archetype: 'input-validated', detail: '1' },
  { id: 'pro-input-slug-field', label: 'URL Slug Input', category: 'Forms & Input', icon: 'link', archetype: 'input-validated', detail: 'my-page-slug' },
  { id: 'pro-input-promo-code', label: 'Discount Promo Input', category: 'Forms & Input', icon: 'badge', archetype: 'input-validated', detail: 'SAVE20' },
  { id: 'pro-select-country', label: 'Country Selector', category: 'Forms & Input', icon: 'globe', archetype: 'select-field', detail: 'United States' },
  { id: 'pro-select-language', label: 'Language Selector', category: 'Forms & Input', icon: 'globe', archetype: 'select-field', detail: 'English (en)' },
  { id: 'pro-select-timezone', label: 'Timezone Selector', category: 'Forms & Input', icon: 'globe', archetype: 'select-field', detail: 'UTC+00:00' },
  { id: 'pro-select-role', label: 'Member Role Selector', category: 'Forms & Input', icon: 'shield', archetype: 'select-field', detail: 'Viewer' },
  { id: 'pro-form-newsletter-safe', label: 'Newsletter Subscribe Form', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'Subscribe to release changelog emails' },
  { id: 'pro-form-waitlist-safe', label: 'Early Access Waitlist Form', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'Request onboarding invite' },
  { id: 'pro-form-support-ticket', label: 'Support Request Row', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'Describe issue or account ID' },
  { id: 'pro-form-feedback-inline', label: 'Page Feedback Bar', category: 'Forms & Input', icon: 'form', archetype: 'form-row', detail: 'Share concise feedback' },
  { id: 'pro-form-domain-lookup', label: 'Domain Lookup Bar', category: 'Forms & Input', icon: 'globe', archetype: 'form-row', detail: 'yourdomain.com' },
  { id: 'pro-form-honeypot-hidden', label: 'Anti-Spam Honeypot Field', category: 'Forms & Input', icon: 'shield', archetype: 'input-validated', detail: 'Leave empty' },

  // Interactive (14)
  { id: 'pro-btn-primary-cta', label: 'Primary Action Button', category: 'Interactive', icon: 'button', archetype: 'action-btn', detail: 'Continue' },
  { id: 'pro-btn-secondary-ghost', label: 'Secondary Ghost Button', category: 'Interactive', icon: 'secondary-button', archetype: 'action-btn', detail: 'Cancel' },
  { id: 'pro-btn-load-more', label: 'Load More Pagination Btn', category: 'Interactive', icon: 'pagination', archetype: 'action-btn', detail: 'Load More Results' },
  { id: 'pro-btn-copy-snippet', label: 'Copy to Clipboard Button', category: 'Interactive', icon: 'copy', archetype: 'action-btn', detail: 'Copy Link' },
  { id: 'pro-btn-scroll-top', label: 'Scroll Top Floating Pill', category: 'Interactive', icon: 'button', archetype: 'action-btn', detail: 'Top' },
  { id: 'pro-btn-drawer-toggle', label: 'Drawer Trigger Button', category: 'Interactive', icon: 'panel-left', archetype: 'action-btn', detail: 'Open Panel' },
  { id: 'pro-tabs-header-strip', label: 'Accessible Tab Strip', category: 'Interactive', icon: 'tabs', archetype: 'grid3', detail: 'Overview / Settings / Logs' },
  { id: 'pro-accordion-item', label: 'Collapsible FAQ Disclosure', category: 'Interactive', icon: 'accordion', archetype: 'panel', detail: 'Expandable answer box using native <details>.' },
  { id: 'pro-stepper-header', label: 'Multi-Step Indicator', category: 'Interactive', icon: 'list', archetype: 'grid3', detail: 'Step 1 / Step 2 / Step 3' },
  { id: 'pro-filter-chip-group', label: 'Category Filter Chips', category: 'Interactive', icon: 'blocks', archetype: 'grid3', detail: 'All / Active / Archived' },
  { id: 'pro-toast-mount', label: 'Live Status Notice Mount', category: 'Interactive', icon: 'bell', archetype: 'panel', detail: 'Status updates appear here cleanly.' },
  { id: 'pro-modal-backdrop-box', label: 'Dialog Overlay Container', category: 'Interactive', icon: 'container', archetype: 'panel', detail: 'Wire open/close dialog blocks to control visibility.' },
  { id: 'pro-confirm-action-bar', label: 'Confirm / Cancel Strip', category: 'Interactive', icon: 'grid-2', archetype: 'grid2', detail: 'Confirm action safely.' },
  { id: 'pro-theme-mode-btn', label: 'Light / Dark Toggle Button', category: 'Interactive', icon: 'toggle-switch', archetype: 'action-btn', detail: 'Switch Theme' },

  // Data & Charts (14)
  { id: 'pro-kpi-mrr', label: 'KPI Monthly Revenue Card', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '$48,200' },
  { id: 'pro-kpi-users', label: 'KPI Active Accounts Card', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '3,412' },
  { id: 'pro-kpi-latency', label: 'KPI Edge Latency Card', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '24 ms' },
  { id: 'pro-kpi-conversion', label: 'KPI Conversion Rate Card', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '4.6%' },
  { id: 'pro-table-audit-log', label: 'Security Audit Log Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Timestamp, Actor, Event, Status' },
  { id: 'pro-table-invoices', label: 'Billing Invoices Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Invoice #, Date, Amount, Receipt' },
  { id: 'pro-table-endpoints', label: 'API Routes Status Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Route, Method, Region, State' },
  { id: 'pro-table-members', label: 'Workspace Members Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Member, Role, Last Active, Action' },
  { id: 'pro-table-inventory', label: 'Product Stock Table', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'SKU, Item, Available, Warehouse' },
  { id: 'pro-chart-bar-summary', label: 'Bar Chart Summary Card', category: 'Data & Charts', icon: 'chart', archetype: 'panel', detail: 'Weekly request volume across edge regions.' },
  { id: 'pro-chart-quota-meter', label: 'Storage Quota Progress', category: 'Data & Charts', icon: 'progress-bar', archetype: 'kpi-tile', detail: '62% Used' },
  { id: 'pro-matrix-sla-uptime', label: 'Regional SLA Matrix Row', category: 'Data & Charts', icon: 'grid-3', archetype: 'grid3', detail: 'US-East / EU-Central / AP-South' },
  { id: 'pro-calc-result-readout', label: 'Estimator Output Display', category: 'Data & Charts', icon: 'metric', archetype: 'kpi-tile', detail: '$0.00' },
  { id: 'pro-csv-preview-box', label: 'Parsed CSV Rows Container', category: 'Data & Charts', icon: 'table', archetype: 'data-table', detail: 'Column A, Column B, Column C' },

  // API & Database (16)
  { id: 'pro-api-health-badge', label: 'Live API Health Indicator', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Checking /api/health...', endpoint: '/api/health' },
  { id: 'pro-api-json-viewer', label: 'Live JSON Response Box', category: 'API & Database', icon: 'code', archetype: 'api-widget', detail: 'Waiting for endpoint JSON (fallback shown offline).', endpoint: '/api/v1/status' },
  { id: 'pro-api-d1-list', label: 'Cloudflare D1 Rows Feed', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Loading D1 rows (fallback ready)...', endpoint: '/api/d1/list' },
  { id: 'pro-api-kv-banner', label: 'Cloudflare KV Notice Banner', category: 'API & Database', icon: 'cloud-upload', archetype: 'api-widget', detail: 'Loading announcement from KV...', endpoint: '/api/kv/get' },
  { id: 'pro-api-r2-download', label: 'Cloudflare R2 File Link Box', category: 'API & Database', icon: 'cloud-upload', archetype: 'api-widget', detail: 'Signed R2 asset ready on request.', endpoint: '/api/r2/meta' },
  { id: 'pro-api-supa-feed', label: 'Supabase Table Feed Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Connect Supabase REST route with safe fallback.', endpoint: '/api/supabase/rows' },
  { id: 'pro-api-firebase-card', label: 'Firebase Sync Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Connect Firestore REST document cleanly.', endpoint: '/api/firebase/doc' },
  { id: 'pro-api-postgres-card', label: 'PostgreSQL Query Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to PostgreSQL query endpoint.', endpoint: '/api/db/postgres' },
  { id: 'pro-api-mysql-card', label: 'MySQL Query Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to MySQL query endpoint.', endpoint: '/api/db/mysql' },
  { id: 'pro-api-mongo-card', label: 'MongoDB Document Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to MongoDB collection API.', endpoint: '/api/db/mongo' },
  { id: 'pro-api-sqlite-card', label: 'SQLite Local Query Tile', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to local SQLite backend route.', endpoint: '/api/db/sqlite' },
  { id: 'pro-api-php-status', label: 'PHP Endpoint Response Card', category: 'API & Database', icon: 'code', archetype: 'api-widget', detail: 'Reads JSON from api/status.php.', endpoint: 'api/status.php' },
  { id: 'pro-api-laravel-card', label: 'Laravel API Feed Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to Laravel JSON route.', endpoint: '/api/records' },
  { id: 'pro-api-rails-card', label: 'Ruby on Rails Resource Card', category: 'API & Database', icon: 'server', archetype: 'api-widget', detail: 'Bound to Rails controller JSON.', endpoint: '/records.json' },
  { id: 'pro-api-graphql-card', label: 'GraphQL Data Card', category: 'API & Database', icon: 'code', archetype: 'api-widget', detail: 'Bound to /graphql query endpoint.', endpoint: '/graphql' },
  { id: 'pro-api-offline-sync', label: 'Offline Outbox Queue Bar', category: 'API & Database', icon: 'cloud-upload', archetype: 'api-widget', detail: 'Queued submissions sync when back online.', endpoint: '/api/submit' },

  // Commerce (16)
  { id: 'pro-shop-product-mini', label: 'Product Card with Fallback Image', category: 'Commerce', icon: 'cart', archetype: 'safe-image', detail: 'Hardware Starter Kit — $79' },
  { id: 'pro-shop-price-tier-std', label: 'Standard Plan Price Card', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: '$19 / month' },
  { id: 'pro-shop-price-tier-pro', label: 'Team Plan Price Card', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: '$49 / month' },
  { id: 'pro-shop-price-tier-ent', label: 'Enterprise Contract Card', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: 'Custom SLA' },
  { id: 'pro-shop-cart-drawer-row', label: 'Cart Line Item Row', category: 'Commerce', icon: 'cart', archetype: 'grid2', detail: 'Pro License x 1 — $49.00' },
  { id: 'pro-shop-cart-summary', label: 'Subtotal Tax Shipping Card', category: 'Commerce', icon: 'metric', archetype: 'panel', detail: 'Subtotal, tax, shipping, and total breakdown.' },
  { id: 'pro-shop-shipping-meter', label: 'Free Shipping Progress Box', category: 'Commerce', icon: 'progress-bar', archetype: 'panel', detail: 'Add $26.00 more for complimentary shipping.' },
  { id: 'pro-shop-wishlist-btn', label: 'Save to Wishlist Button', category: 'Commerce', icon: 'star', archetype: 'action-btn', detail: 'Save Item' },
  { id: 'pro-shop-stock-status', label: 'Inventory Status Chip', category: 'Commerce', icon: 'badge', archetype: 'badge-pill', detail: 'In Stock — Ships Today' },
  { id: 'pro-shop-loyalty-card', label: 'Loyalty Points Summary', category: 'Commerce', icon: 'star', archetype: 'kpi-tile', detail: '450 Points' },
  { id: 'pro-shop-gift-card-box', label: 'Gift Note Input Box', category: 'Commerce', icon: 'input', archetype: 'input-validated', detail: 'Optional gift note (max 200 chars)' },
  { id: 'pro-shop-donation-tier', label: 'Sponsor Contribution Pill', category: 'Commerce', icon: 'cart', archetype: 'price-tag', detail: '$25 Sponsor' },
  { id: 'pro-shop-invoice-box', label: 'Order Receipt Summary', category: 'Commerce', icon: 'list', archetype: 'panel', detail: 'Receipt #KL-1042 generated after payment confirmation.' },
  { id: 'pro-shop-order-track-form', label: 'Order Tracking Form', category: 'Commerce', icon: 'search', archetype: 'form-row', detail: 'Enter Order ID (e.g. KL-1042)' },
  { id: 'pro-shop-refund-form', label: 'Refund Request Form', category: 'Commerce', icon: 'form', archetype: 'form-row', detail: 'Enter Order ID for refund review' },
  { id: 'pro-shop-tip-selector', label: 'Optional Tip Preset Strip', category: 'Commerce', icon: 'grid-3', archetype: 'grid3', detail: '10% / 15% / 20%' },

  // Auth & Security (16)
  { id: 'pro-sec-signin-card', label: 'Clean Email Sign-In Card', category: 'Auth & Security', icon: 'lock', archetype: 'auth-chip', detail: 'Sign in with email & password' },
  { id: 'pro-sec-signup-card', label: 'Account Registration Card', category: 'Auth & Security', icon: 'lock', archetype: 'auth-chip', detail: 'Create new workspace account' },
  { id: 'pro-sec-reset-pw-card', label: 'Password Recovery Card', category: 'Auth & Security', icon: 'key', archetype: 'auth-chip', detail: 'Send password reset link safely' },
  { id: 'pro-sec-passkey-btn', label: 'Sign in with Passkey Button', category: 'Auth & Security', icon: 'shield', archetype: 'action-btn', detail: 'Use Device Passkey' },
  { id: 'pro-sec-sso-btn', label: 'SSO Provider Button', category: 'Auth & Security', icon: 'shield', archetype: 'action-btn', detail: 'Continue with SAML / OIDC' },
  { id: 'pro-sec-consent-bar', label: 'Privacy Consent Banner', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Essential storage only until visitor opts in to analytics.' },
  { id: 'pro-sec-session-pill', label: 'Session Timeout Notice', category: 'Auth & Security', icon: 'lock', archetype: 'badge-pill', detail: 'Session Auto-Lock: 15m' },
  { id: 'pro-sec-age-gate-card', label: 'Age Verification Box', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Confirm eligibility before accessing restricted content.' },
  { id: 'pro-sec-member-passcode', label: 'Member Passcode Row', category: 'Auth & Security', icon: 'key', archetype: 'form-row', detail: 'Enter access code' },
  { id: 'pro-sec-rbac-admin-bar', label: 'Role-Gated Admin Toolbar', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Visible only when visitor role matches admin.' },
  { id: 'pro-sec-masked-email', label: 'Masked Account Email Row', category: 'Auth & Security', icon: 'lock', archetype: 'badge-pill', detail: 'Signed in as a***@example.com' },
  { id: 'pro-sec-pw-meter-bar', label: 'Password Strength Meter', category: 'Auth & Security', icon: 'progress-bar', archetype: 'kpi-tile', detail: 'Strength: Strong' },
  { id: 'pro-sec-csp-status-tile', label: 'CSP & HTTPS Compliance Tile', category: 'Auth & Security', icon: 'shield', archetype: 'panel', detail: 'Served over TLS 1.3 with Content-Security-Policy enabled.' },
  { id: 'pro-sec-signout-btn', label: 'Sign Out & Clear Session Btn', category: 'Auth & Security', icon: 'unlock', archetype: 'action-btn', detail: 'Sign Out' },
  { id: 'pro-sec-geo-lock-notice', label: 'Regional Access Fallback Box', category: 'Auth & Security', icon: 'globe', archetype: 'panel', detail: 'Content available in supported regions.' },
  { id: 'pro-sec-wallet-gate-notice', label: 'Wallet Required Gate Box', category: 'Auth & Security', icon: 'lock', archetype: 'panel', detail: 'Connect account wallet to open this section.' },

  // Social & Content (12)
  { id: 'pro-soc-comment-box', label: 'Discussion Comment Card', category: 'Social & Content', icon: 'message', archetype: 'feed-card', detail: 'Member comment with timestamp and reply button.' },
  { id: 'pro-soc-author-bio', label: 'Author Profile Card', category: 'Social & Content', icon: 'avatar', archetype: 'feed-card', detail: 'Lead Systems Author — Technical publications' },
  { id: 'pro-soc-post-composer', label: 'Plain Text Post Composer', category: 'Social & Content', icon: 'form', archetype: 'form-row', detail: 'Write a status update (plain text safe)' },
  { id: 'pro-soc-upvote-btn', label: 'Upvote / Bookmark Pill', category: 'Social & Content', icon: 'star', archetype: 'action-btn', detail: 'Bookmark' },
  { id: 'pro-soc-share-row', label: 'Copy Share URL Strip', category: 'Social & Content', icon: 'link', archetype: 'action-btn', detail: 'Share Page' },
  { id: 'pro-soc-testimonial-row', label: 'Verified Review Tile', category: 'Social & Content', icon: 'quote', archetype: 'feed-card', detail: 'Reliable build output and clean CSS exports.' },
  { id: 'pro-soc-event-card', label: 'Scheduled Event Card', category: 'Social & Content', icon: 'bell', archetype: 'feed-card', detail: 'Monthly Developer Q&A — Thursday 14:00 UTC' },
  { id: 'pro-soc-poll-box', label: 'Simple Visitor Poll Box', category: 'Social & Content', icon: 'list', archetype: 'panel', detail: 'Vote for next quarterly feature focus.' },
  { id: 'pro-soc-newsletter-card', label: 'Editorial Digest Card', category: 'Social & Content', icon: 'mail', archetype: 'feed-card', detail: 'Issue #14: Zero-dependency static hosting patterns.' },
  { id: 'pro-soc-follow-badge', label: 'Creator Follow Pill', category: 'Social & Content', icon: 'avatar', archetype: 'action-btn', detail: 'Follow Updates' },
  { id: 'pro-soc-toc-item', label: 'Article Section Anchor Link', category: 'Social & Content', icon: 'list', archetype: 'nav-item', detail: 'Overview & Setup' },
  { id: 'pro-soc-tag-cluster', label: 'Topic Tag List', category: 'Social & Content', icon: 'badge', archetype: 'grid3', detail: 'Static Web / Edge / Security' },

  // Platforms & Apps (14)
  { id: 'pro-plat-chat-header', label: 'Messenger Thread Header', category: 'Platforms & Apps', icon: 'message', archetype: 'platform-tile', detail: 'Support Desk — Typical reply in 5m' },
  { id: 'pro-plat-chat-incoming', label: 'Incoming Chat Message Bubble', category: 'Platforms & Apps', icon: 'message', archetype: 'platform-tile', detail: 'Hello, your export archive is ready to download.' },
  { id: 'pro-plat-chat-typing', label: 'Typing Indicator Pill', category: 'Platforms & Apps', icon: 'message', archetype: 'badge-pill', detail: 'Typing...' },
  { id: 'pro-plat-mail-toolbar', label: 'Inbox Filter & Compose Bar', category: 'Platforms & Apps', icon: 'mail', archetype: 'grid3', detail: 'Inbox / Starred / Sent' },
  { id: 'pro-plat-mail-compose-box', label: 'Email Compose Form', category: 'Platforms & Apps', icon: 'mail', archetype: 'form-row', detail: 'Recipient & subject...' },
  { id: 'pro-plat-search-result-item', label: 'Search Result Snippet Card', category: 'Platforms & Apps', icon: 'search', archetype: 'platform-tile', detail: 'Documentation: Visual Logic Error Handling & Fallbacks' },
  { id: 'pro-plat-search-recent', label: 'Recent Searches Pill Strip', category: 'Platforms & Apps', icon: 'search', archetype: 'grid3', detail: 'Cloudflare / D1 / Glass' },
  { id: 'pro-plat-store-filter', label: 'Store City / ZIP Search', category: 'Platforms & Apps', icon: 'globe', archetype: 'form-row', detail: 'Filter stores by city or ZIP' },
  { id: 'pro-plat-store-hours-badge', label: 'Open / Closed Hours Pill', category: 'Platforms & Apps', icon: 'badge', archetype: 'badge-pill', detail: 'Open Daily 09:00 - 20:00' },
  { id: 'pro-plat-book-controls', label: 'Reader Font Size & Progress Bar', category: 'Platforms & Apps', icon: 'book', archetype: 'grid3', detail: 'A- / Bookmark / A+' },
  { id: 'pro-plat-book-composer', label: 'Chapter Draft Textarea Card', category: 'Platforms & Apps', icon: 'book', archetype: 'panel', detail: 'Draft serialized chapter prose cleanly here.' },
  { id: 'pro-plat-whois-result', label: 'Domain TLD Suggestions List', category: 'Platforms & Apps', icon: 'globe', archetype: 'panel', detail: 'example.com | example.io | example.dev | example.org' },
  { id: 'pro-plat-ssl-cert-card', label: 'TLS Certificate Status Row', category: 'Platforms & Apps', icon: 'shield', archetype: 'platform-tile', detail: 'TLS 1.3 Active — Auto-renew enabled' },
  { id: 'pro-plat-vpn-node-card', label: 'Region Tunnel Health Tile', category: 'Platforms & Apps', icon: 'server', archetype: 'platform-tile', detail: 'Singapore Node — 18 ms round-trip' },

  // AI & LLM (12)
  { id: 'pro-ai-prompt-template', label: 'Saved Prompt Preset Chip', category: 'AI & LLM', icon: 'flash', archetype: 'ai-prompt', detail: 'Summarize release notes cleanly' },
  { id: 'pro-ai-token-counter', label: 'Prompt Token Budget Pill', category: 'AI & LLM', icon: 'metric', archetype: 'badge-pill', detail: '~0 / 2000 tokens' },
  { id: 'pro-ai-user-bubble', label: 'AI Conversation User Bubble', category: 'AI & LLM', icon: 'message', archetype: 'ai-prompt', detail: 'User prompt appears here.' },
  { id: 'pro-ai-assistant-bubble', label: 'AI Conversation Reply Bubble', category: 'AI & LLM', icon: 'flash', archetype: 'ai-prompt', detail: 'Model response (or offline fallback) appears here.' },
  { id: 'pro-ai-clear-chat-btn', label: 'Clear Chat Memory Button', category: 'AI & LLM', icon: 'trash', archetype: 'action-btn', detail: 'Clear Conversation' },
  { id: 'pro-ai-translate-select', label: 'Target Translation Language', category: 'AI & LLM', icon: 'globe', archetype: 'select-field', detail: 'Spanish (es)' },
  { id: 'pro-ai-intent-pill', label: 'Detected Intent Badge', category: 'AI & LLM', icon: 'badge', archetype: 'badge-pill', detail: 'Intent: Support' },
  { id: 'pro-ai-json-output', label: 'Extracted JSON Preview Box', category: 'AI & LLM', icon: 'code', archetype: 'code-box', detail: '{ "status": "ready" }' },
  { id: 'pro-ai-consent-toggle', label: 'Visitor AI Consent Notice', category: 'AI & LLM', icon: 'shield', archetype: 'panel', detail: 'Visitor must confirm before prompts leave this browser.' },
  { id: 'pro-ai-byok-key-notice', label: 'BYOK Key Setup Box', category: 'AI & LLM', icon: 'key', archetype: 'ai-prompt', detail: 'Visitor supplies personal API token cleanly in sessionStorage.' },
  { id: 'pro-ai-fallback-banner', label: 'AI Offline Fallback Card', category: 'AI & LLM', icon: 'alert', archetype: 'panel', detail: 'AI endpoint offline — showing static FAQ search results instead.' },
  { id: 'pro-ai-model-picker', label: 'Model Preset Dropdown', category: 'AI & LLM', icon: 'flash', archetype: 'select-field', detail: 'gpt-4o-mini' },

  // Builder Kit (12)
  { id: 'pro-bld-grid-toggle', label: 'Builder Column Switcher', category: 'Builder Kit', icon: 'grid-2', archetype: 'builder-slot', detail: '1 Col / 2 Col / 3 Col' },
  { id: 'pro-bld-layer-row', label: 'User Builder Layer Item', category: 'Builder Kit', icon: 'layers', archetype: 'builder-slot', detail: 'Hero Section — Visible' },
  { id: 'pro-bld-color-row', label: 'Color Token Swatch Bar', category: 'Builder Kit', icon: 'surface', archetype: 'builder-slot', detail: 'Primary / Surface / Border' },
  { id: 'pro-bld-undo-redo', label: 'Undo / Redo Action Pair', category: 'Builder Kit', icon: 'undo', archetype: 'grid2', detail: 'Undo / Redo' },
  { id: 'pro-bld-publish-btn', label: 'Publish Draft CTA Button', category: 'Builder Kit', icon: 'cloud-upload', archetype: 'action-btn', detail: 'Publish Site' },
  { id: 'pro-bld-preview-btn', label: 'Live Preview Button', category: 'Builder Kit', icon: 'eye', archetype: 'action-btn', detail: 'Open Preview' },
  { id: 'pro-bld-page-tab', label: 'Page Switcher Strip', category: 'Builder Kit', icon: 'files', archetype: 'grid3', detail: 'Home / Pricing / Contact' },
  { id: 'pro-bld-viewport-bar', label: 'Desktop / Mobile Preview Strip', category: 'Builder Kit', icon: 'desktop', archetype: 'grid3', detail: 'Desktop / Tablet / Mobile' },
  { id: 'pro-bld-json-export', label: 'Export Blueprint JSON Btn', category: 'Builder Kit', icon: 'code', archetype: 'action-btn', detail: 'Export JSON' },
  { id: 'pro-bld-empty-slot', label: 'Empty Widget Slot Placeholder', category: 'Builder Kit', icon: 'blocks', archetype: 'builder-slot', detail: 'Drop element or section card inside this slot.' },
  { id: 'pro-bld-seo-preview', label: 'Search Snippet Preview Box', category: 'Builder Kit', icon: 'search', archetype: 'builder-slot', detail: 'Site Title — concise meta description preview.' },
  { id: 'pro-bld-domain-badge', label: 'Connected Domain Status Pill', category: 'Builder Kit', icon: 'globe', archetype: 'badge-pill', detail: 'DNS Verified' },

  // Media (10)
  { id: 'pro-med-safe-banner', label: 'Resilient Image w/ Fallback', category: 'Media', icon: 'image', archetype: 'safe-image', detail: 'Product architecture preview' },
  { id: 'pro-med-avatar-safe', label: 'Avatar Image w/ Fallback', category: 'Media', icon: 'avatar', archetype: 'safe-image', detail: 'Member profile photo' },
  { id: 'pro-med-gallery-pair', label: 'Two-Image Comparison Pair', category: 'Media', icon: 'grid-2', archetype: 'grid2', detail: 'Before & after visual comparison.' },
  { id: 'pro-med-video-controls', label: 'Custom Video Seek & Speed Bar', category: 'Media', icon: 'video', archetype: 'grid3', detail: '-10s / 1.5x / Mute' },
  { id: 'pro-med-caption-frame', label: 'Captioned Figure Container', category: 'Media', icon: 'figure', archetype: 'safe-image', detail: 'Figure 1: System deployment topology.' },
  { id: 'pro-med-logo-grid', label: 'Partner Vector Logo Row', category: 'Media', icon: 'grid-4', archetype: 'grid3', detail: 'Acme / Northstar / Kestrel' },
  { id: 'pro-med-svg-card', label: 'Vector Graphic Badge Box', category: 'Media', icon: 'svg-box', archetype: 'panel', detail: 'Scalable crisp SVG vector frame.' },
  { id: 'pro-med-podcast-row', label: 'Audio Episode Player Card', category: 'Media', icon: 'audio', archetype: 'panel', detail: 'Episode 12: Static edge compilation notes (18 min).' },
  { id: 'pro-med-pdf-resource', label: 'Downloadable Document Row', category: 'Media', icon: 'files', archetype: 'platform-tile', detail: 'Architecture Specification (PDF, 1.2 MB)' },
  { id: 'pro-med-lightbox-thumb', label: 'Thumbnail Trigger Tile', category: 'Media', icon: 'image', archetype: 'safe-image', detail: 'Click thumbnail to inspect preview.' },

  // Navigation (10)
  { id: 'pro-nav-crumb-bar', label: 'Structured Breadcrumb Trail', category: 'Navigation', icon: 'breadcrumbs', archetype: 'grid3', detail: 'Home / Docs / Quickstart' },
  { id: 'pro-nav-prev-next', label: 'Docs Prev / Next Footer Links', category: 'Navigation', icon: 'grid-2', archetype: 'grid2', detail: 'Previous Guide | Next Guide' },
  { id: 'pro-nav-skip-link', label: 'Accessibility Skip to Content', category: 'Navigation', icon: 'link', archetype: 'nav-item', detail: 'Skip to main content' },
  { id: 'pro-nav-anchor-pill', label: 'Section Jump Anchor Pill', category: 'Navigation', icon: 'link', archetype: 'nav-item', detail: 'Jump to Pricing' },
  { id: 'pro-nav-external-safe', label: 'Safe External Link (noopener)', category: 'Navigation', icon: 'link', archetype: 'nav-item', detail: 'Documentation Reference' },
  { id: 'pro-nav-side-toc', label: 'On-This-Page Link List', category: 'Navigation', icon: 'list', archetype: 'panel', detail: 'Overview, Configuration, Verification' },
  { id: 'pro-nav-mobile-drawer', label: 'Mobile Menu Drawer Panel', category: 'Navigation', icon: 'panel-right', archetype: 'panel', detail: 'Home, Features, Pricing, Contact' },
  { id: 'pro-nav-lang-links', label: 'Locale Route Links', category: 'Navigation', icon: 'globe', archetype: 'grid3', detail: 'EN / ES / FR' },
  { id: 'pro-nav-status-link', label: 'Footer System Status Link', category: 'Navigation', icon: 'globe', archetype: 'nav-item', detail: 'System Status' },
  { id: 'pro-nav-top-banner', label: 'Dismissible Top Notice Strip', category: 'Navigation', icon: 'bell', archetype: 'panel', detail: 'Scheduled maintenance complete — all regions online.' },

  // Code (8)
  { id: 'pro-code-curl-box', label: 'Copyable CLI Command Block', category: 'Code', icon: 'terminal', archetype: 'code-box', detail: 'npm run build:web && npx wrangler pages deploy dist' },
  { id: 'pro-code-json-config', label: 'Wrangler Config Snippet', category: 'Code', icon: 'code-snippet', archetype: 'code-box', detail: '{ "name": "site", "pages_build_output_dir": "./dist" }' },
  { id: 'pro-code-env-sample', label: '.env.example Safe Template', category: 'Code', icon: 'code', archetype: 'code-box', detail: 'PORT=3000\nDATABASE_URL=\nTURNSTILE_SITE_KEY=' },
  { id: 'pro-code-nginx-conf', label: 'Nginx Reverse Proxy Block', category: 'Code', icon: 'server', archetype: 'code-box', detail: 'location / { proxy_pass http://127.0.0.1:8080; }' },
  { id: 'pro-code-caddy-conf', label: 'Caddy HTTPS Config Block', category: 'Code', icon: 'server', archetype: 'code-box', detail: 'example.com { reverse_proxy 127.0.0.1:8080 }' },
  { id: 'pro-code-sql-schema', label: 'D1 / SQLite Schema Block', category: 'Code', icon: 'code-snippet', archetype: 'code-box', detail: 'CREATE TABLE leads (id INTEGER PRIMARY KEY, email TEXT NOT NULL);' },
  { id: 'pro-code-webhook-payload', label: 'Webhook JSON Example Block', category: 'Code', icon: 'code', archetype: 'code-box', detail: '{ "event": "order.paid", "amount": 4900 }' },
  { id: 'pro-code-csp-policy', label: 'Cloudflare _headers Snippet', category: 'Code', icon: 'shield', archetype: 'code-box', detail: "/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff" },
];

function buildProElementNode(bp: ProElementBlueprint): CanvasNode {
  const txt = bp.detail ?? bp.label;
  switch (bp.archetype) {
    case 'headline':
      return elNode('h2', bp.label, {
        text: txt,
        styles: { margin: '0', 'font-size': '28px', 'font-weight': '600', 'letter-spacing': '-0.02em', color: '#f3f4f6' },
      });
    case 'badge-pill':
      return elNode('span', bp.label, {
        text: txt,
        styles: { display: 'inline-block', padding: '4px 10px', background: '#14161d', border: '1px solid #2a2f3d', 'border-radius': '999px', 'font-size': '12px', color: '#e5e7eb' },
      });
    case 'input-validated':
      return elNode('input', bp.label, {
        attrs: { type: 'text', placeholder: txt, 'aria-label': bp.label },
        styles: { width: '100%', padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px', 'font-size': '13.5px' },
      });
    case 'select-field':
      return elNode('select', bp.label, {
        attrs: { 'aria-label': bp.label },
        styles: { width: '100%', padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px', 'font-size': '13.5px' },
        children: [txt, 'Secondary Option'].map((opt) => elNode('option', opt, { text: opt, attrs: { value: opt.toLowerCase().replace(/[^a-z0-9]+/g, '-') } })),
      });
    case 'form-row':
      return elNode('form', bp.label, {
        styles: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap', padding: '10px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
        children: [
          elNode('input', `${bp.label} Input`, { attrs: { type: 'text', placeholder: txt, required: 'true' }, styles: { flex: '1', 'min-width': '180px', padding: '8px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
          elNode('button', 'Submit', { text: 'Submit', attrs: { type: 'submit' }, styles: { padding: '8px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      });
    case 'action-btn':
      return elNode('button', bp.label, {
        text: txt,
        attrs: { type: 'button' },
        styles: { padding: '9px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-size': '13px', 'font-weight': '600', cursor: 'pointer' },
      });
    case 'kpi-tile':
      return elNode('div', bp.label, {
        styles: { padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '4px' },
        children: [
          elNode('span', 'Metric Label', { text: bp.label, styles: { 'font-size': '12px', color: '#9ca3af' } }),
          elNode('strong', 'Metric Value', { text: txt, styles: { 'font-size': '22px', 'font-weight': '600', color: '#f3f4f6' } }),
        ],
      });
    case 'data-table':
      return elNode('table', bp.label, {
        styles: { width: '100%', 'border-collapse': 'collapse', background: '#0d0e12', border: '1px solid #21232b', 'font-size': '13px' },
        children: [
          elNode('thead', 'Table Head', {
            children: [
              elNode('tr', 'Header Row', {
                children: txt.split(',').map((h) => elNode('th', h.trim(), { text: h.trim(), styles: { padding: '10px', 'text-align': 'left', 'border-bottom': '1px solid #21232b', color: '#e5e7eb' } })),
              }),
            ],
          }),
          elNode('tbody', 'Table Body', {
            children: [
              elNode('tr', 'Sample Row', {
                children: txt.split(',').map(() => elNode('td', 'Cell', { text: 'Active', styles: { padding: '10px', 'border-bottom': '1px solid #181a22', color: '#9ca3af' } })),
              }),
            ],
          }),
        ],
      });
    case 'api-widget':
      return elNode('div', bp.label, {
        attrs: { 'data-kaalon-fallback': txt },
        binding: {
          source: 'rest',
          method: 'GET',
          endpoint: bp.endpoint ?? '/api/status',
          bindTarget: 'text',
          trigger: 'load',
          loadingText: 'Loading...',
          fallbackText: txt,
        },
        styles: { padding: '14px 16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
        children: [elNode('p', 'Response Output', { text: txt, styles: { margin: '0', 'font-size': '13px', color: '#9ca3af' } })],
      });
    case 'price-tag':
      return elNode('div', bp.label, {
        styles: { padding: '18px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '8px' },
        children: [
          elNode('span', 'Plan Name', { text: bp.label, styles: { 'font-size': '14px', 'font-weight': '600', color: '#f3f4f6' } }),
          elNode('strong', 'Price', { text: txt, styles: { 'font-size': '24px', color: '#60a5fa' } }),
          elNode('button', 'Select Plan', { text: 'Select', attrs: { type: 'button' }, styles: { padding: '8px 14px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', cursor: 'pointer' } }),
        ],
      });
    case 'safe-image':
      return elNode('div', bp.label, {
        styles: { display: 'flex', 'flex-direction': 'column', gap: '8px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', overflow: 'hidden', padding: '10px' },
        children: [
          elNode('img', `${bp.label} Image`, {
            attrs: { src: SAFE_SVG_PLACEHOLDER, 'data-kaalon-fallback-src': SAFE_SVG_PLACEHOLDER, alt: txt },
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
            text: i === 0 ? txt : `Column ${i + 1}`,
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

export const PRO_BLOCK_DEFINITIONS: BlockDefinition[] = PRO_ELEMENT_BLUEPRINTS.map((bp) => ({
  id: bp.id,
  label: bp.label,
  category: bp.category,
  tag:
    bp.archetype === 'headline'
      ? 'h2'
      : bp.archetype === 'input-validated'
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
  canHaveChildren: bp.archetype !== 'input-validated',
  createNode: () => buildProElementNode(bp),
}));
