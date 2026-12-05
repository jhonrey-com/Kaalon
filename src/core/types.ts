import type { IconName } from '../ui/icons';
import type { EnterpriseLogicBlockKind } from './catalog/logicEnterpriseKinds';
import type { ProLogicBlockKind } from './catalog/logicProKinds';
import type { UltraLogicBlockKind } from './catalog/logicUltraKinds';

export type WorkspaceMode = 'canvas' | 'split' | 'full';
export type ViewportMode = 'desktop' | 'tablet' | 'mobile';
export type StudioView =
  | 'dashboard'
  | 'editor'
  | 'brand'
  | 'guide'
  | 'setup'
  | 'suite'
  | 'security'
  | 'ai'
  | 'settings'
  | 'server-panel';
export type CanvasZoom = 'fit' | 1 | 0.75 | 0.5;
export type ThemeMode = 'obsidian' | 'light';
export type RuntimeEdition = 'desktop' | 'web';

export type BackendKind =
  | 'static'
  | 'node-ts'
  | 'python'
  | 'php'
  | 'laravel'
  | 'ruby'
  | 'go'
  | 'rust';

export interface CdnDependency {
  type: 'css' | 'js';
  url: string;
}

export interface NpmDependency {
  name: string;
  version: string;
}

export interface ApiConnectorConfig {
  name: string;
  endpoint: string;
  envKey: string;
}

export interface CustomBackendConfig {
  name: string;
  kind: string;
  baseUrl: string;
  database: string;
  envKey: string;
}

export interface CloudflareConfig {
  projectName?: string;
  accountId?: string;
  turnstileSiteKey?: string;
  kvNamespace?: string;
  d1Database?: string;
  r2Bucket?: string;
}

export interface ProjectDependencies {
  includeKaalonUi?: boolean;
  cdnLinks?: CdnDependency[];
  npmPackages?: NpmDependency[];
  connectors?: ApiConnectorConfig[];
  customBackends?: CustomBackendConfig[];
  cloudflare?: CloudflareConfig;
}

export interface KaalonManifest {
  schemaVersion: 1;
  name: string;
  createdAt: string;
  updatedAt: string;
  includeCodeGuides?: boolean;
  dependencies?: ProjectDependencies;
  backend: {
    kind: BackendKind;
    framework?: string;
  };
}

export type StyleMap = Record<string, string>;

export interface NodeStyles {
  desktop: StyleMap;
  tablet?: StyleMap;
  mobile?: StyleMap;
}

export type NodeBindingSource =
  | 'rest'
  | 'supabase'
  | 'firebase'
  | 'graphql'
  | 'websocket'
  | 'php'
  | 'laravel'
  | 'ruby'
  | 'local-db';

export type NodeBindingTrigger = 'load' | 'click' | 'submit' | 'interval';
export type NodeBindingTarget = 'text' | 'html' | 'value' | 'src' | 'href' | 'list' | 'attr';

export interface NodeBinding {
  source?: NodeBindingSource;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  endpoint?: string;
  responsePath?: string;
  bindTarget?: NodeBindingTarget;
  bindAttr?: string;
  trigger?: NodeBindingTrigger;
  intervalMs?: number;
  authHeader?: string;
  headersJson?: string;
  bodyTemplate?: string;
  fallbackText?: string;
  loadingText?: string;
  desktopOnly?: boolean;
}

export type SharedRegionRole = 'header' | 'footer';
export type SharedRegionScope = 'all' | 'selected';

export interface SharedRegionConfig {
  role: SharedRegionRole;
  sourcePageId: string;
  sourceNodeId: string;
  scope: SharedRegionScope;
  pageIds: string[];
  locked: boolean;
}

export interface NodeCustomCode {
  html?: string;
  css?: string;
  js?: string;
}

export interface NodeMotion {
  animation?: string;
  duration?: string;
  delay?: string;
  easing?: string;
  iteration?: string;
  transition?: string;
  transform?: string;
  hoverTransform?: string;
  hoverBg?: string;
}

export type DeviceOsKind = 'android' | 'ios' | 'windows' | 'macos' | 'linux';
export type DeviceFormKind = 'all' | 'phone' | 'tablet' | 'desktop';

export interface NodeVisibilityRules {
  hideOnDesktop?: boolean;
  hideOnTablet?: boolean;
  hideOnMobile?: boolean;
  allowOs?: DeviceOsKind[];
  deviceType?: DeviceFormKind;
  phoneModel?: string;
  countriesAllow?: string;
  countriesBlock?: string;
  ipAllow?: string;
  languagesAllow?: string;
  currencyMatch?: string;
  walletRequired?: boolean;
  couponRequired?: string;
}

export interface BrandDesignAsset {
  id: string;
  name: string;
  category: 'logo' | 'icon' | 'badge' | 'illustration';
  svg: string;
  layersJson?: string;
  updatedAt: string;
}

export type DesignTokenMap = Record<string, string>;

export interface ReusableComponent {
  id: string;
  name: string;
  category: string;
  description: string;
  rootNode: CanvasNode;
  updatedAt: string;
}

export type CmsSourceMode =
  | 'static-mock'
  | 'local-db'
  | 'rest'
  | 'supabase'
  | 'firebase'
  | 'sql-api';

export interface CmsCollection {
  id: string;
  name: string;
  slug: string;
  fields: string[];
  items: Record<string, string>[];
  sourceMode?: CmsSourceMode;
  endpoint?: string;
  tableName?: string;
  mockFallbackOnPreviewOnly?: boolean;
}

export interface MultiPagePaletteRule {
  id: string;
  label: string;
  paletteId: string;
  pageIds: string[];
}

export interface CustomColorPaletteEntry {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  summary: string;
  tokens: {
    bg: string;
    surface: string;
    surface2: string;
    ink: string;
    muted: string;
    border: string;
    accent: string;
    accentInk: string;
    radius: string;
  };
}

export interface SiteColorThemeConfig {
  globalPaletteId?: string;
  defaultSiteTheme?: 'dark' | 'light' | 'auto';
  customOverrides?: Record<string, string>;
  multiPageRules?: MultiPagePaletteRule[];
  customPalettes?: CustomColorPaletteEntry[];
}

export interface SiteUiChromeConfig {
  scrollbar: {
    style: 'minimal' | 'editorial' | 'obsidian' | 'pill' | 'hidden';
    widthPx: number;
    radiusPx: number;
    trackColor: string;
    thumbColor: string;
    thumbHoverColor: string;
    thumbActiveColor?: string;
    thumbBorderColor?: string;
    thumbBorderPx?: number;
    trackBorderColor?: string;
    horizontalHeightPx?: number;
    gutterStable?: boolean;
    smoothScroll?: boolean;
    autoHide?: boolean;
  };
  dialog: {
    backdropColor: string;
    backdropBlurPx: number;
    surfaceColor: string;
    borderColor: string;
    textColor: string;
    radiusPx: number;
    maxWidthPx: number;
    animation: 'scale' | 'slide-up' | 'fade' | 'none';
  };
  toast: {
    position: 'bottom-right' | 'bottom-center' | 'top-right' | 'top-center';
    style: 'solid' | 'glass' | 'pill';
    bgColor: string;
    textColor: string;
    accentColor: string;
    radiusPx: number;
    durationMs: number;
  };
  selection: {
    bgColor: string;
    textColor: string;
    focusRingColor: string;
  };
  customChromeCss?: string;
  customChromeJs?: string;
}

export interface SiteRedirectRule {
  from: string;
  to: string;
  status: 301 | 302 | 307 | 308 | 410;
  force?: boolean;
}

export interface SiteSeoConfig {
  baseUrl: string;
  defaultOgImage: string;
  twitterHandle: string;
  robotsMode: 'allow' | 'disallow' | 'custom';
  customRobotsTxt: string;
  redirects: SiteRedirectRule[];
  siteName?: string;
  titleTemplate?: string;
  defaultDescription?: string;
  locale?: string;
  themeColor?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  googleVerification?: string;
  bingVerification?: string;
  sitemapChangeFreq?: 'daily' | 'weekly' | 'monthly';
  sitemapPriority?: string;
}

export interface PageSeoMeta {
  description?: string;
  canonicalPath?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLdType?: 'WebPage' | 'SoftwareApplication' | 'Product' | 'Article' | 'Organization';
}

export type PageVisibilityMode = 'public' | 'auth' | 'private' | 'passcode';

export interface PageAccessConfig {
  visibility: PageVisibilityMode;
  allowedRoles?: string[];
  passcode?: string;
  loginPath?: string;
  expiresAt?: string;
  customUrl?: string;
  redirectOnDeny?: string;
}

export interface SiteTrackingConfig {
  enabled: boolean;
  gaMeasurementId?: string;
  plausibleDomain?: string;
  posthogKey?: string;
  pixelId?: string;
  respectDnt?: boolean;
  trackPageViews?: boolean;
  trackClicks?: boolean;
  anonymizeIp?: boolean;
}

export type CookieConsentCategory = 'essential' | 'analytics' | 'marketing' | 'preferences';

export interface CookiePolicyConfig {
  enabled: boolean;
  bannerTitle: string;
  bannerMessage: string;
  policyUrl: string;
  consentExpiryDays: number;
  defaultCategories: CookieConsentCategory[];
  sameSite: 'Lax' | 'Strict' | 'None';
  secureFlag: boolean;
}

export interface MediaLibraryItem {
  id: string;
  name: string;
  kind: 'image' | 'video' | 'audio' | 'embed';
  src: string;
  alt?: string;
  folder?: string;
  addedAt: string;
  sizeLabel?: string;
}

export interface SubdomainRoute {
  id: string;
  subdomain: string;
  targetPath: string;
  visibility: 'public' | 'auth' | 'private';
  sslMode: 'strict' | 'flexible' | 'custom';
  corsEnabled?: boolean;
  corsOrigin?: string;
  linkedPageId?: string;
}

export interface DomainNetworkConfig {
  primaryDomain: string;
  apexRedirectWww: boolean;
  enforceHttps: boolean;
  hstsMaxAgeDays: number;
  linkedDomains: string[];
  subdomains: SubdomainRoute[];
  edgeProvider: 'cloudflare' | 'nginx' | 'caddy' | 'vercel' | 'vps';
}

export type SiteContextMenuAction =
  | 'link'
  | 'copy-url'
  | 'copy-selection'
  | 'back'
  | 'forward'
  | 'reload'
  | 'top'
  | 'print'
  | 'share'
  | 'toggle-theme'
  | 'mailto'
  | 'trigger-logic'
  | 'webhook'
  | 'auth-action'
  | 'open-modal'
  | 'custom-js'
  | 'custom-event'
  | 'separator';

export interface SiteContextMenuItem {
  id: string;
  label: string;
  action: SiteContextMenuAction;
  value?: string;
  shortcutHint?: string;
  icon?: string;
  sublabel?: string;
  logicStackId?: string;
  webhookUrl?: string;
  customJs?: string;
  dividerAfter?: boolean;
}

export interface SiteContextMenuCustomStyle {
  bgColor: string;
  textColor: string;
  borderColor: string;
  accentColor: string;
  radiusPx: number;
  blurPx: number;
}

export interface SiteContextMenuRule {
  id: string;
  name: string;
  enabled: boolean;
  scope: 'global' | 'page' | 'page-group' | 'section';
  pageIds?: string[];
  sectionSelector?: string;
  authTarget: 'all' | 'authenticated' | 'guest' | 'admin';
  mode: 'browser-default' | 'disabled' | 'custom';
  theme: 'auto' | 'dark' | 'light' | 'glass' | 'custom';
  restrictImagesOnly?: boolean;
  blockCopyPaste?: boolean;
  blockTextSelection?: boolean;
  blockDevToolsShortcuts?: boolean;
  customNotice?: string;
  customStyle?: SiteContextMenuCustomStyle;
  items: SiteContextMenuItem[];
  customCss?: string;
  customJs?: string;
}

export interface SiteContextMenuConfig {
  mode: 'browser-default' | 'disabled' | 'custom';
  theme: 'auto' | 'dark' | 'light' | 'glass' | 'custom';
  restrictImagesOnly?: boolean;
  blockCopyPaste?: boolean;
  blockTextSelection?: boolean;
  blockDevToolsShortcuts?: boolean;
  customNotice?: string;
  customStyle?: SiteContextMenuCustomStyle;
  items: SiteContextMenuItem[];
  customCss?: string;
  customJs?: string;
  rules?: SiteContextMenuRule[];
}

export type KaalonLicenseType =
  | 'All Rights Reserved'
  | 'Commercial Single-Site'
  | 'Commercial Multi-Site'
  | 'MIT'
  | 'Apache-2.0'
  | 'Proprietary'
  | 'Custom';

export interface KaalonThirdPartyNotice {
  id: string;
  name: string;
  license: string;
  url?: string;
  scope?: string;
}

export interface KaalonProtectionConfig {
  copyrightHolder: string;
  copyrightYear: string;
  licenseType: KaalonLicenseType;
  customLicenseName?: string;
  allowCommercialUse: boolean;
  allowRedistribution: boolean;
  allowResale: boolean;
  requireAttribution: boolean;
  watermarkId?: string;
  domainLock?: string;
  expiresAt?: string;
  readOnlyLock?: boolean;
  enforceIntegrityHash?: boolean;
  blockAiTraining?: boolean;
  blockAiCrawlers?: boolean;
  emitTdmRep?: boolean;
  antiScrapeMeta?: boolean;
  thirdPartyNotices?: KaalonThirdPartyNotice[];
}

export interface ProjectSnapshot {
  id: string;
  label: string;
  createdAt: string;
  pageCount: number;
  nodeCount: number;
  projectJson: string;
}

export interface CanvasNode {
  id: string;
  tag: string;
  label: string;
  text?: string;
  attrs: Record<string, string>;
  styles: NodeStyles;
  binding?: NodeBinding;
  customCode?: NodeCustomCode;
  motion?: NodeMotion;
  visibility?: NodeVisibilityRules;
  children: CanvasNode[];
}

export interface KaalonPage {
  id: string;
  name: string;
  filename: string;
  title: string;
  paletteId?: string;
  seo?: PageSeoMeta;
  access?: PageAccessConfig;
  root: CanvasNode;
}

export type LogicBlockCategory =
  | 'Event'
  | 'Control'
  | 'View'
  | 'Variable'
  | 'List'
  | 'Operator'
  | 'Network'
  | 'Database'
  | 'Cloud'
  | 'Cloudflare'
  | 'Security'
  | 'AI & LLM'
  | 'Platform'
  | 'Data'
  | 'Device'
  | 'Commerce'
  | 'Auth'
  | 'Media'
  | 'Source';

export type LogicStackCategory =
  | 'Navigation'
  | 'Forms & Auth'
  | 'Commerce'
  | 'API & Data'
  | 'UI & Motion'
  | 'Analytics'
  | 'Custom';

export interface LogicGroup {
  id: string;
  name: string;
  category: LogicStackCategory;
  color: string;
  parentGroupId?: string;
  collapsed?: boolean;
}

export type LogicBlockKind =
  | 'event-load'
  | 'event-click'
  | 'event-submit'
  | 'event-input'
  | 'event-hover'
  | 'event-intersect'
  | 'event-timer'
  | 'event-custom'
  | 'event-scroll'
  | 'event-keydown'
  | 'event-hashchange'
  | 'event-define'
  | 'control-repeat'
  | 'control-if'
  | 'control-if-else'
  | 'control-try'
  | 'control-wait'
  | 'control-debounce'
  | 'control-foreach'
  | 'control-interval'
  | 'source-direct'
  | 'action-set-text'
  | 'action-load-url'
  | 'action-toggle-class'
  | 'action-add-class'
  | 'action-remove-class'
  | 'action-toggle-attr'
  | 'action-set-attr'
  | 'action-set-style'
  | 'action-set-visible'
  | 'action-focus'
  | 'action-scroll-to'
  | 'action-navigate'
  | 'action-copy-clipboard'
  | 'action-toast'
  | 'action-console-log'
  | 'action-call-fn'
  | 'action-dispatch-event'
  | 'action-media-control'
  | 'action-toggle-theme'
  | 'action-set-var'
  | 'action-inc-var'
  | 'action-storage-save'
  | 'action-storage-load'
  | 'list-create'
  | 'list-add'
  | 'list-delete-at'
  | 'list-clear'
  | 'action-fetch'
  | 'action-fetch-json'
  | 'action-ws-connect'
  | 'action-auth-guard'
  | 'action-filter-list'
  | 'action-cart-add'
  | 'action-form-validate'
  | 'action-open-dialog'
  | 'action-close-dialog'
  | 'action-send-email'
  | 'action-apply-discount'
  | 'action-math-eval'
  | 'action-unlock-content'
  | 'action-social-post'
  | 'action-scroll-anchor'
  | 'action-share-link'
  | 'action-shortlink'
  | 'action-api-connect'
  | 'action-url-params'
  | 'action-auth-session'
  | 'action-shortcut-bind'
  | 'action-scroll-progress'
  // Extended API, REST, GraphQL & Webhooks
  | 'api-rest-get'
  | 'api-rest-post'
  | 'api-rest-put'
  | 'api-rest-patch'
  | 'api-rest-delete'
  | 'api-graphql-query'
  | 'api-graphql-mutate'
  | 'api-webhook-send'
  | 'api-sse-subscribe'
  | 'api-set-auth-header'
  | 'api-poll-endpoint'
  | 'api-upload-multipart'
  // Database & SQL / IndexedDB
  | 'db-query-endpoint'
  | 'db-insert-row'
  | 'db-update-row'
  | 'db-delete-row'
  | 'db-paginate-list'
  | 'db-search-records'
  | 'db-indexeddb-save'
  | 'db-indexeddb-load'
  | 'db-indexeddb-delete'
  | 'db-cache-ttl'
  // Supabase
  | 'supabase-init'
  | 'supabase-select'
  | 'supabase-insert'
  | 'supabase-update'
  | 'supabase-delete'
  | 'supabase-auth-signin'
  | 'supabase-auth-signup'
  | 'supabase-storage-upload'
  // Firebase
  | 'firebase-init'
  | 'firebase-firestore-get'
  | 'firebase-firestore-set'
  | 'firebase-firestore-query'
  | 'firebase-rtdb-read'
  | 'firebase-rtdb-write'
  | 'firebase-auth-signin'
  | 'firebase-analytics-log'
  // Backend Framework Connectors
  | 'backend-php-call'
  | 'backend-laravel-action'
  | 'backend-laravel-csrf'
  | 'backend-ruby-rails-call'
  | 'backend-fastapi-call'
  | 'backend-stripe-checkout'
  | 'backend-resend-email'
  // Data, JSON & Template Rendering
  | 'data-json-parse'
  | 'data-json-stringify'
  | 'data-json-path'
  | 'data-template-render'
  | 'data-string-format'
  | 'data-array-sort'
  | 'data-array-map-render'
  | 'data-csv-export'
  // Date, Device & Browser
  | 'date-format-now'
  | 'date-countdown-start'
  | 'device-geolocation'
  | 'device-online-check'
  | 'device-notification'
  | 'device-download-file'
  | 'device-print-page'
  | 'device-fullscreen-toggle'
  // Analytics & Storage
  | 'analytics-track-event'
  | 'analytics-page-view'
  | 'storage-cookie-set'
  | 'storage-cookie-get'
  | 'storage-session-save'
  | 'storage-session-load'
  // Cloudflare
  | 'cf-worker-fetch'
  | 'cf-turnstile-verify'
  | 'cf-kv-read'
  | 'cf-kv-write'
  | 'cf-d1-query'
  | 'cf-r2-presign'
  | 'cf-pages-deploy-hook'
  | 'cf-waf-challenge-check'
  | 'cf-geo-country-read'
  | 'cf-cache-purge'
  // Security, Cards & Protection
  | 'sec-password-strength'
  | 'sec-hash-sha256'
  | 'sec-rate-limit-client'
  | 'sec-sanitize-html'
  | 'sec-csrf-attach'
  | 'sec-lock-screen-pin'
  | 'sec-session-timeout'
  | 'sec-card-luhn-validate'
  | 'sec-payment-tokenize'
  | 'sec-wallet-balance-check'
  | 'sec-geo-block-country'
  | 'sec-ip-allowlist-check'
  // AI & LLM API (BYOK)
  | 'llm-chat-complete'
  | 'llm-stream-response'
  | 'llm-summarize-element'
  | 'llm-translate-text'
  | 'llm-classify-intent'
  | 'llm-extract-json'
  | 'llm-embeddings-search'
  | 'llm-moderate-input'
  | 'llm-prompt-template'
  | 'llm-memory-append'
  | 'llm-memory-clear'
  | 'llm-fallback-router'
  // Platform Engines
  | 'app-chat-send'
  | 'app-search-autocorrect'
  | 'app-currency-convert'
  | 'app-language-switch'
  | 'app-book-chapter-load'
  | 'app-book-bookmark-save'
  | 'app-locator-nearest'
  | 'app-domain-whois-check'
  | 'app-builder-add-widget'
  | 'app-custom-db-adapter'
  // Editorial, Forum, Wattpad & Custom UI Chrome
  | 'editorial-clap-increment'
  | 'forum-upvote-toggle'
  | 'wattpad-chapter-switch'
  | 'ui-show-custom-toast'
  | 'ui-open-custom-dialog'
  | 'db-mock-collection-query'
  | ProLogicBlockKind
  | EnterpriseLogicBlockKind
  | UltraLogicBlockKind;

export type LogicErrorPolicy = 'continue' | 'log' | 'toast' | 'throw';

export interface LogicBlockAdvanced {
  disabled?: boolean;
  note?: string;
  delayMs?: number;
  debounceMs?: number;
  retryCount?: number;
  errorPolicy?: LogicErrorPolicy;
  runOnce?: boolean;
  guardExpr?: string;
  resultVar?: string;
  asyncMode?: boolean;
}

export interface LogicBlock {
  id: string;
  kind: LogicBlockKind;
  params: Record<string, string>;
  advanced?: LogicBlockAdvanced;
  children?: LogicBlock[];
}

export interface LogicStack {
  id: string;
  name: string;
  groupId?: string;
  category?: LogicStackCategory;
  color?: string;
  parentStackId?: string;
  boardX?: number;
  boardY?: number;
  enabled?: boolean;
  event: LogicBlock;
  blocks: LogicBlock[];
}

export interface SiteTypographyConfig {
  defaultFont: string;
  headingFont?: string;
  monoFont?: string;
  provider?: 'google' | 'bunny';
  customFontUrls?: string[];
}

export type CrmCustomFieldType = 'text' | 'integer' | 'numeric' | 'boolean' | 'timestamptz' | 'uuid' | 'jsonb';

export interface CrmCustomFieldDef {
  name: string;
  type: CrmCustomFieldType;
  required?: boolean;
  indexed?: boolean;
}

export interface CrmCustomObjectDef {
  id: string;
  name: string;
  tableName: string;
  description?: string;
  fields: CrmCustomFieldDef[];
}

export interface CrmInfraConfig {
  enabled: boolean;
  database: 'postgresql' | 'mysql';
  multiTenantMode: 'strict-rls' | 'schema-per-tenant';
  tenantHeader: string;
  samlEnabled: boolean;
  samlEntityId: string;
  samlAcsUrl: string;
  scimEnabled: boolean;
  scimEndpointPath: string;
  slaWorkerEnabled: boolean;
  slaCronExpr: string;
  slaEscalationMinutesP1: number;
  slaEscalationMinutesP2: number;
  slaEscalationMinutesP3: number;
  mailEnabled: boolean;
  mailProvider: 'smtp' | 'cloudflare-email' | 'ses' | 'postmark';
  mailFromAddress: string;
  mailRatePerMinute: number;
  rbacTerritoriesEnabled?: boolean;
  formulasWorkflowsEnabled?: boolean;
  multiCurrencyEnabled?: boolean;
  commerceBillingEnabled?: boolean;
  customObjects: CrmCustomObjectDef[];
}

export interface KaalonProject {
  manifest: KaalonManifest;
  pages: KaalonPage[];
  customCss: string;
  customJs: string;
  logicStacks: LogicStack[];
  logicGroups?: LogicGroup[];
  sharedRegions?: Partial<Record<SharedRegionRole, SharedRegionConfig>>;
  brandAssets?: BrandDesignAsset[];
  designTokens?: DesignTokenMap;
  components?: ReusableComponent[];
  collections?: CmsCollection[];
  seo?: SiteSeoConfig;
  tracking?: SiteTrackingConfig;
  cookiePolicy?: CookiePolicyConfig;
  mediaLibrary?: MediaLibraryItem[];
  domains?: DomainNetworkConfig;
  siteContextMenu?: SiteContextMenuConfig;
  uiChrome?: SiteUiChromeConfig;
  colorTheme?: SiteColorThemeConfig;
  typography?: SiteTypographyConfig;
  protection?: KaalonProtectionConfig;
  crmInfra?: CrmInfraConfig;
  snapshots?: ProjectSnapshot[];
  files: Record<string, string>;
}

export type BlockCategory =
  | 'Layout'
  | 'Typography'
  | 'Forms & Input'
  | 'Interactive'
  | 'Motion & Scroll'
  | 'Data & Charts'
  | 'Matrices & Grids'
  | 'API & Database'
  | 'CRM & Pipelines'
  | 'Domains & DNS'
  | 'Commerce'
  | 'Finance & Currency'
  | 'Auth & Security'
  | 'Social & Content'
  | 'Platforms & Apps'
  | 'AI & LLM'
  | 'Builder Kit'
  | 'Media'
  | 'Navigation'
  | 'Code';

export type SectionCategory =
  | 'Navigation'
  | 'Hero'
  | '3D & Motion'
  | 'Motion & Scroll'
  | 'API & Database'
  | 'SaaS & Dashboard'
  | 'CRM & Pipelines'
  | 'Domains & DNS'
  | 'Auth & Account'
  | 'Payments & Members'
  | 'Commerce & Shop'
  | 'Finance & Currency'
  | 'Matrices & Grids'
  | 'Social & Community'
  | 'Platforms & Apps'
  | 'AI & LLM'
  | 'Builder Kit'
  | 'Docs & Knowledge'
  | 'Portfolio & Agency'
  | 'Admin & CMS'
  | 'Backend & DevOps'
  | 'Math & Data'
  | 'Media & Embeds'
  | 'Content'
  | 'Proof & Data'
  | 'Forms & CTA'
  | 'Footer';

export interface BlockDefinition {
  id: string;
  label: string;
  category: BlockCategory;
  tag: string;
  icon: IconName;
  isVoid?: boolean;
  canHaveChildren: boolean;
  createNode: () => CanvasNode;
}

export interface SectionDefinition {
  id: string;
  label: string;
  category: SectionCategory;
  summary: string;
  createNode: () => CanvasNode;
}

export interface BackendDetection {
  kind: BackendKind;
  framework?: string;
  entryFiles: string[];
}
