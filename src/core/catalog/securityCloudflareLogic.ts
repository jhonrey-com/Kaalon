import type { LogicBlockSpec } from '../logicCompiler';
import type { LogicBlock } from '../types';
import type { ExtendedCompileHelpers } from './logicBlocksExtended';

export const SECURITY_CLOUDFLARE_LOGIC_SPECS: LogicBlockSpec[] = [
  // ======================== CLOUDFLARE (10) ========================
  {
    kind: 'cf-worker-fetch',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Cloudflare Worker fetch',
    description: 'Call a Cloudflare Worker route with JSON headers and store the response in state or an element.',
    example: 'endpoint: /api/edge/health -> varName: workerRes',
    defaultParams: { endpoint: '/api/edge/health', method: 'GET', varName: 'workerRes', targetId: '' },
    fields: [
      { key: 'method', label: 'Method', placeholder: 'GET', shape: 'pill' },
      { key: 'endpoint', label: 'Route', placeholder: '/api/edge/health', shape: 'wide' },
      { key: 'varName', label: 'Var', placeholder: 'workerRes', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'cf-turnstile-verify',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Verify Turnstile token',
    description: 'POST a Turnstile response token to a backend route for server-side Siteverify validation.',
    example: 'verifyEndpoint: /api/turnstile/verify -> tokenVar: turnstileToken',
    defaultParams: { verifyEndpoint: '/api/turnstile/verify', tokenVar: 'turnstileToken', varName: 'turnstileValid' },
    fields: [
      { key: 'verifyEndpoint', label: 'Verify API', placeholder: '/api/turnstile/verify', shape: 'wide' },
      { key: 'tokenVar', label: 'Token Var', placeholder: 'turnstileToken', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'turnstileValid', shape: 'rect' },
    ],
  },
  {
    kind: 'cf-kv-read',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Cloudflare KV get',
    description: 'Read a key from a Workers KV endpoint into state and an optional target element.',
    example: 'endpoint: /api/kv -> key: homepage_banner',
    defaultParams: { endpoint: '/api/kv', key: 'homepage_banner', varName: 'kvValue', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/kv', shape: 'rect' },
      { key: 'key', label: 'Key', placeholder: 'homepage_banner', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'kvValue', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'cf-kv-write',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Cloudflare KV put',
    description: 'Write a key-value pair to a Workers KV backend endpoint.',
    example: 'endpoint: /api/kv -> key: announcement',
    defaultParams: { endpoint: '/api/kv', key: 'announcement', value: 'Updated', varName: 'kvStatus' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/kv', shape: 'rect' },
      { key: 'key', label: 'Key', placeholder: 'announcement', shape: 'rect' },
      { key: 'value', label: 'Value', placeholder: 'Updated', shape: 'wide' },
      { key: 'varName', label: 'Var', placeholder: 'kvStatus', shape: 'rect' },
    ],
  },
  {
    kind: 'cf-d1-query',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Cloudflare D1 query',
    description: 'Send a parameterized query name to a Worker backed by Cloudflare D1.',
    example: 'endpoint: /api/d1 -> queryKey: listOrders',
    defaultParams: { endpoint: '/api/d1', queryKey: 'listOrders', varName: 'd1Rows', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/d1', shape: 'rect' },
      { key: 'queryKey', label: 'Query', placeholder: 'listOrders', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'd1Rows', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'cf-r2-presign',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Cloudflare R2 upload URL',
    description: 'Request a signed R2 object URL for direct browser upload.',
    example: 'endpoint: /api/r2/sign -> filenameVar: uploadName',
    defaultParams: { endpoint: '/api/r2/sign', filenameVar: 'uploadName', varName: 'r2UploadUrl' },
    fields: [
      { key: 'endpoint', label: 'Sign API', placeholder: '/api/r2/sign', shape: 'wide' },
      { key: 'filenameVar', label: 'File Var', placeholder: 'uploadName', shape: 'rect' },
      { key: 'varName', label: 'URL Var', placeholder: 'r2UploadUrl', shape: 'rect' },
    ],
  },
  {
    kind: 'cf-pages-deploy-hook',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Trigger Pages deploy hook',
    description: 'POST to a Cloudflare Pages deploy hook endpoint to rebuild a static release.',
    example: 'endpoint: /api/cf/deploy -> varName: deployStatus',
    defaultParams: { endpoint: '/api/cf/deploy', varName: 'deployStatus' },
    fields: [
      { key: 'endpoint', label: 'Deploy API', placeholder: '/api/cf/deploy', shape: 'wide' },
      { key: 'varName', label: 'Status Var', placeholder: 'deployStatus', shape: 'rect' },
    ],
  },
  {
    kind: 'cf-waf-challenge-check',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Render Turnstile / WAF box',
    description: 'Mount Cloudflare Turnstile challenge inside a container using a public site key.',
    example: 'targetId: captchaBox -> siteKey: 1x00000000000000000000AA',
    defaultParams: { targetId: '', siteKey: '1x00000000000000000000AA', varName: 'turnstileToken' },
    fields: [
      { key: 'targetId', label: 'Container', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'siteKey', label: 'Site Key', placeholder: '1x0000...', shape: 'wide' },
      { key: 'varName', label: 'Token Var', placeholder: 'turnstileToken', shape: 'rect' },
    ],
  },
  {
    kind: 'cf-geo-country-read',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Read visitor CF country',
    description: 'Fetch visitor country code from a Worker /api/geo route or fall back to browser locale.',
    example: 'endpoint: /api/geo -> varName: visitorCountry -> targetId: countryBadge',
    defaultParams: { endpoint: '/api/geo', varName: 'visitorCountry', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'Geo API', placeholder: '/api/geo', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'visitorCountry', shape: 'rect' },
      { key: 'targetId', label: 'Output', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'cf-cache-purge',
    category: 'Cloudflare',
    shape: 'stack',
    label: 'Trigger edge cache purge',
    description: 'Call a backend admin route to purge edge-cached URLs on Cloudflare.',
    example: 'endpoint: /api/cf/purge -> path: /pricing.html',
    defaultParams: { endpoint: '/api/cf/purge', path: '/', varName: 'purgeRes' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/cf/purge', shape: 'rect' },
      { key: 'path', label: 'Path', placeholder: '/', shape: 'wide' },
      { key: 'varName', label: 'Var', placeholder: 'purgeRes', shape: 'rect' },
    ],
  },

  // ======================== SECURITY (12) ========================
  {
    kind: 'sec-password-strength',
    category: 'Security',
    shape: 'stack',
    label: 'Score password strength',
    description: 'Check length (>=12), uppercase, lowercase, digits, and symbol variety without logging secrets.',
    example: 'inputId: passwordInput -> outputId: strengthBadge',
    defaultParams: { inputId: '', outputId: '', varName: 'passwordScore' },
    fields: [
      { key: 'inputId', label: 'Password Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'outputId', label: 'Meter Label', placeholder: 'label', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'varName', label: 'Score Var', placeholder: 'passwordScore', shape: 'rect' },
    ],
  },
  {
    kind: 'sec-hash-sha256',
    category: 'Security',
    shape: 'stack',
    label: 'Hash text with SHA-256',
    description: 'Compute a hexadecimal SHA-256 digest via Web Crypto SubtleCrypto.',
    example: 'sourceVar: inputValue -> varName: valueDigest',
    defaultParams: { sourceVar: 'inputValue', varName: 'valueDigest' },
    fields: [
      { key: 'sourceVar', label: 'Input Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'varName', label: 'Digest Var', placeholder: 'valueDigest', shape: 'rect' },
    ],
  },
  {
    kind: 'sec-rate-limit-client',
    category: 'Security',
    shape: 'stack',
    label: 'Client action throttle',
    description: 'Enforce a cooldown window in localStorage before allowing repeated submissions.',
    example: 'key: contact_submit -> windowSec: 30',
    defaultParams: { key: 'contact_submit', windowSec: '30', varName: 'allowSubmit' },
    fields: [
      { key: 'key', label: 'Bucket', placeholder: 'contact_submit', shape: 'rect' },
      { key: 'windowSec', label: 'Cooldown (s)', placeholder: '30', shape: 'pill' },
      { key: 'varName', label: 'Allowed Var', placeholder: 'allowSubmit', shape: 'rect' },
    ],
  },
  {
    kind: 'sec-sanitize-html',
    category: 'Security',
    shape: 'stack',
    label: 'Sanitize plain text to DOM',
    description: 'Write untrusted strings using textContent so HTML/script tags never execute.',
    example: 'sourceVar: inputValue -> targetId: previewBox',
    defaultParams: { sourceVar: 'inputValue', targetId: '' },
    fields: [
      { key: 'sourceVar', label: 'Input Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'sec-csrf-attach',
    category: 'Security',
    shape: 'stack',
    label: 'Attach CSRF header token',
    description: 'Generate or read a per-session CSRF token via Web Crypto and populate a hidden field.',
    example: 'varName: csrfToken -> targetId: formTokenInput',
    defaultParams: { varName: 'csrfToken', targetId: '' },
    fields: [
      { key: 'varName', label: 'Token Var', placeholder: 'csrfToken', shape: 'rect' },
      { key: 'targetId', label: 'Hidden Input', placeholder: 'optional input', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'sec-lock-screen-pin',
    category: 'Security',
    shape: 'stack',
    label: 'Validate 6-digit PIN / MFA',
    description: 'Verify a numeric PIN or 6-digit MFA code format before calling your backend verify route.',
    example: 'inputId: otpInput -> varName: pinReady',
    defaultParams: { inputId: '', varName: 'pinReady', outputId: '' },
    fields: [
      { key: 'inputId', label: 'PIN Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'varName', label: 'Ready Var', placeholder: 'pinReady', shape: 'rect' },
      { key: 'outputId', label: 'Status', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'sec-session-timeout',
    category: 'Security',
    shape: 'stack',
    label: 'Idle session timeout lock',
    description: 'Clear session storage and redirect after N minutes without pointer or key activity.',
    example: 'minutes: 15 -> redirectUrl: login.html',
    defaultParams: { minutes: '15', storageKey: 'kaalon_session', redirectUrl: 'login.html' },
    fields: [
      { key: 'minutes', label: 'Idle (min)', placeholder: '15', shape: 'pill' },
      { key: 'storageKey', label: 'Key', placeholder: 'kaalon_session', shape: 'rect' },
      { key: 'redirectUrl', label: 'Lock URL', placeholder: 'login.html', shape: 'rect' },
    ],
  },
  {
    kind: 'sec-card-luhn-validate',
    category: 'Security',
    shape: 'stack',
    label: 'Validate card number (Luhn)',
    description: 'Check card digit length and Luhn check digit client-side without storing raw card numbers.',
    example: 'inputId: cardInput -> varName: cardValid',
    defaultParams: { inputId: '', varName: 'cardValid', outputId: '' },
    fields: [
      { key: 'inputId', label: 'Card Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'varName', label: 'Valid Var', placeholder: 'cardValid', shape: 'rect' },
      { key: 'outputId', label: 'Status', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'sec-payment-tokenize',
    category: 'Security',
    shape: 'stack',
    label: 'Call payment checkout session',
    description: 'Create a server-side hosted provider checkout session instead of submitting card numbers to your server.',
    example: 'endpoint: /api/payments/session -> priceId: pro_monthly',
    defaultParams: { endpoint: '/api/payments/session', priceId: 'pro_monthly', varName: 'checkoutUrl' },
    fields: [
      { key: 'endpoint', label: 'Session API', placeholder: '/api/payments/session', shape: 'wide' },
      { key: 'priceId', label: 'Plan/Price ID', placeholder: 'pro_monthly', shape: 'rect' },
      { key: 'varName', label: 'URL Var', placeholder: 'checkoutUrl', shape: 'rect' },
    ],
  },
  {
    kind: 'sec-wallet-balance-check',
    category: 'Security',
    shape: 'stack',
    label: 'Check wallet balance threshold',
    description: 'Verify saved or state wallet balance meets required minimum before checkout.',
    example: 'minAmount: 10 -> varName: hasBalance -> outputId: walletMsg',
    defaultParams: { minAmount: '10', varName: 'hasBalance', outputId: '' },
    fields: [
      { key: 'minAmount', label: 'Minimum', placeholder: '10', shape: 'pill' },
      { key: 'varName', label: 'Valid Var', placeholder: 'hasBalance', shape: 'rect' },
      { key: 'outputId', label: 'Status', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'sec-geo-block-country',
    category: 'Security',
    shape: 'stack',
    label: 'Gate block by country code',
    description: 'Hide a protected element and store blocked state when visitor country matches blocked code.',
    example: 'blockedCountry: XX -> targetId: gatedSection',
    defaultParams: { blockedCountry: 'XX', targetId: '', varName: 'geoAllowed' },
    fields: [
      { key: 'blockedCountry', label: 'Block CC', placeholder: 'XX', shape: 'pill' },
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'varName', label: 'Allowed Var', placeholder: 'geoAllowed', shape: 'rect' },
    ],
  },
  {
    kind: 'sec-ip-allowlist-check',
    category: 'Security',
    shape: 'stack',
    label: 'Verify IP allowlist API',
    description: 'Query a server route to confirm client IP/VPN allowlist access before unlocking admin UI.',
    example: 'endpoint: /api/security/ip-check -> targetId: adminBox',
    defaultParams: { endpoint: '/api/security/ip-check', targetId: '', varName: 'ipAllowed' },
    fields: [
      { key: 'endpoint', label: 'Check API', placeholder: '/api/security/ip-check', shape: 'wide' },
      { key: 'targetId', label: 'Reveal', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'varName', label: 'Allowed Var', placeholder: 'ipAllowed', shape: 'rect' },
    ],
  },

  // ======================== AI & LLM BYOK (12) ========================
  {
    kind: 'llm-chat-complete',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Call BYOK LLM completion',
    description: 'Send a user prompt to the visitor/project BYOK LLM endpoint.',
    example: 'endpoint: /api/ai/chat -> model: gpt-4o-mini',
    defaultParams: { endpoint: '/api/ai/chat', model: 'gpt-4o-mini', promptVar: 'inputValue', targetId: '', varName: 'aiReply' },
    fields: [
      { key: 'endpoint', label: 'Endpoint', placeholder: '/api/ai/chat', shape: 'rect' },
      { key: 'model', label: 'Model', placeholder: 'gpt-4o-mini', shape: 'pill' },
      { key: 'promptVar', label: 'Prompt Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'targetId', label: 'Output', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-stream-response',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Stream LLM response chunks',
    description: 'Read a streaming LLM endpoint progressively into state and an element.',
    example: 'endpoint: /api/ai/stream -> targetId: replyBox',
    defaultParams: { endpoint: '/api/ai/stream', promptVar: 'inputValue', targetId: '', varName: 'aiStreamText' },
    fields: [
      { key: 'endpoint', label: 'Stream API', placeholder: '/api/ai/stream', shape: 'wide' },
      { key: 'promptVar', label: 'Prompt Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'targetId', label: 'Stream To', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-summarize-element',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Summarize element via BYOK',
    description: 'Read text from a source element, post to a summary API, and display in output element.',
    example: 'sourceId: articleBody -> targetId: tldrBox',
    defaultParams: { endpoint: '/api/ai/summarize', sourceId: '', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/ai/summarize', shape: 'rect' },
      { key: 'sourceId', label: 'Source', placeholder: 'article', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'targetId', label: 'Output', placeholder: 'summary', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-translate-text',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Translate element via BYOK API',
    description: 'Send target element text to a translation endpoint and replace its visible copy.',
    example: 'endpoint: /api/ai/translate -> lang: es -> targetId: heroTitle',
    defaultParams: { endpoint: '/api/ai/translate', lang: 'es', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/ai/translate', shape: 'rect' },
      { key: 'lang', label: 'Lang', placeholder: 'es', shape: 'pill' },
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-classify-intent',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Classify input intent',
    description: 'Send input text to a classifier endpoint and store the intent category in state.',
    example: 'endpoint: /api/ai/classify -> varName: detectedIntent',
    defaultParams: { endpoint: '/api/ai/classify', promptVar: 'inputValue', varName: 'detectedIntent' },
    fields: [
      { key: 'endpoint', label: 'API', placeholder: '/api/ai/classify', shape: 'wide' },
      { key: 'promptVar', label: 'Input Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'varName', label: 'Intent Var', placeholder: 'detectedIntent', shape: 'rect' },
    ],
  },
  {
    kind: 'llm-extract-json',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Parse JSON from LLM reply',
    description: 'Safely extract JSON object or array from an AI response string into state.',
    example: 'sourceVar: aiReply -> varName: parsedData',
    defaultParams: { sourceVar: 'aiReply', varName: 'parsedData' },
    fields: [
      { key: 'sourceVar', label: 'Source Var', placeholder: 'aiReply', shape: 'rect' },
      { key: 'varName', label: 'JSON Var', placeholder: 'parsedData', shape: 'rect' },
    ],
  },
  {
    kind: 'llm-embeddings-search',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Query docs index endpoint',
    description: 'Search a server-side vector or text index endpoint and store hits.',
    example: 'endpoint: /api/rag/search -> queryVar: inputValue',
    defaultParams: { endpoint: '/api/rag/search', queryVar: 'inputValue', varName: 'ragHits', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'Search API', placeholder: '/api/rag/search', shape: 'wide' },
      { key: 'queryVar', label: 'Query Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'varName', label: 'Hits Var', placeholder: 'ragHits', shape: 'rect' },
      { key: 'targetId', label: 'Output', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-moderate-input',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Check input length & safety',
    description: 'Validate non-empty prompt length before sending an LLM request.',
    example: 'sourceVar: inputValue -> varName: inputAllowed',
    defaultParams: { sourceVar: 'inputValue', varName: 'inputAllowed' },
    fields: [
      { key: 'sourceVar', label: 'Input Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'varName', label: 'Allowed Var', placeholder: 'inputAllowed', shape: 'rect' },
    ],
  },
  {
    kind: 'llm-prompt-template',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Build prompt from template',
    description: 'Format a template string replacing {{input}} with current state input into varName.',
    example: 'template: Answer concisely: {{input}} -> varName: formattedPrompt',
    defaultParams: { template: 'Answer clearly: {{input}}', sourceVar: 'inputValue', varName: 'formattedPrompt' },
    fields: [
      { key: 'template', label: 'Template', placeholder: 'Answer clearly: {{input}}', shape: 'wide' },
      { key: 'sourceVar', label: 'Input Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'varName', label: 'Out Var', placeholder: 'formattedPrompt', shape: 'rect' },
    ],
  },
  {
    kind: 'llm-memory-append',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Append chat turn to memory',
    description: 'Push a role + text entry to lists.chatMemory and append a safe text bubble into feed.',
    example: 'role: assistant -> textVar: aiReply -> feedId: chatFeed',
    defaultParams: { role: 'assistant', textVar: 'aiReply', feedId: '' },
    fields: [
      { key: 'role', label: 'Role', placeholder: 'user | assistant', shape: 'pill' },
      { key: 'textVar', label: 'Text Var', placeholder: 'aiReply', shape: 'rect' },
      { key: 'feedId', label: 'Chat Feed', placeholder: 'container', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-memory-clear',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Clear AI chat memory',
    description: 'Reset lists.chatMemory and clear messages from the chat feed container.',
    example: 'feedId: chatFeed',
    defaultParams: { feedId: '' },
    fields: [
      { key: 'feedId', label: 'Chat Feed', placeholder: 'container', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'llm-fallback-router',
    category: 'AI & LLM',
    shape: 'stack',
    label: 'Try primary then backup LLM',
    description: 'Call primary AI endpoint and fall back to backup endpoint if unavailable.',
    example: 'primaryUrl: /api/ai/primary -> fallbackUrl: /api/ai/backup',
    defaultParams: { primaryUrl: '/api/ai/primary', fallbackUrl: '/api/ai/backup', promptVar: 'inputValue', varName: 'aiReply' },
    fields: [
      { key: 'primaryUrl', label: 'Primary', placeholder: '/api/ai/primary', shape: 'rect' },
      { key: 'fallbackUrl', label: 'Backup', placeholder: '/api/ai/backup', shape: 'rect' },
      { key: 'promptVar', label: 'Prompt Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'varName', label: 'Reply Var', placeholder: 'aiReply', shape: 'rect' },
    ],
  },

  // ======================== PLATFORM ENGINES (10) ========================
  {
    kind: 'app-chat-send',
    category: 'Platform',
    shape: 'stack',
    label: 'Send team chat webhook',
    description: 'POST a chat notification payload to a backend messaging endpoint.',
    example: 'endpoint: /api/messaging/whatsapp -> textVar: inputValue',
    defaultParams: { endpoint: '/api/messaging/whatsapp', textVar: 'inputValue', feedId: '', varName: 'msgStatus' },
    fields: [
      { key: 'endpoint', label: 'Webhook', placeholder: '/api/messaging/whatsapp', shape: 'wide' },
      { key: 'textVar', label: 'Text Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'feedId', label: 'Feed', placeholder: 'chat feed', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'varName', label: 'Status Var', placeholder: 'msgStatus', shape: 'rect' },
    ],
  },
  {
    kind: 'app-search-autocorrect',
    category: 'Platform',
    shape: 'stack',
    label: 'Live filter page list',
    description: 'Filter cards or rows inside a list container matching a search input query.',
    example: 'inputId: searchInput -> listId: resultsGrid',
    defaultParams: { inputId: '', listId: '' },
    fields: [
      { key: 'inputId', label: 'Search Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'listId', label: 'List Container', placeholder: 'grid/list', shape: 'chip', chipPrefix: 'List', isTarget: true },
    ],
  },
  {
    kind: 'app-currency-convert',
    category: 'Platform',
    shape: 'stack',
    label: 'Convert price currency (FX)',
    description: 'Convert price amount using an FX rate, store currency code, and format via Intl.NumberFormat.',
    example: 'amount: 49 -> rate: 0.92 -> currency: EUR',
    defaultParams: { amount: '49', rate: '0.92', currency: 'EUR', outputId: '' },
    fields: [
      { key: 'amount', label: 'Base', placeholder: '49', shape: 'pill' },
      { key: 'rate', label: 'FX Rate', placeholder: '0.92', shape: 'pill' },
      { key: 'currency', label: 'Currency', placeholder: 'EUR', shape: 'pill' },
      { key: 'outputId', label: 'Display', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'app-language-switch',
    category: 'Platform',
    shape: 'stack',
    label: 'Switch visitor language',
    description: 'Set active language in localStorage and document.documentElement.lang.',
    example: 'lang: es -> outputId: langBadge',
    defaultParams: { lang: 'en', outputId: '' },
    fields: [
      { key: 'lang', label: 'Locale', placeholder: 'en | es | fr', shape: 'pill' },
      { key: 'outputId', label: 'Display', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'app-book-chapter-load',
    category: 'Platform',
    shape: 'stack',
    label: 'Load book chapter endpoint',
    description: 'Fetch a chapter JSON or text payload and render safely into the reader container.',
    example: 'endpoint: /chapters/ch-1.json -> targetId: chapterBody',
    defaultParams: { endpoint: '/chapters/ch-1.json', targetId: '', varName: 'chapterData' },
    fields: [
      { key: 'endpoint', label: 'Chapter URL', placeholder: '/chapters/ch-1.json', shape: 'wide' },
      { key: 'targetId', label: 'Reader El', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'varName', label: 'Var', placeholder: 'chapterData', shape: 'rect' },
    ],
  },
  {
    kind: 'app-book-bookmark-save',
    category: 'Platform',
    shape: 'stack',
    label: 'Save reading progress',
    description: 'Persist current book slug and chapter number in localStorage.',
    example: 'bookSlug: book-1 -> chapter: 3',
    defaultParams: { bookSlug: 'book-1', chapter: '1', outputId: '' },
    fields: [
      { key: 'bookSlug', label: 'Book', placeholder: 'book-1', shape: 'rect' },
      { key: 'chapter', label: 'Chapter', placeholder: '1', shape: 'pill' },
      { key: 'outputId', label: 'Bookmark El', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'app-locator-nearest',
    category: 'Platform',
    shape: 'stack',
    label: 'Filter store locator cards',
    description: 'Filter store location cards by region query from an input or state variable.',
    example: 'inputId: cityInput -> listId: storeGrid',
    defaultParams: { inputId: '', listId: '' },
    fields: [
      { key: 'inputId', label: 'City/ZIP Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'listId', label: 'Store Grid', placeholder: 'container', shape: 'chip', chipPrefix: 'List', isTarget: true },
    ],
  },
  {
    kind: 'app-domain-whois-check',
    category: 'Platform',
    shape: 'stack',
    label: 'Check domain availability API',
    description: 'Query a registrar availability endpoint and display result text.',
    example: 'endpoint: /api/domains/check -> domainVar: inputValue',
    defaultParams: { endpoint: '/api/domains/check', domainVar: 'inputValue', targetId: '', varName: 'domainStatus' },
    fields: [
      { key: 'endpoint', label: 'RDAP API', placeholder: '/api/domains/check', shape: 'wide' },
      { key: 'domainVar', label: 'Domain Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'targetId', label: 'Result', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'app-builder-add-widget',
    category: 'Platform',
    shape: 'stack',
    label: 'Clone builder widget template',
    description: 'Duplicate a hidden widget blueprint node cleanly into a workspace container.',
    example: 'templateId: cardTpl -> containerId: boardCanvas',
    defaultParams: { templateId: '', containerId: '' },
    fields: [
      { key: 'templateId', label: 'Blueprint', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'containerId', label: 'Canvas', placeholder: 'container', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'app-custom-db-adapter',
    category: 'Platform',
    shape: 'stack',
    label: 'Custom SQL/DB API query',
    description: 'Post a named action and payload to your custom PostgreSQL, MySQL, MongoDB, or SQLite adapter endpoint.',
    example: 'endpoint: /api/db/query -> action: listUsers -> varName: dbRows',
    defaultParams: { endpoint: '/api/db/query', action: 'listUsers', varName: 'dbRows', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'DB API', placeholder: '/api/db/query', shape: 'rect' },
      { key: 'action', label: 'Action', placeholder: 'listUsers', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'dbRows', shape: 'rect' },
      { key: 'targetId', label: 'Output', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
];

export function compileSecurityCloudflareLogicBlock(
  block: LogicBlock,
  pad: string,
  h: ExtendedCompileHelpers
): string[] | null {
  const { selectorForId, safeIdent } = h;
  switch (block.kind) {
    // Cloudflare
    case 'cf-worker-fetch': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/edge/health');
      const method = JSON.stringify((block.params.method || 'GET').toUpperCase());
      const v = safeIdent(block.params.varName || 'workerRes', 'workerRes');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: ${method}, headers: { 'Accept': 'application/json' } }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = typeof d === 'string' ? d : JSON.stringify(d);` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'cf-turnstile-verify': {
      const endpoint = JSON.stringify(block.params.verifyEndpoint || '/api/turnstile/verify');
      const tokVar = safeIdent(block.params.tokenVar || 'turnstileToken', 'turnstileToken');
      const v = safeIdent(block.params.varName || 'turnstileValid', 'turnstileValid');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: state[${JSON.stringify(tokVar)}] || '' }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = Boolean(d?.success); }).catch(() => { state[${JSON.stringify(v)}] = false; });`,
        `${pad}}`,
      ];
    }
    case 'cf-kv-read': {
      const endpoint = JSON.stringify(`${block.params.endpoint || '/api/kv'}?key=${encodeURIComponent(block.params.key || 'homepage_banner')}`);
      const v = safeIdent(block.params.varName || 'kvValue', 'kvValue');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.value ?? d;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = String(state[${JSON.stringify(v)}] ?? '');` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'cf-kv-write': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/kv');
      const key = JSON.stringify(block.params.key || 'announcement');
      const value = JSON.stringify(block.params.value || '');
      const v = safeIdent(block.params.varName || 'kvStatus', 'kvStatus');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: ${key}, value: ${value} }) }).then(r => { state[${JSON.stringify(v)}] = r.ok ? 'saved' : 'error'; }).catch(() => { state[${JSON.stringify(v)}] = 'error'; });`,
        `${pad}}`,
      ];
    }
    case 'cf-d1-query': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/d1');
      const queryKey = JSON.stringify(block.params.queryKey || 'listOrders');
      const v = safeIdent(block.params.varName || 'd1Rows', 'd1Rows');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ queryKey: ${queryKey} }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.results ?? d;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = JSON.stringify(state[${JSON.stringify(v)}]);` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'cf-r2-presign': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/r2/sign');
      const fileVar = safeIdent(block.params.filenameVar || 'uploadName', 'uploadName');
      const v = safeIdent(block.params.varName || 'r2UploadUrl', 'r2UploadUrl');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: state[${JSON.stringify(fileVar)}] || 'upload.bin' }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.url || ''; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'cf-pages-deploy-hook': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/cf/deploy');
      const v = safeIdent(block.params.varName || 'deployStatus', 'deployStatus');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST' }).then(r => { state[${JSON.stringify(v)}] = r.ok ? 'queued' : 'failed'; }).catch(() => { state[${JSON.stringify(v)}] = 'failed'; });`,
        `${pad}}`,
      ];
    }
    case 'cf-waf-challenge-check': {
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      if (!sel) return [`${pad}// render Turnstile: missing target element`];
      const siteKey = JSON.stringify(block.params.siteKey || '1x00000000000000000000AA');
      const v = safeIdent(block.params.varName || 'turnstileToken', 'turnstileToken');
      return [
        `${pad}{`,
        `${pad}  const _tsBox = document.querySelector(${JSON.stringify(sel)});`,
        `${pad}  if (_tsBox && window.turnstile && typeof window.turnstile.render === 'function') {`,
        `${pad}    window.turnstile.render(_tsBox, { sitekey: ${siteKey}, callback: (t) => { state[${JSON.stringify(v)}] = t; } });`,
        `${pad}  }`,
        `${pad}}`,
      ];
    }
    case 'cf-geo-country-read': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/geo');
      const v = safeIdent(block.params.varName || 'visitorCountry', 'visitorCountry');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}).then(r => r.json()).then(d => { const _cc = (d?.country || navigator.language.split('-')[1] || 'US').toUpperCase(); state[${JSON.stringify(v)}] = _cc;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = _cc;` : ''} }).catch(() => { state[${JSON.stringify(v)}] = (navigator.language.split('-')[1] || 'US').toUpperCase(); });`,
        `${pad}}`,
      ];
    }
    case 'cf-cache-purge': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/cf/purge');
      const path = JSON.stringify(block.params.path || '/');
      const v = safeIdent(block.params.varName || 'purgeRes', 'purgeRes');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: ${path} }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d; }).catch(() => {});`,
        `${pad}}`,
      ];
    }

    // Security
    case 'sec-password-strength': {
      const inSel = block.params.inputId ? selectorForId(block.params.inputId) : '';
      const outSel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      const v = safeIdent(block.params.varName || 'passwordScore', 'passwordScore');
      if (!inSel) return [`${pad}// password strength: missing input element`];
      return [
        `${pad}{`,
        `${pad}  const _pw = String(document.querySelector(${JSON.stringify(inSel)})?.value || '');`,
        `${pad}  let _sc = 0; if (_pw.length >= 12) _sc++; if (/[A-Z]/.test(_pw)) _sc++; if (/[a-z]/.test(_pw)) _sc++; if (/\\d/.test(_pw)) _sc++; if (/[^A-Za-z0-9]/.test(_pw)) _sc++;`,
        `${pad}  state[${JSON.stringify(v)}] = _sc;`,
        ...(outSel ? [`${pad}  const _out = document.querySelector(${JSON.stringify(outSel)}); if (_out) _out.textContent = _sc >= 4 ? 'Strong' : _sc >= 3 ? 'Fair' : 'Weak';`] : []),
        `${pad}}`,
      ];
    }
    case 'sec-hash-sha256': {
      const sVar = safeIdent(block.params.sourceVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'valueDigest', 'valueDigest');
      return [
        `${pad}{`,
        `${pad}  const _enc = new TextEncoder().encode(String(state[${JSON.stringify(sVar)}] || ''));`,
        `${pad}  crypto.subtle.digest('SHA-256', _enc).then(buf => { state[${JSON.stringify(v)}] = Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join(''); }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'sec-rate-limit-client': {
      const key = JSON.stringify(`kl_rl_${block.params.key || 'action'}`);
      const sec = Math.max(1, Number(block.params.windowSec || '30') || 30);
      const v = safeIdent(block.params.varName || 'allowSubmit', 'allowSubmit');
      return [
        `${pad}{`,
        `${pad}  const _now = Date.now(); const _prev = Number(localStorage.getItem(${key}) || '0');`,
        `${pad}  if (_now - _prev >= ${sec * 1000}) { localStorage.setItem(${key}, String(_now)); state[${JSON.stringify(v)}] = true; } else { state[${JSON.stringify(v)}] = false; }`,
        `${pad}}`,
      ];
    }
    case 'sec-sanitize-html': {
      const src = safeIdent(block.params.sourceVar || 'inputValue', 'inputValue');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      if (!sel) return [`${pad}// sanitize text: missing target element`];
      return [
        `${pad}{`,
        `${pad}  const _el = document.querySelector(${JSON.stringify(sel)});`,
        `${pad}  if (_el) _el.textContent = String(state[${JSON.stringify(src)}] ?? '');`,
        `${pad}}`,
      ];
    }
    case 'sec-csrf-attach': {
      const v = safeIdent(block.params.varName || 'csrfToken', 'csrfToken');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  let _tok = sessionStorage.getItem('kaalon_csrf');`,
        `${pad}  if (!_tok) { const _b = new Uint8Array(16); crypto.getRandomValues(_b); _tok = Array.from(_b, x => x.toString(16).padStart(2, '0')).join(''); sessionStorage.setItem('kaalon_csrf', _tok); }`,
        `${pad}  state[${JSON.stringify(v)}] = _tok;`,
        ...(sel ? [`${pad}  const _el = document.querySelector(${JSON.stringify(sel)}); if (_el && 'value' in _el) _el.value = _tok;`] : []),
        `${pad}}`,
      ];
    }
    case 'sec-lock-screen-pin': {
      const inSel = block.params.inputId ? selectorForId(block.params.inputId) : '';
      const outSel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      const v = safeIdent(block.params.varName || 'pinReady', 'pinReady');
      if (!inSel) return [`${pad}// MFA check: missing PIN input`];
      return [
        `${pad}{`,
        `${pad}  const _code = String(document.querySelector(${JSON.stringify(inSel)})?.value || '').trim();`,
        `${pad}  const _ok = /^\\d{4,6}$/.test(_code); state[${JSON.stringify(v)}] = _ok;`,
        ...(outSel ? [`${pad}  const _out = document.querySelector(${JSON.stringify(outSel)}); if (_out) _out.textContent = _ok ? 'Code ready' : 'Enter 4-6 digits';`] : []),
        `${pad}}`,
      ];
    }
    case 'sec-session-timeout': {
      const mins = Math.max(1, Number(block.params.minutes || '15') || 15);
      const key = JSON.stringify(block.params.storageKey || 'kaalon_session');
      const url = JSON.stringify(block.params.redirectUrl || 'login.html');
      return [
        `${pad}{`,
        `${pad}  let _idleTimer; const _resetIdle = () => { clearTimeout(_idleTimer); _idleTimer = setTimeout(() => { localStorage.removeItem(${key}); window.location.href = ${url}; }, ${mins * 60000}); };`,
        `${pad}  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, _resetIdle, { passive: true })); _resetIdle();`,
        `${pad}}`,
      ];
    }
    case 'sec-card-luhn-validate': {
      const inSel = block.params.inputId ? selectorForId(block.params.inputId) : '';
      const outSel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      const v = safeIdent(block.params.varName || 'cardValid', 'cardValid');
      if (!inSel) return [`${pad}// Luhn validation: missing card input`];
      return [
        `${pad}{`,
        `${pad}  const _digits = String(document.querySelector(${JSON.stringify(inSel)})?.value || '').replace(/\\D/g, '');`,
        `${pad}  let _sum = 0, _dbl = false; for (let _i = _digits.length - 1; _i >= 0; _i--) { let _d = Number(_digits[_i]); if (_dbl) { _d *= 2; if (_d > 9) _d -= 9; } _sum += _d; _dbl = !_dbl; }`,
        `${pad}  const _ok = _digits.length >= 13 && _digits.length <= 19 && _sum % 10 === 0; state[${JSON.stringify(v)}] = _ok;`,
        ...(outSel ? [`${pad}  const _out = document.querySelector(${JSON.stringify(outSel)}); if (_out) _out.textContent = _ok ? 'Valid card check' : 'Check card number';`] : []),
        `${pad}}`,
      ];
    }
    case 'sec-payment-tokenize': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/payments/session');
      const priceId = JSON.stringify(block.params.priceId || 'pro_monthly');
      const v = safeIdent(block.params.varName || 'checkoutUrl', 'checkoutUrl');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priceId: ${priceId} }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.url || ''; if (d?.url) window.location.href = d.url; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'sec-wallet-balance-check': {
      const min = Number(block.params.minAmount || '10') || 0;
      const v = safeIdent(block.params.varName || 'hasBalance', 'hasBalance');
      const outSel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      return [
        `${pad}{`,
        `${pad}  const _bal = Number(localStorage.getItem('kl_wallet_bal') || state.walletBalance || 0) || 0;`,
        `${pad}  const _ok = _bal >= ${min}; state[${JSON.stringify(v)}] = _ok;`,
        ...(outSel ? [`${pad}  const _out = document.querySelector(${JSON.stringify(outSel)}); if (_out) _out.textContent = _ok ? 'Balance ready' : 'Insufficient balance';`] : []),
        `${pad}}`,
      ];
    }
    case 'sec-geo-block-country': {
      const blocked = (block.params.blockedCountry || 'XX').toUpperCase();
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      const v = safeIdent(block.params.varName || 'geoAllowed', 'geoAllowed');
      return [
        `${pad}{`,
        `${pad}  const _cc = String(state.visitorCountry || navigator.language.split('-')[1] || '').toUpperCase();`,
        `${pad}  const _ok = _cc !== ${JSON.stringify(blocked)}; state[${JSON.stringify(v)}] = _ok;`,
        ...(sel ? [`${pad}  const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.hidden = !_ok;`] : []),
        `${pad}}`,
      ];
    }
    case 'sec-ip-allowlist-check': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/security/ip-check');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      const v = safeIdent(block.params.varName || 'ipAllowed', 'ipAllowed');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}).then(r => r.json()).then(d => { const _ok = Boolean(d?.allowed); state[${JSON.stringify(v)}] = _ok;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.hidden = !_ok;` : ''} }).catch(() => { state[${JSON.stringify(v)}] = false; });`,
        `${pad}}`,
      ];
    }

    // AI & LLM BYOK
    case 'llm-chat-complete': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/ai/chat');
      const model = JSON.stringify(block.params.model || 'gpt-4o-mini');
      const pVar = safeIdent(block.params.promptVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'aiReply', 'aiReply');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  const _hdrs = { 'Content-Type': 'application/json' }; const _byok = sessionStorage.getItem('kaalon_byok_key'); if (_byok) _hdrs['Authorization'] = 'Bearer ' + _byok;`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: _hdrs, body: JSON.stringify({ model: ${model}, prompt: String(state[${JSON.stringify(pVar)}] || '') }) }).then(r => r.json()).then(d => { const _txt = d?.reply || d?.choices?.[0]?.message?.content || ''; state[${JSON.stringify(v)}] = _txt;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = _txt;` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'llm-stream-response': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/ai/stream');
      const pVar = safeIdent(block.params.promptVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'aiStreamText', 'aiStreamText');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: String(state[${JSON.stringify(pVar)}] || '') }) }).then(async r => { const _rd = r.body?.getReader(); if (!_rd) return; const _dec = new TextDecoder(); let _acc = ''; while (true) { const _ch = await _rd.read(); if (_ch.done) break; _acc += _dec.decode(_ch.value, { stream: true }); state[${JSON.stringify(v)}] = _acc;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = _acc;` : ''} } }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'llm-summarize-element': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/ai/summarize');
      const srcSel = block.params.sourceId ? selectorForId(block.params.sourceId) : '';
      const outSel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      if (!srcSel || !outSel) return [`${pad}// AI summarize: select both source and output elements`];
      return [
        `${pad}{`,
        `${pad}  const _src = document.querySelector(${JSON.stringify(srcSel)}); const _out = document.querySelector(${JSON.stringify(outSel)});`,
        `${pad}  if (_src && _out) fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: _src.textContent || '' }) }).then(r => r.json()).then(d => { if (d?.summary) _out.textContent = d.summary; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'llm-translate-text': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/ai/translate');
      const lang = JSON.stringify(block.params.lang || 'es');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      if (!sel) return [`${pad}// AI translate: missing target element`];
      return [
        `${pad}{`,
        `${pad}  const _el = document.querySelector(${JSON.stringify(sel)});`,
        `${pad}  if (_el) fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: ${lang}, text: _el.textContent || '' }) }).then(r => r.json()).then(d => { if (d?.text) _el.textContent = d.text; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'llm-classify-intent': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/ai/classify');
      const pVar = safeIdent(block.params.promptVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'detectedIntent', 'detectedIntent');
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: String(state[${JSON.stringify(pVar)}] || '') }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.intent || 'general'; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'llm-extract-json': {
      const sVar = safeIdent(block.params.sourceVar || 'aiReply', 'aiReply');
      const v = safeIdent(block.params.varName || 'parsedData', 'parsedData');
      return [
        `${pad}{`,
        `${pad}  try { const _m = String(state[${JSON.stringify(sVar)}] || '').match(/\\{[\\s\\S]*\\}|\\[[\\s\\S]*\\]/); state[${JSON.stringify(v)}] = _m ? JSON.parse(_m[0]) : null; } catch { state[${JSON.stringify(v)}] = null; }`,
        `${pad}}`,
      ];
    }
    case 'llm-embeddings-search': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/rag/search');
      const qVar = safeIdent(block.params.queryVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'ragHits', 'ragHits');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint} + '?q=' + encodeURIComponent(String(state[${JSON.stringify(qVar)}] || ''))).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.hits ?? d;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = JSON.stringify(state[${JSON.stringify(v)}]);` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'llm-moderate-input': {
      const sVar = safeIdent(block.params.sourceVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'inputAllowed', 'inputAllowed');
      return [
        `${pad}{`,
        `${pad}  const _txt = String(state[${JSON.stringify(sVar)}] || '').trim();`,
        `${pad}  state[${JSON.stringify(v)}] = _txt.length > 0 && _txt.length <= 4000;`,
        `${pad}}`,
      ];
    }
    case 'llm-prompt-template': {
      const tpl = JSON.stringify(block.params.template || 'Answer clearly: {{input}}');
      const sVar = safeIdent(block.params.sourceVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'formattedPrompt', 'formattedPrompt');
      return [
        `${pad}state[${JSON.stringify(v)}] = ${tpl}.replace('{{input}}', String(state[${JSON.stringify(sVar)}] || ''));`,
      ];
    }
    case 'llm-memory-append': {
      const role = JSON.stringify(block.params.role || 'assistant');
      const tVar = safeIdent(block.params.textVar || 'aiReply', 'aiReply');
      const sel = block.params.feedId ? selectorForId(block.params.feedId) : '';
      return [
        `${pad}{`,
        `${pad}  lists.chatMemory = lists.chatMemory || []; const _txt = String(state[${JSON.stringify(tVar)}] || '');`,
        `${pad}  lists.chatMemory.push({ role: ${role}, text: _txt });`,
        ...(sel ? [`${pad}  const _feed = document.querySelector(${JSON.stringify(sel)}); if (_feed) { const _msg = document.createElement('div'); _msg.dataset.role = ${role}; _msg.textContent = _txt; _feed.appendChild(_msg); }`] : []),
        `${pad}}`,
      ];
    }
    case 'llm-memory-clear': {
      const sel = block.params.feedId ? selectorForId(block.params.feedId) : '';
      return [
        `${pad}{`,
        `${pad}  lists.chatMemory = [];`,
        ...(sel ? [`${pad}  const _feed = document.querySelector(${JSON.stringify(sel)}); if (_feed) _feed.textContent = '';`] : []),
        `${pad}}`,
      ];
    }
    case 'llm-fallback-router': {
      const u1 = JSON.stringify(block.params.primaryUrl || '/api/ai/primary');
      const u2 = JSON.stringify(block.params.fallbackUrl || '/api/ai/backup');
      const pVar = safeIdent(block.params.promptVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'aiReply', 'aiReply');
      return [
        `${pad}{`,
        `${pad}  const _body = JSON.stringify({ prompt: String(state[${JSON.stringify(pVar)}] || '') }); const _opt = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: _body };`,
        `${pad}  fetch(${u1}, _opt).then(r => r.ok ? r.json() : fetch(${u2}, _opt).then(x => x.json())).then(d => { state[${JSON.stringify(v)}] = d?.reply || ''; }).catch(() => {});`,
        `${pad}}`,
      ];
    }

    // Platform Engines
    case 'app-chat-send': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/messaging/whatsapp');
      const tVar = safeIdent(block.params.textVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'msgStatus', 'msgStatus');
      const sel = block.params.feedId ? selectorForId(block.params.feedId) : '';
      return [
        `${pad}{`,
        `${pad}  const _msgTxt = String(state[${JSON.stringify(tVar)}] || '');`,
        ...(sel ? [`${pad}  const _feed = document.querySelector(${JSON.stringify(sel)}); if (_feed && _msgTxt) { const _row = document.createElement('div'); _row.textContent = _msgTxt; _feed.appendChild(_row); }`] : []),
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: _msgTxt }) }).then(r => { state[${JSON.stringify(v)}] = r.ok ? 'sent' : 'failed'; }).catch(() => { state[${JSON.stringify(v)}] = 'failed'; });`,
        `${pad}}`,
      ];
    }
    case 'app-search-autocorrect':
    case 'app-locator-nearest': {
      const inSel = block.params.inputId ? selectorForId(block.params.inputId) : '';
      const listSel = block.params.listId ? selectorForId(block.params.listId) : '';
      if (!listSel) return [`${pad}// filter list: missing list container`];
      return [
        `${pad}{`,
        `${pad}  const _q = String(${inSel ? `document.querySelector(${JSON.stringify(inSel)})?.value ?? ` : ''}state.inputValue || '').trim().toLowerCase();`,
        `${pad}  const _list = document.querySelector(${JSON.stringify(listSel)});`,
        `${pad}  if (_list) Array.from(_list.children).forEach(ch => { ch.style.display = !_q || (ch.textContent || '').toLowerCase().includes(_q) ? '' : 'none'; });`,
        `${pad}}`,
      ];
    }
    case 'app-currency-convert': {
      const amt = Number(block.params.amount || '49') || 0;
      const rate = Number(block.params.rate || '1') || 1;
      const cur = (block.params.currency || 'USD').toUpperCase();
      const sel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      return [
        `${pad}{`,
        `${pad}  localStorage.setItem('kaalon_currency', ${JSON.stringify(cur)}); state.currency = ${JSON.stringify(cur)};`,
        ...(sel ? [`${pad}  const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: ${JSON.stringify(cur)} }).format(${amt * rate});`] : []),
        `${pad}}`,
      ];
    }
    case 'app-language-switch': {
      const lang = (block.params.lang || 'en').toLowerCase();
      const sel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      return [
        `${pad}{`,
        `${pad}  localStorage.setItem('kaalon_lang', ${JSON.stringify(lang)}); document.documentElement.lang = ${JSON.stringify(lang)};`,
        ...(sel ? [`${pad}  const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = ${JSON.stringify(lang.toUpperCase())};`] : []),
        `${pad}}`,
      ];
    }
    case 'app-book-chapter-load': {
      const endpoint = JSON.stringify(block.params.endpoint || '/chapters/ch-1.json');
      const v = safeIdent(block.params.varName || 'chapterData', 'chapterData');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = d?.body || d?.text || JSON.stringify(d);` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'app-book-bookmark-save': {
      const slug = block.params.bookSlug || 'book-1';
      const chapter = JSON.stringify(block.params.chapter || '1');
      const sel = block.params.outputId ? selectorForId(block.params.outputId) : '';
      return [
        `${pad}{`,
        `${pad}  localStorage.setItem(${JSON.stringify(`kl_read_${slug}`)}, ${chapter});`,
        ...(sel ? [`${pad}  const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = 'Chapter ' + ${chapter};`] : []),
        `${pad}}`,
      ];
    }
    case 'app-domain-whois-check': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/domains/check');
      const dVar = safeIdent(block.params.domainVar || 'inputValue', 'inputValue');
      const v = safeIdent(block.params.varName || 'domainStatus', 'domainStatus');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint} + '?domain=' + encodeURIComponent(String(state[${JSON.stringify(dVar)}] || ''))).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.status || (d?.available ? 'Available' : 'Registered');${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = state[${JSON.stringify(v)}];` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'app-builder-add-widget': {
      const tplSel = block.params.templateId ? selectorForId(block.params.templateId) : '';
      const boxSel = block.params.containerId ? selectorForId(block.params.containerId) : '';
      if (!tplSel || !boxSel) return [`${pad}// add widget: select blueprint and canvas container`];
      return [
        `${pad}{`,
        `${pad}  const _tpl = document.querySelector(${JSON.stringify(tplSel)}); const _box = document.querySelector(${JSON.stringify(boxSel)});`,
        `${pad}  if (_tpl && _box) { const _copy = _tpl.cloneNode(true); _copy.hidden = false; _copy.removeAttribute('id'); _box.appendChild(_copy); }`,
        `${pad}}`,
      ];
    }
    case 'app-custom-db-adapter': {
      const endpoint = JSON.stringify(block.params.endpoint || '/api/db/query');
      const action = JSON.stringify(block.params.action || 'listUsers');
      const v = safeIdent(block.params.varName || 'dbRows', 'dbRows');
      const sel = block.params.targetId ? selectorForId(block.params.targetId) : '';
      return [
        `${pad}{`,
        `${pad}  fetch(${endpoint}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: ${action}, payload: state.payload || {} }) }).then(r => r.json()).then(d => { state[${JSON.stringify(v)}] = d?.rows ?? d;${sel ? ` const _el = document.querySelector(${JSON.stringify(sel)}); if (_el) _el.textContent = JSON.stringify(state[${JSON.stringify(v)}]);` : ''} }).catch(() => {});`,
        `${pad}}`,
      ];
    }

    default:
      return null;
  }
}
