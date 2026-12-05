import type { LogicBlockSpec } from '../logicCompiler';
import type { LogicBlock } from '../types';

export interface ExtendedCompileHelpers {
  selectorForId: (id: string) => string;
  safeIdent: (raw: string, fallback?: string) => string;
  compileValueExpr: (raw: string) => string;
}

export const EXTENDED_LOGIC_SPECS: LogicBlockSpec[] = [
  // REST / GraphQL / Webhooks (12)
  {
    kind: 'api-rest-get',
    category: 'Network',
    shape: 'stack',
    label: 'REST GET endpoint',
    description: 'Send an HTTP GET request, parse JSON, and store the response in state or write it to an element.',
    example: 'endpoint: https://api.example.com/v1/status -> varName: statusData',
    defaultParams: { endpoint: 'https://jsonplaceholder.typicode.com/todos/1', varName: 'apiData', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'URL', placeholder: 'https://api.example.com/items', shape: 'wide' },
      { key: 'varName', label: 'Var', placeholder: 'apiData', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'api-rest-post',
    category: 'Network',
    shape: 'stack',
    label: 'REST POST JSON',
    description: 'Send a JSON POST request using current form inputs or a named state payload.',
    example: 'endpoint: /api/leads -> bodyVar: leadPayload',
    defaultParams: { endpoint: '/api/submit', bodyVar: 'payload', varName: 'postResult', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'URL', placeholder: '/api/submit', shape: 'wide' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'postResult', shape: 'rect' },
      { key: 'targetId', label: 'Output', placeholder: 'status label', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'api-rest-put',
    category: 'Network',
    shape: 'stack',
    label: 'REST PUT update',
    description: 'Replace an existing remote resource via HTTP PUT with JSON body.',
    example: 'endpoint: /api/items/1 -> bodyVar: updatedItem',
    defaultParams: { endpoint: '/api/items/1', bodyVar: 'payload', varName: 'putResult' },
    fields: [
      { key: 'endpoint', label: 'URL', placeholder: '/api/items/1', shape: 'wide' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'putResult', shape: 'rect' },
    ],
  },
  {
    kind: 'api-rest-patch',
    category: 'Network',
    shape: 'stack',
    label: 'REST PATCH fields',
    description: 'Apply partial field updates to a remote resource via HTTP PATCH.',
    example: 'endpoint: /api/profile -> bodyVar: profilePatch',
    defaultParams: { endpoint: '/api/profile', bodyVar: 'payload', varName: 'patchResult' },
    fields: [
      { key: 'endpoint', label: 'URL', placeholder: '/api/profile', shape: 'wide' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'patchResult', shape: 'rect' },
    ],
  },
  {
    kind: 'api-rest-delete',
    category: 'Network',
    shape: 'stack',
    label: 'REST DELETE resource',
    description: 'Send an HTTP DELETE request to remove a remote item.',
    example: 'endpoint: /api/items/1',
    defaultParams: { endpoint: '/api/items/1', varName: 'deleteResult' },
    fields: [
      { key: 'endpoint', label: 'URL', placeholder: '/api/items/1', shape: 'wide' },
      { key: 'varName', label: 'Result Var', placeholder: 'deleteResult', shape: 'rect' },
    ],
  },
  {
    kind: 'api-graphql-query',
    category: 'Cloud',
    shape: 'stack',
    label: 'GraphQL query',
    description: 'Post a GraphQL query operation to an endpoint and store response.data.',
    example: 'endpoint: https://example.com/graphql -> query: { viewer { email } }',
    defaultParams: { endpoint: '/graphql', query: '{ items { id name } }', varName: 'gqlData', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'Endpoint', placeholder: '/graphql', shape: 'rect' },
      { key: 'query', label: 'Query', placeholder: '{ viewer { id } }', shape: 'wide' },
      { key: 'varName', label: 'Var', placeholder: 'gqlData', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'api-graphql-mutate',
    category: 'Cloud',
    shape: 'stack',
    label: 'GraphQL mutation',
    description: 'Send a GraphQL mutation with variables serialized from state.',
    example: 'mutation: mutation { createLead(email: $email) { id } }',
    defaultParams: { endpoint: '/graphql', query: 'mutation { ping }', varsVar: 'payload', varName: 'gqlMutation' },
    fields: [
      { key: 'endpoint', label: 'Endpoint', placeholder: '/graphql', shape: 'rect' },
      { key: 'query', label: 'Mutation', placeholder: 'mutation { ... }', shape: 'wide' },
      { key: 'varsVar', label: 'Vars State', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'gqlMutation', shape: 'rect' },
    ],
  },
  {
    kind: 'api-webhook-send',
    category: 'Cloud',
    shape: 'stack',
    label: 'send webhook JSON',
    description: 'Dispatch an outbound webhook payload to any configured JSON endpoint or automation receiver.',
    example: 'url: https://hooks.example.com/services/... -> event: signup',
    defaultParams: { url: '/api/webhook', eventName: 'site.event', varName: 'webhookRes' },
    fields: [
      { key: 'url', label: 'Webhook URL', placeholder: 'https://hooks.example.com/...', shape: 'wide' },
      { key: 'eventName', label: 'Event', placeholder: 'order.paid', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'webhookRes', shape: 'rect' },
    ],
  },
  {
    kind: 'api-sse-subscribe',
    category: 'Network',
    shape: 'stack',
    label: 'subscribe SSE stream',
    description: 'Open an EventSource Server-Sent Events stream and update a target element in real time.',
    example: 'url: /api/events -> target: status badge',
    defaultParams: { url: '/api/events', targetId: '', varName: 'lastEvent' },
    fields: [
      { key: 'url', label: 'Stream URL', placeholder: '/api/events', shape: 'wide' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'varName', label: 'Var', placeholder: 'lastEvent', shape: 'rect' },
    ],
  },
  {
    kind: 'api-set-auth-header',
    category: 'Auth',
    shape: 'stack',
    label: 'set API auth bearer token',
    description: 'Persist an Authorization bearer token in localStorage and state for subsequent API requests.',
    example: 'storageKey: kaalon_api_token -> expr: state.tokenInput',
    defaultParams: { storageKey: 'kaalon_api_token', tokenExpr: 'state.inputValue' },
    fields: [
      { key: 'storageKey', label: 'Key', placeholder: 'kaalon_api_token', shape: 'rect' },
      { key: 'tokenExpr', label: 'Token', placeholder: 'state.inputValue', shape: 'wide' },
    ],
  },
  {
    kind: 'api-poll-endpoint',
    category: 'Network',
    shape: 'stack',
    label: 'poll API on interval',
    description: 'Repeatedly fetch JSON from an endpoint on a fixed millisecond interval and render status text.',
    example: 'endpoint: /api/metrics -> ms: 10000',
    defaultParams: { endpoint: '/api/health', ms: '10000', varName: 'polledData', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'URL', placeholder: '/api/health', shape: 'wide' },
      { key: 'ms', label: 'Interval ms', placeholder: '10000', shape: 'pill' },
      { key: 'varName', label: 'Var', placeholder: 'polledData', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'api-upload-multipart',
    category: 'Network',
    shape: 'stack',
    label: 'upload file FormData',
    description: 'Read a file input element and upload via multipart/form-data POST.',
    example: 'inputId: file input -> endpoint: /api/upload',
    defaultParams: { inputId: '', endpoint: '/api/upload', varName: 'uploadRes' },
    fields: [
      { key: 'inputId', label: 'File Input', placeholder: 'file input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'endpoint', label: 'Endpoint', placeholder: '/api/upload', shape: 'wide' },
      { key: 'varName', label: 'Var', placeholder: 'uploadRes', shape: 'rect' },
    ],
  },

  // Database & SQL / IndexedDB (10)
  {
    kind: 'db-query-endpoint',
    category: 'Database',
    shape: 'stack',
    label: 'DB query table endpoint',
    description: 'Query rows from your backend table endpoint with filter parameters.',
    example: 'table: users -> endpoint: /api/db/users',
    defaultParams: { endpoint: '/api/db/query', table: 'items', filter: '', varName: 'rows', targetId: '' },
    fields: [
      { key: 'endpoint', label: 'API URL', placeholder: '/api/db/query', shape: 'rect' },
      { key: 'table', label: 'Table', placeholder: 'items', shape: 'rect' },
      { key: 'filter', label: 'Filter', placeholder: 'status=active', shape: 'rect' },
      { key: 'varName', label: 'Store Var', placeholder: 'rows', shape: 'rect' },
      { key: 'targetId', label: 'Render Target', placeholder: 'list container', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'db-insert-row',
    category: 'Database',
    shape: 'stack',
    label: 'DB insert row',
    description: 'Insert a record into a remote database API table via POST.',
    example: 'table: orders -> bodyVar: newOrder',
    defaultParams: { endpoint: '/api/db/insert', table: 'items', bodyVar: 'payload', varName: 'insertedRow' },
    fields: [
      { key: 'endpoint', label: 'API URL', placeholder: '/api/db/insert', shape: 'rect' },
      { key: 'table', label: 'Table', placeholder: 'items', shape: 'rect' },
      { key: 'bodyVar', label: 'Row Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'insertedRow', shape: 'rect' },
    ],
  },
  {
    kind: 'db-update-row',
    category: 'Database',
    shape: 'stack',
    label: 'DB update row by ID',
    description: 'Update an existing record matching rowId via HTTP PATCH.',
    example: 'table: orders -> rowId: row_1 -> bodyVar: patchData',
    defaultParams: { endpoint: '/api/db/update', table: 'items', rowId: '1', bodyVar: 'payload' },
    fields: [
      { key: 'endpoint', label: 'API URL', placeholder: '/api/db/update', shape: 'rect' },
      { key: 'table', label: 'Table', placeholder: 'items', shape: 'rect' },
      { key: 'rowId', label: 'ID', placeholder: '1', shape: 'pill' },
      { key: 'bodyVar', label: 'Fields Var', placeholder: 'payload', shape: 'rect' },
    ],
  },
  {
    kind: 'db-delete-row',
    category: 'Database',
    shape: 'stack',
    label: 'DB delete row by ID',
    description: 'Remove a record from a backend table via HTTP DELETE.',
    example: 'table: items -> rowId: 42',
    defaultParams: { endpoint: '/api/db/delete', table: 'items', rowId: '1' },
    fields: [
      { key: 'endpoint', label: 'API URL', placeholder: '/api/db/delete', shape: 'rect' },
      { key: 'table', label: 'Table', placeholder: 'items', shape: 'rect' },
      { key: 'rowId', label: 'ID', placeholder: '1', shape: 'pill' },
    ],
  },
  {
    kind: 'db-paginate-list',
    category: 'Database',
    shape: 'stack',
    label: 'DB paginate records',
    description: 'Fetch a specific page and limit of records and store in a list variable.',
    example: 'page: 1, limit: 20 -> listName: records',
    defaultParams: { endpoint: '/api/db/list', page: '1', limit: '20', listName: 'records' },
    fields: [
      { key: 'endpoint', label: 'API URL', placeholder: '/api/db/list', shape: 'rect' },
      { key: 'page', label: 'Page', placeholder: '1', shape: 'pill' },
      { key: 'limit', label: 'Limit', placeholder: '20', shape: 'pill' },
      { key: 'listName', label: 'List', placeholder: 'records', shape: 'chip', chipPrefix: 'List' },
    ],
  },
  {
    kind: 'db-search-records',
    category: 'Database',
    shape: 'stack',
    label: 'DB search records',
    description: 'Send a search query string (from state.inputValue) to a search API and store matching items.',
    example: 'endpoint: /api/search -> queryVar: inputValue',
    defaultParams: { endpoint: '/api/search', queryVar: 'inputValue', listName: 'results' },
    fields: [
      { key: 'endpoint', label: 'Search URL', placeholder: '/api/search', shape: 'wide' },
      { key: 'queryVar', label: 'Query Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'listName', label: 'Results List', placeholder: 'results', shape: 'chip', chipPrefix: 'List' },
    ],
  },
  {
    kind: 'db-indexeddb-save',
    category: 'Database',
    shape: 'stack',
    label: 'IndexedDB save record',
    description: 'Persist structured data locally in browser IndexedDB for offline-capable apps.',
    example: 'store: cache -> key: profile -> varName: userProfile',
    defaultParams: { dbName: 'kaalon_local', key: 'record_1', varName: 'payload' },
    fields: [
      { key: 'dbName', label: 'DB Name', placeholder: 'kaalon_local', shape: 'rect' },
      { key: 'key', label: 'Key', placeholder: 'record_1', shape: 'rect' },
      { key: 'varName', label: 'Value Var', placeholder: 'payload', shape: 'rect' },
    ],
  },
  {
    kind: 'db-indexeddb-load',
    category: 'Database',
    shape: 'stack',
    label: 'IndexedDB load record',
    description: 'Read a stored object back out of browser IndexedDB into a state variable.',
    example: 'dbName: kaalon_local -> key: record_1 -> varName: cached',
    defaultParams: { dbName: 'kaalon_local', key: 'record_1', varName: 'cached' },
    fields: [
      { key: 'dbName', label: 'DB Name', placeholder: 'kaalon_local', shape: 'rect' },
      { key: 'key', label: 'Key', placeholder: 'record_1', shape: 'rect' },
      { key: 'varName', label: 'Target Var', placeholder: 'cached', shape: 'rect' },
    ],
  },
  {
    kind: 'db-indexeddb-delete',
    category: 'Database',
    shape: 'stack',
    label: 'IndexedDB delete key',
    description: 'Remove an entry from local browser IndexedDB storage.',
    example: 'dbName: kaalon_local -> key: record_1',
    defaultParams: { dbName: 'kaalon_local', key: 'record_1' },
    fields: [
      { key: 'dbName', label: 'DB Name', placeholder: 'kaalon_local', shape: 'rect' },
      { key: 'key', label: 'Key', placeholder: 'record_1', shape: 'rect' },
    ],
  },
  {
    kind: 'db-cache-ttl',
    category: 'Database',
    shape: 'stack',
    label: 'cache API with TTL',
    description: 'Save or reuse a timestamped localStorage JSON cache for N seconds to reduce API calls.',
    example: 'cacheKey: catalog_cache -> ttlSec: 300 -> varName: apiData',
    defaultParams: { cacheKey: 'kaalon_cache', ttlSec: '300', varName: 'apiData' },
    fields: [
      { key: 'cacheKey', label: 'Key', placeholder: 'kaalon_cache', shape: 'rect' },
      { key: 'ttlSec', label: 'TTL sec', placeholder: '300', shape: 'pill' },
      { key: 'varName', label: 'Var', placeholder: 'apiData', shape: 'rect' },
    ],
  },

  // Supabase (8)
  {
    kind: 'supabase-init',
    category: 'Database',
    shape: 'stack',
    label: 'Supabase connect project',
    description: 'Configure your Supabase project URL and public anon key in runtime state.',
    example: 'url: https://xyz.supabase.co -> anonKey: sb_publishable_...',
    defaultParams: { url: 'https://YOUR_PROJECT.supabase.co', anonKey: 'YOUR_SUPABASE_ANON_KEY' },
    fields: [
      { key: 'url', label: 'Project URL', placeholder: 'https://xyz.supabase.co', shape: 'wide' },
      { key: 'anonKey', label: 'Anon Key', placeholder: 'sb_publishable_...', shape: 'wide' },
    ],
  },
  {
    kind: 'supabase-select',
    category: 'Database',
    shape: 'stack',
    label: 'Supabase select rows',
    description: 'Query rows via Supabase PostgREST (/rest/v1/table?select=...) and store in a list.',
    example: 'table: products -> select: id,name,price -> listName: products',
    defaultParams: { table: 'items', select: '*', filter: 'limit=20', listName: 'supaRows', targetId: '' },
    fields: [
      { key: 'table', label: 'Table', placeholder: 'items', shape: 'rect' },
      { key: 'select', label: 'Select', placeholder: '*', shape: 'rect' },
      { key: 'filter', label: 'Query', placeholder: 'limit=20', shape: 'rect' },
      { key: 'listName', label: 'List', placeholder: 'supaRows', shape: 'chip', chipPrefix: 'List' },
      { key: 'targetId', label: 'Output', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'supabase-insert',
    category: 'Database',
    shape: 'stack',
    label: 'Supabase insert row',
    description: 'Insert a new row into a Supabase table via REST with Prefer: return=representation.',
    example: 'table: leads -> bodyVar: leadForm',
    defaultParams: { table: 'leads', bodyVar: 'payload', varName: 'supaInserted' },
    fields: [
      { key: 'table', label: 'Table', placeholder: 'leads', shape: 'rect' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'supaInserted', shape: 'rect' },
    ],
  },
  {
    kind: 'supabase-update',
    category: 'Database',
    shape: 'stack',
    label: 'Supabase update rows',
    description: 'Patch matching Supabase rows using PostgREST filter syntax (e.g. id=eq.1).',
    example: 'table: tasks -> match: id=eq.1 -> bodyVar: taskPatch',
    defaultParams: { table: 'tasks', match: 'id=eq.1', bodyVar: 'payload' },
    fields: [
      { key: 'table', label: 'Table', placeholder: 'tasks', shape: 'rect' },
      { key: 'match', label: 'Match', placeholder: 'id=eq.1', shape: 'rect' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
    ],
  },
  {
    kind: 'supabase-delete',
    category: 'Database',
    shape: 'stack',
    label: 'Supabase delete rows',
    description: 'Delete rows matching a PostgREST filter from a Supabase table.',
    example: 'table: tasks -> match: id=eq.1',
    defaultParams: { table: 'tasks', match: 'id=eq.1' },
    fields: [
      { key: 'table', label: 'Table', placeholder: 'tasks', shape: 'rect' },
      { key: 'match', label: 'Match', placeholder: 'id=eq.1', shape: 'rect' },
    ],
  },
  {
    kind: 'supabase-auth-signin',
    category: 'Auth',
    shape: 'stack',
    label: 'Supabase sign in password',
    description: 'Authenticate via Supabase GoTrue /auth/v1/token?grant_type=password and store session token.',
    example: 'emailInputId: email -> passwordInputId: password',
    defaultParams: { emailInputId: '', passwordInputId: '', redirectUrl: 'dashboard.html' },
    fields: [
      { key: 'emailInputId', label: 'Email', placeholder: 'email input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'passwordInputId', label: 'Password', placeholder: 'password input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'redirectUrl', label: 'Redirect', placeholder: 'dashboard.html', shape: 'rect' },
    ],
  },
  {
    kind: 'supabase-auth-signup',
    category: 'Auth',
    shape: 'stack',
    label: 'Supabase sign up user',
    description: 'Register a new user account via Supabase GoTrue /auth/v1/signup.',
    example: 'emailInputId: email -> passwordInputId: password',
    defaultParams: { emailInputId: '', passwordInputId: '' },
    fields: [
      { key: 'emailInputId', label: 'Email', placeholder: 'email input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'passwordInputId', label: 'Password', placeholder: 'password input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
    ],
  },
  {
    kind: 'supabase-storage-upload',
    category: 'Cloud',
    shape: 'stack',
    label: 'Supabase upload to bucket',
    description: 'Upload a selected file into a Supabase Storage bucket path.',
    example: 'bucket: avatars -> path: user-1.png',
    defaultParams: { bucket: 'uploads', path: 'asset.png', inputId: '' },
    fields: [
      { key: 'bucket', label: 'Bucket', placeholder: 'uploads', shape: 'rect' },
      { key: 'path', label: 'Path', placeholder: 'asset.png', shape: 'rect' },
      { key: 'inputId', label: 'File Input', placeholder: 'file input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
    ],
  },

  // Firebase (8)
  {
    kind: 'firebase-init',
    category: 'Cloud',
    shape: 'stack',
    label: 'Firebase connect project',
    description: 'Store your Firebase Project ID and Web API Key in state for Firestore and Auth REST calls.',
    example: 'projectId: my-app-123 -> apiKey: AIza...',
    defaultParams: { projectId: 'YOUR_FIREBASE_PROJECT_ID', apiKey: 'YOUR_FIREBASE_API_KEY' },
    fields: [
      { key: 'projectId', label: 'Project ID', placeholder: 'my-app-123', shape: 'rect' },
      { key: 'apiKey', label: 'API Key', placeholder: 'Web API key', shape: 'wide' },
    ],
  },
  {
    kind: 'firebase-firestore-get',
    category: 'Database',
    shape: 'stack',
    label: 'Firestore get document',
    description: 'Fetch a Cloud Firestore document over REST API v1 and store parsed JSON in state.',
    example: 'collection: posts -> docId: welcome',
    defaultParams: { collection: 'posts', docId: 'welcome', varName: 'fbDoc', targetId: '' },
    fields: [
      { key: 'collection', label: 'Collection', placeholder: 'posts', shape: 'rect' },
      { key: 'docId', label: 'Doc ID', placeholder: 'welcome', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'fbDoc', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'firebase-firestore-set',
    category: 'Database',
    shape: 'stack',
    label: 'Firestore write document',
    description: 'Create or patch a Cloud Firestore document using state payload values.',
    example: 'collection: messages -> docId: msg-1 -> bodyVar: payload',
    defaultParams: { collection: 'messages', docId: 'item-1', bodyVar: 'payload' },
    fields: [
      { key: 'collection', label: 'Collection', placeholder: 'messages', shape: 'rect' },
      { key: 'docId', label: 'Doc ID', placeholder: 'item-1', shape: 'rect' },
      { key: 'bodyVar', label: 'Data Var', placeholder: 'payload', shape: 'rect' },
    ],
  },
  {
    kind: 'firebase-firestore-query',
    category: 'Database',
    shape: 'stack',
    label: 'Firestore list collection',
    description: 'List documents in a Cloud Firestore collection and store them in a list variable.',
    example: 'collection: products -> listName: docs',
    defaultParams: { collection: 'products', pageSize: '25', listName: 'fbList' },
    fields: [
      { key: 'collection', label: 'Collection', placeholder: 'products', shape: 'rect' },
      { key: 'pageSize', label: 'Limit', placeholder: '25', shape: 'pill' },
      { key: 'listName', label: 'List', placeholder: 'fbList', shape: 'chip', chipPrefix: 'List' },
    ],
  },
  {
    kind: 'firebase-rtdb-read',
    category: 'Database',
    shape: 'stack',
    label: 'Firebase RTDB read JSON',
    description: 'Read a JSON path from Firebase Realtime Database (.json REST endpoint).',
    example: 'dbUrl: https://app.firebaseio.com -> path: metrics/visitors',
    defaultParams: { dbUrl: 'https://YOUR_DB.firebaseio.com', path: 'metrics', varName: 'rtdbVal', targetId: '' },
    fields: [
      { key: 'dbUrl', label: 'RTDB URL', placeholder: 'https://app.firebaseio.com', shape: 'wide' },
      { key: 'path', label: 'Path', placeholder: 'metrics', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'rtdbVal', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'firebase-rtdb-write',
    category: 'Database',
    shape: 'stack',
    label: 'Firebase RTDB write JSON',
    description: 'Write JSON state payload to a Firebase Realtime Database path via PUT.',
    example: 'dbUrl: https://app.firebaseio.com -> path: status',
    defaultParams: { dbUrl: 'https://YOUR_DB.firebaseio.com', path: 'status', bodyVar: 'payload' },
    fields: [
      { key: 'dbUrl', label: 'RTDB URL', placeholder: 'https://app.firebaseio.com', shape: 'wide' },
      { key: 'path', label: 'Path', placeholder: 'status', shape: 'rect' },
      { key: 'bodyVar', label: 'Data Var', placeholder: 'payload', shape: 'rect' },
    ],
  },
  {
    kind: 'firebase-auth-signin',
    category: 'Auth',
    shape: 'stack',
    label: 'Firebase sign in email',
    description: 'Authenticate a user against Firebase Identity Toolkit signInWithPassword REST API.',
    example: 'emailInputId: email -> passwordInputId: password',
    defaultParams: { emailInputId: '', passwordInputId: '', redirectUrl: 'dashboard.html' },
    fields: [
      { key: 'emailInputId', label: 'Email', placeholder: 'email input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'passwordInputId', label: 'Password', placeholder: 'password input', shape: 'chip', chipPrefix: 'Input', isTarget: true },
      { key: 'redirectUrl', label: 'Redirect', placeholder: 'dashboard.html', shape: 'rect' },
    ],
  },
  {
    kind: 'firebase-analytics-log',
    category: 'Cloud',
    shape: 'stack',
    label: 'log analytics metric',
    description: 'Dispatch a structured analytics event to window.gtag or your configured collector.',
    example: 'eventName: checkout_started -> param: plan=pro',
    defaultParams: { eventName: 'cta_click', detail: 'hero' },
    fields: [
      { key: 'eventName', label: 'Event', placeholder: 'cta_click', shape: 'rect' },
      { key: 'detail', label: 'Label', placeholder: 'hero', shape: 'rect' },
    ],
  },

  // Backend Framework Connectors (7)
  {
    kind: 'backend-php-call',
    category: 'Cloud',
    shape: 'stack',
    label: 'call PHP handler',
    description: 'Submit JSON or FormData to a PHP script endpoint (e.g. /api/contact.php).',
    example: 'scriptUrl: /api/handler.php -> formId: contact form',
    defaultParams: { scriptUrl: '/api/handler.php', formId: '', varName: 'phpRes', targetId: '' },
    fields: [
      { key: 'scriptUrl', label: 'PHP URL', placeholder: '/api/handler.php', shape: 'rect' },
      { key: 'formId', label: 'Form', placeholder: 'form element', shape: 'chip', chipPrefix: 'Form', isTarget: true },
      { key: 'varName', label: 'Var', placeholder: 'phpRes', shape: 'rect' },
      { key: 'targetId', label: 'Output', placeholder: 'result element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'backend-laravel-action',
    category: 'Cloud',
    shape: 'stack',
    label: 'call Laravel API route',
    description: 'Send a CSRF-aware JSON request to a Laravel controller route (/api/... or /action).',
    example: 'route: /api/orders -> method: POST',
    defaultParams: { route: '/api/action', method: 'POST', bodyVar: 'payload', varName: 'laravelRes' },
    fields: [
      { key: 'method', label: 'Method', placeholder: 'POST', shape: 'pill' },
      { key: 'route', label: 'Route', placeholder: '/api/action', shape: 'wide' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'laravelRes', shape: 'rect' },
    ],
  },
  {
    kind: 'backend-laravel-csrf',
    category: 'Auth',
    shape: 'stack',
    label: 'sync Laravel / Rails CSRF',
    description: 'Read meta[name="csrf-token"] from the exported template and store in state.csrfToken.',
    example: 'Reads CSRF meta tag into state.csrfToken',
    defaultParams: { metaName: 'csrf-token' },
    fields: [{ key: 'metaName', label: 'Meta Tag', placeholder: 'csrf-token', shape: 'rect' }],
  },
  {
    kind: 'backend-ruby-rails-call',
    category: 'Cloud',
    shape: 'stack',
    label: 'call Ruby / Rails route',
    description: 'Send a JSON request with X-CSRF-Token header to a Ruby on Rails or Sinatra route.',
    example: 'route: /api/posts.json -> method: POST',
    defaultParams: { method: 'POST', route: '/api/records', bodyVar: 'payload', varName: 'railsRes' },
    fields: [
      { key: 'method', label: 'Method', placeholder: 'POST', shape: 'pill' },
      { key: 'route', label: 'Route', placeholder: '/api/records', shape: 'wide' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'railsRes', shape: 'rect' },
    ],
  },
  {
    kind: 'backend-fastapi-call',
    category: 'Cloud',
    shape: 'stack',
    label: 'call FastAPI / Python route',
    description: 'Send a JSON request to a Python FastAPI / Flask endpoint and save typed JSON result.',
    example: 'route: /api/v1/infer -> varName: pyRes',
    defaultParams: { method: 'POST', route: '/api/v1/submit', bodyVar: 'payload', varName: 'pyRes' },
    fields: [
      { key: 'method', label: 'Method', placeholder: 'POST', shape: 'pill' },
      { key: 'route', label: 'Route', placeholder: '/api/v1/submit', shape: 'wide' },
      { key: 'bodyVar', label: 'Body Var', placeholder: 'payload', shape: 'rect' },
      { key: 'varName', label: 'Result Var', placeholder: 'pyRes', shape: 'rect' },
    ],
  },
  {
    kind: 'backend-stripe-checkout',
    category: 'Commerce',
    shape: 'stack',
    label: 'create hosted checkout session',
    description: 'POST a priceId to your backend checkout route and redirect to the returned hosted checkout URL.',
    example: 'endpoint: /api/checkout -> priceId: price_123',
    defaultParams: { endpoint: '/api/checkout', priceId: 'price_starter' },
    fields: [
      { key: 'endpoint', label: 'Server Route', placeholder: '/api/checkout', shape: 'rect' },
      { key: 'priceId', label: 'Price ID', placeholder: 'price_starter', shape: 'rect' },
    ],
  },
  {
    kind: 'backend-resend-email',
    category: 'Cloud',
    shape: 'stack',
    label: 'send transactional email API',
    description: 'POST email recipient, subject, and message to your backend email relay route.',
    example: 'endpoint: /api/mail -> subject: Order Confirmed',
    defaultParams: { endpoint: '/api/mail', subject: 'Contact Inquiry', formId: '' },
    fields: [
      { key: 'endpoint', label: 'Mail Route', placeholder: '/api/mail', shape: 'rect' },
      { key: 'subject', label: 'Subject', placeholder: 'Contact Inquiry', shape: 'rect' },
      { key: 'formId', label: 'Form', placeholder: 'email form', shape: 'chip', chipPrefix: 'Form', isTarget: true },
    ],
  },

  // Data, JSON & Templates (8)
  {
    kind: 'data-json-parse',
    category: 'Data',
    shape: 'stack',
    label: 'parse JSON variable',
    description: 'Safely parse a JSON string from a state variable into an object.',
    example: 'sourceVar: apiResponse -> destVar: parsedObj',
    defaultParams: { sourceVar: 'apiResponse', destVar: 'parsed' },
    fields: [
      { key: 'sourceVar', label: 'Source', placeholder: 'apiResponse', shape: 'rect' },
      { key: 'destVar', label: 'Save As', placeholder: 'parsed', shape: 'rect' },
    ],
  },
  {
    kind: 'data-json-stringify',
    category: 'Data',
    shape: 'stack',
    label: 'stringify JSON to text',
    description: 'Format a JavaScript object or list in state as indented JSON and render into an element.',
    example: 'sourceVar: apiData -> targetId: code preview',
    defaultParams: { sourceVar: 'apiData', targetId: '', destVar: 'jsonText' },
    fields: [
      { key: 'sourceVar', label: 'Var', placeholder: 'apiData', shape: 'rect' },
      { key: 'destVar', label: 'Save Text', placeholder: 'jsonText', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'data-json-path',
    category: 'Data',
    shape: 'stack',
    label: 'extract JSON path',
    description: 'Read nested properties using dot path syntax (e.g. data.user.email) and save or render.',
    example: 'sourceVar: apiData -> path: user.name -> targetId: heading',
    defaultParams: { sourceVar: 'apiData', path: 'title', destVar: 'extracted', targetId: '' },
    fields: [
      { key: 'sourceVar', label: 'Source', placeholder: 'apiData', shape: 'rect' },
      { key: 'path', label: 'Path', placeholder: 'data.user.name', shape: 'rect' },
      { key: 'destVar', label: 'Var', placeholder: 'extracted', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'data-template-render',
    category: 'Data',
    shape: 'stack',
    label: 'render template string',
    description: 'Replace {{var}} placeholders with state values safely into an element textContent.',
    example: 'template: Hello {{userName}} -> targetId: greeting',
    defaultParams: { template: 'Loaded: {{apiData}}', targetId: '' },
    fields: [
      { key: 'template', label: 'Template', placeholder: 'Hello {{name}}', shape: 'wide' },
      { key: 'targetId', label: 'Target', placeholder: 'output element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'data-string-format',
    category: 'Data',
    shape: 'stack',
    label: 'format text case',
    description: 'Normalize a state string (upper, lower, trim, slug) and save back to state.',
    example: 'mode: trim-lower -> varName: inputValue',
    defaultParams: { varName: 'inputValue', mode: 'trim' },
    fields: [
      { key: 'varName', label: 'Var', placeholder: 'inputValue', shape: 'rect' },
      { key: 'mode', label: 'Mode', placeholder: 'trim | upper | lower | slug', shape: 'rect' },
    ],
  },
  {
    kind: 'data-array-sort',
    category: 'List',
    shape: 'stack',
    label: 'sort list items',
    description: 'Sort a named list in ascending (asc) or descending (desc) order.',
    example: 'listName: records -> order: asc',
    defaultParams: { listName: 'records', order: 'asc' },
    fields: [
      { key: 'listName', label: 'List', placeholder: 'records', shape: 'chip', chipPrefix: 'List' },
      { key: 'order', label: 'Order', placeholder: 'asc | desc', shape: 'pill' },
    ],
  },
  {
    kind: 'data-array-map-render',
    category: 'Data',
    shape: 'stack',
    label: 'render list into container',
    description: 'Safely create DOM rows inside a container element for every item in a list variable.',
    example: 'listName: records -> field: name -> targetId: table body',
    defaultParams: { listName: 'records', field: 'name', targetId: '' },
    fields: [
      { key: 'listName', label: 'List', placeholder: 'records', shape: 'chip', chipPrefix: 'List' },
      { key: 'field', label: 'Field', placeholder: 'name', shape: 'rect' },
      { key: 'targetId', label: 'Container', placeholder: 'container', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'data-csv-export',
    category: 'Data',
    shape: 'stack',
    label: 'export list as CSV',
    description: 'Download any list in memory as a clean RFC-4180 CSV spreadsheet file.',
    example: 'listName: records -> filename: export.csv',
    defaultParams: { listName: 'records', filename: 'kaalon-export.csv' },
    fields: [
      { key: 'listName', label: 'List', placeholder: 'records', shape: 'chip', chipPrefix: 'List' },
      { key: 'filename', label: 'File', placeholder: 'kaalon-export.csv', shape: 'rect' },
    ],
  },

  // Date, Device & Browser (8)
  {
    kind: 'date-format-now',
    category: 'Device',
    shape: 'stack',
    label: 'write formatted timestamp',
    description: 'Write the current localized date/time string to state and an optional element.',
    example: 'varName: today -> targetId: timestamp span',
    defaultParams: { varName: 'nowLabel', targetId: '' },
    fields: [
      { key: 'varName', label: 'Var', placeholder: 'nowLabel', shape: 'rect' },
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'date-countdown-start',
    category: 'Device',
    shape: 'stack',
    label: 'start countdown timer',
    description: 'Start a live 1-second countdown for N seconds targeting a text element.',
    example: 'seconds: 60 -> targetId: countdown badge',
    defaultParams: { seconds: '60', targetId: '' },
    fields: [
      { key: 'seconds', label: 'Seconds', placeholder: '60', shape: 'pill' },
      { key: 'targetId', label: 'Target', placeholder: 'timer badge', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'device-geolocation',
    category: 'Device',
    shape: 'stack',
    label: 'request visitor coordinates',
    description: 'Request browser Geolocation coordinates with explicit user permission prompt.',
    example: 'Stores state.geoLat and state.geoLng',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Output', placeholder: 'location label', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'device-online-check',
    category: 'Device',
    shape: 'stack',
    label: 'check network status',
    description: 'Check navigator.onLine and reflect Online or Offline status on a target element.',
    example: 'targetId: status chip',
    defaultParams: { varName: 'isOnline', targetId: '' },
    fields: [
      { key: 'varName', label: 'Var', placeholder: 'isOnline', shape: 'rect' },
      { key: 'targetId', label: 'Status El', placeholder: 'status chip', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'device-notification',
    category: 'Device',
    shape: 'stack',
    label: 'show browser notification',
    description: 'Request Notification permission if needed and display a desktop browser notification.',
    example: 'title: Build Complete -> body: Site updated',
    defaultParams: { title: 'Notice', body: 'Action completed.' },
    fields: [
      { key: 'title', label: 'Title', placeholder: 'Notice', shape: 'rect' },
      { key: 'body', label: 'Body', placeholder: 'Message text', shape: 'wide' },
    ],
  },
  {
    kind: 'device-download-file',
    category: 'Device',
    shape: 'stack',
    label: 'download state as text file',
    description: 'Generate and download a text/JSON Blob directly in the browser.',
    example: 'varName: jsonText -> filename: config.json',
    defaultParams: { varName: 'apiData', filename: 'output.json' },
    fields: [
      { key: 'varName', label: 'Source Var', placeholder: 'apiData', shape: 'rect' },
      { key: 'filename', label: 'File', placeholder: 'output.json', shape: 'rect' },
    ],
  },
  {
    kind: 'device-print-page',
    category: 'Device',
    shape: 'stack',
    label: 'print / export PDF dialog',
    description: 'Trigger window.print() so visitors can print or save an invoice or report as PDF.',
    example: 'Triggers browser print sheet',
    defaultParams: {},
    fields: [],
  },
  {
    kind: 'device-fullscreen-toggle',
    category: 'Device',
    shape: 'stack',
    label: 'toggle fullscreen stage',
    description: 'Toggle browser Fullscreen API on a target element or document root.',
    example: 'targetId: video stage',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Target', placeholder: 'element or blank', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },

  // Analytics & Storage (6)
  {
    kind: 'analytics-track-event',
    category: 'Variable',
    shape: 'stack',
    label: 'track custom metric',
    description: 'Increment a local analytics counter and dispatch an optional /api/track beacon.',
    example: 'eventName: plan_selected -> endpoint: /api/track',
    defaultParams: { eventName: 'action_triggered', endpoint: '' },
    fields: [
      { key: 'eventName', label: 'Event', placeholder: 'plan_selected', shape: 'rect' },
      { key: 'endpoint', label: 'Beacon URL', placeholder: 'optional /api/track', shape: 'wide' },
    ],
  },
  {
    kind: 'analytics-page-view',
    category: 'Variable',
    shape: 'stack',
    label: 'record page view count',
    description: 'Increment a local view count in state and display it in a counter element.',
    example: 'targetId: views readout',
    defaultParams: { storageKey: 'kaalon_views', targetId: '' },
    fields: [
      { key: 'storageKey', label: 'Key', placeholder: 'kaalon_views', shape: 'rect' },
      { key: 'targetId', label: 'Counter El', placeholder: 'counter element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'storage-cookie-set',
    category: 'Auth',
    shape: 'stack',
    label: 'set SameSite cookie',
    description: 'Write a SameSite=Lax browser cookie with configurable max-age days.',
    example: 'name: locale -> value: en-US -> days: 30',
    defaultParams: { name: 'kaalon_pref', value: 'enabled', days: '30' },
    fields: [
      { key: 'name', label: 'Name', placeholder: 'kaalon_pref', shape: 'rect' },
      { key: 'value', label: 'Value', placeholder: 'enabled', shape: 'rect' },
      { key: 'days', label: 'Days', placeholder: '30', shape: 'pill' },
    ],
  },
  {
    kind: 'storage-cookie-get',
    category: 'Auth',
    shape: 'stack',
    label: 'read cookie into var',
    description: 'Read a named browser cookie value into state.',
    example: 'name: kaalon_pref -> varName: savedPref',
    defaultParams: { name: 'kaalon_pref', varName: 'cookieVal' },
    fields: [
      { key: 'name', label: 'Name', placeholder: 'kaalon_pref', shape: 'rect' },
      { key: 'varName', label: 'Save Var', placeholder: 'cookieVal', shape: 'rect' },
    ],
  },
  {
    kind: 'storage-session-save',
    category: 'Variable',
    shape: 'stack',
    label: 'save sessionStorage value',
    description: 'Save a value scoped to the current browser tab via sessionStorage.',
    example: 'key: draft_step -> expr: state.step',
    defaultParams: { key: 'kaalon_tab', expr: 'state.inputValue' },
    fields: [
      { key: 'key', label: 'Key', placeholder: 'kaalon_tab', shape: 'rect' },
      { key: 'expr', label: 'Value', placeholder: 'state.inputValue', shape: 'wide' },
    ],
  },
  {
    kind: 'storage-session-load',
    category: 'Variable',
    shape: 'stack',
    label: 'load sessionStorage value',
    description: 'Restore a sessionStorage key back into a named state variable.',
    example: 'key: kaalon_tab -> varName: tabVal',
    defaultParams: { key: 'kaalon_tab', varName: 'tabVal' },
    fields: [
      { key: 'key', label: 'Key', placeholder: 'kaalon_tab', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'tabVal', shape: 'rect' },
    ],
  },
  // Editorial, Forum, Wattpad & UI Chrome (6)
  {
    kind: 'editorial-clap-increment',
    category: 'Platform',
    shape: 'stack',
    label: 'increment editorial clap (+1..50)',
    description: 'Increment an editorial applause counter persisted in localStorage with a 50-clap cap.',
    example: 'storageKey: folio_claps -> maxClaps: 50',
    defaultParams: { storageKey: 'folio_claps', maxClaps: '50', targetId: '' },
    fields: [
      { key: 'storageKey', label: 'Key', placeholder: 'folio_claps', shape: 'rect' },
      { key: 'maxClaps', label: 'Max', placeholder: '50', shape: 'pill' },
      { key: 'targetId', label: 'Counter', placeholder: 'count element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'forum-upvote-toggle',
    category: 'Platform',
    shape: 'stack',
    label: 'toggle forum upvote',
    description: 'Toggle upvote state on a discussion thread and update the persisted vote count.',
    example: 'threadKey: thr_1 -> targetId: vote_count',
    defaultParams: { threadKey: 'thr_default', targetId: '' },
    fields: [
      { key: 'threadKey', label: 'Thread Key', placeholder: 'thr_default', shape: 'rect' },
      { key: 'targetId', label: 'Badge', placeholder: 'vote badge', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'wattpad-chapter-switch',
    category: 'Platform',
    shape: 'stack',
    label: 'switch serialized chapter',
    description: 'Load and render a serialized book chapter into target title and prose elements.',
    example: 'chapterIndex: 1 -> targetId: chapter_body',
    defaultParams: { bookKey: 'harbor-lights', chapterIndex: '1', targetId: '' },
    fields: [
      { key: 'bookKey', label: 'Book Slug', placeholder: 'harbor-lights', shape: 'rect' },
      { key: 'chapterIndex', label: 'Chapter #', placeholder: '1', shape: 'pill' },
      { key: 'targetId', label: 'Body', placeholder: 'chapter body', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'ui-show-custom-toast',
    category: 'View',
    shape: 'stack',
    label: 'show custom chrome toast',
    description: 'Trigger the site custom-styled toast notification (styled in Site Suite -> UI Chrome).',
    example: 'message: Saved to reading list',
    defaultParams: { message: 'Saved to reading list' },
    fields: [
      { key: 'message', label: 'Message', placeholder: 'Saved to reading list', shape: 'wide' },
    ],
  },
  {
    kind: 'ui-open-custom-dialog',
    category: 'View',
    shape: 'stack',
    label: 'open/close custom dialog',
    description: 'Open or close a Kaalon Custom Dialog modal overlay by element ID.',
    example: 'action: open -> targetId: dialog_el',
    defaultParams: { action: 'open', targetId: '' },
    fields: [
      { key: 'action', label: 'Action', placeholder: 'open / close', shape: 'pill' },
      { key: 'targetId', label: 'Dialog', placeholder: 'dialog element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'db-mock-collection-query',
    category: 'Database',
    shape: 'stack',
    label: 'query connected DB or mock data',
    description: 'Fetch rows from a connected REST/DB endpoint and fall back to window.__KAALON_CMS__ or data/<slug>.json.',
    example: 'slug: stories -> endpoint: /api/stories -> varName: storiesList',
    defaultParams: { slug: 'stories', endpoint: '', varName: 'collectionRows', targetId: '' },
    fields: [
      { key: 'slug', label: 'Collection', placeholder: 'stories', shape: 'rect' },
      { key: 'endpoint', label: 'DB Endpoint', placeholder: 'optional live API URL', shape: 'wide' },
      { key: 'varName', label: 'Save Var', placeholder: 'collectionRows', shape: 'rect' },
      { key: 'targetId', label: 'Mount', placeholder: 'list container', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
];

export function compileExtendedLogicBlock(
  block: LogicBlock,
  pad: string,
  h: ExtendedCompileHelpers
): string[] | null {
  const p = block.params;
  const outSel = p.targetId ? JSON.stringify(h.selectorForId(p.targetId)) : null;
  const setTargetCode = outSel
    ? `const _el = document.querySelector(${outSel}); if (_el) _el.textContent = typeof _val === 'string' ? _val : JSON.stringify(_val);`
    : '';

  switch (block.kind) {
    case 'api-rest-get': {
      const url = p.endpoint || '/api/data';
      const vName = h.safeIdent(p.varName || 'apiData', 'apiData');
      return [
        `${pad}fetch(${JSON.stringify(url)}, { headers: state.authHeaders || {} }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {});`,
      ];
    }
    case 'api-rest-post':
    case 'api-rest-put':
    case 'api-rest-patch': {
      const method =
        block.kind === 'api-rest-put' ? 'PUT' : block.kind === 'api-rest-patch' ? 'PATCH' : 'POST';
      const url = p.endpoint || '/api/submit';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      const vName = h.safeIdent(p.varName || 'apiResult', 'apiResult');
      return [
        `${pad}fetch(${JSON.stringify(url)}, { method: ${JSON.stringify(method)}, headers: { 'Content-Type': 'application/json', ...(state.authHeaders || {}) }, body: JSON.stringify(state[${JSON.stringify(bodyVar)}] ?? { value: state.inputValue ?? '' }) }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {});`,
      ];
    }
    case 'api-rest-delete': {
      const url = p.endpoint || '/api/items/1';
      const vName = h.safeIdent(p.varName || 'deleteResult', 'deleteResult');
      return [
        `${pad}fetch(${JSON.stringify(url)}, { method: 'DELETE', headers: state.authHeaders || {} }).then((r) => ({ ok: r.ok, status: r.status })).then((_val) => { state[${JSON.stringify(vName)}] = _val; }).catch(() => {});`,
      ];
    }
    case 'api-graphql-query':
    case 'api-graphql-mutate': {
      const url = p.endpoint || '/graphql';
      const q = p.query || '{ __typename }';
      const varsVar = h.safeIdent(p.varsVar || 'payload', 'payload');
      const vName = h.safeIdent(p.varName || 'gqlData', 'gqlData');
      const varsExpr = block.kind === 'api-graphql-mutate' ? `state[${JSON.stringify(varsVar)}] ?? {}` : '{}';
      return [
        `${pad}fetch(${JSON.stringify(url)}, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(state.authHeaders || {}) }, body: JSON.stringify({ query: ${JSON.stringify(q)}, variables: ${varsExpr} }) }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val?.data ?? _val; ${setTargetCode} }).catch(() => {});`,
      ];
    }
    case 'api-webhook-send': {
      const url = p.url || '/api/webhook';
      const evName = p.eventName || 'site.event';
      const vName = h.safeIdent(p.varName || 'webhookRes', 'webhookRes');
      return [
        `${pad}fetch(${JSON.stringify(url)}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: ${JSON.stringify(evName)}, value: state.inputValue ?? '', state }) }).then((r) => ({ ok: r.ok, status: r.status })).then((_val) => { state[${JSON.stringify(vName)}] = _val; }).catch(() => {});`,
      ];
    }
    case 'api-sse-subscribe': {
      const url = p.url || '/api/events';
      const vName = h.safeIdent(p.varName || 'lastEvent', 'lastEvent');
      return [
        `${pad}try { const _es = new EventSource(${JSON.stringify(url)}); _es.onmessage = (ev) => { const _val = ev.data; state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }; } catch {}`,
      ];
    }
    case 'api-set-auth-header': {
      const key = p.storageKey || 'kaalon_api_token';
      const expr = h.compileValueExpr(p.tokenExpr || 'state.inputValue');
      return [
        `${pad}const _tk = String(${expr} ?? '');`,
        `${pad}try { localStorage.setItem(${JSON.stringify(key)}, _tk); } catch {}`,
        `${pad}state.authHeaders = { ...(state.authHeaders || {}), Authorization: _tk ? 'Bearer ' + _tk : '' };`,
      ];
    }
    case 'api-poll-endpoint': {
      const url = p.endpoint || '/api/health';
      const ms = Math.max(500, Math.min(300_000, Math.floor(Number(p.ms ?? '10000') || 10000)));
      const vName = h.safeIdent(p.varName || 'polledData', 'polledData');
      return [
        `${pad}setInterval(() => { fetch(${JSON.stringify(url)}).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {}); }, ${ms});`,
      ];
    }
    case 'api-upload-multipart': {
      const inSel = p.inputId ? JSON.stringify(h.selectorForId(p.inputId)) : null;
      const url = p.endpoint || '/api/upload';
      const vName = h.safeIdent(p.varName || 'uploadRes', 'uploadRes');
      return [
        `${pad}const _fInput = ${inSel ? `document.querySelector(${inSel})` : 'null'};`,
        `${pad}if (_fInput?.files?.[0]) { const _fd = new FormData(); _fd.append('file', _fInput.files[0]); fetch(${JSON.stringify(url)}, { method: 'POST', body: _fd }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; }).catch(() => {}); }`,
      ];
    }
    case 'db-query-endpoint': {
      const ep = p.endpoint || '/api/db/query';
      const tbl = p.table || 'items';
      const flt = p.filter || '';
      const vName = h.safeIdent(p.varName || 'rows', 'rows');
      return [
        `${pad}fetch(${JSON.stringify(ep)} + '?table=' + encodeURIComponent(${JSON.stringify(tbl)}) + (${JSON.stringify(flt)} ? '&' + ${JSON.stringify(flt)} : ''), { headers: state.authHeaders || {} }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {});`,
      ];
    }
    case 'db-insert-row': {
      const ep = p.endpoint || '/api/db/insert';
      const tbl = p.table || 'items';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      const vName = h.safeIdent(p.varName || 'insertedRow', 'insertedRow');
      return [
        `${pad}fetch(${JSON.stringify(ep)}, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(state.authHeaders || {}) }, body: JSON.stringify({ table: ${JSON.stringify(tbl)}, data: state[${JSON.stringify(bodyVar)}] ?? {} }) }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; }).catch(() => {});`,
      ];
    }
    case 'db-update-row': {
      const ep = p.endpoint || '/api/db/update';
      const tbl = p.table || 'items';
      const rowId = p.rowId || '1';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      return [
        `${pad}fetch(${JSON.stringify(ep)}, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...(state.authHeaders || {}) }, body: JSON.stringify({ table: ${JSON.stringify(tbl)}, id: ${JSON.stringify(rowId)}, data: state[${JSON.stringify(bodyVar)}] ?? {} }) }).catch(() => {});`,
      ];
    }
    case 'db-delete-row': {
      const ep = p.endpoint || '/api/db/delete';
      const tbl = p.table || 'items';
      const rowId = p.rowId || '1';
      return [
        `${pad}fetch(${JSON.stringify(ep)} + '?table=' + encodeURIComponent(${JSON.stringify(tbl)}) + '&id=' + encodeURIComponent(${JSON.stringify(rowId)}), { method: 'DELETE', headers: state.authHeaders || {} }).catch(() => {});`,
      ];
    }
    case 'db-paginate-list': {
      const ep = p.endpoint || '/api/db/list';
      const pageNum = Math.max(1, Number(p.page ?? '1') || 1);
      const lim = Math.max(1, Math.min(200, Number(p.limit ?? '20') || 20));
      const lName = h.safeIdent(p.listName || 'records', 'records');
      return [
        `${pad}fetch(${JSON.stringify(ep)} + '?page=${pageNum}&limit=${lim}').then((r) => r.json()).then((_rows) => { lists[${JSON.stringify(lName)}] = Array.isArray(_rows) ? _rows : (_rows?.items ?? []); }).catch(() => {});`,
      ];
    }
    case 'db-search-records': {
      const ep = p.endpoint || '/api/search';
      const qVar = h.safeIdent(p.queryVar || 'inputValue', 'inputValue');
      const lName = h.safeIdent(p.listName || 'results', 'results');
      return [
        `${pad}fetch(${JSON.stringify(ep)} + '?q=' + encodeURIComponent(String(state[${JSON.stringify(qVar)}] ?? ''))).then((r) => r.json()).then((_rows) => { lists[${JSON.stringify(lName)}] = Array.isArray(_rows) ? _rows : (_rows?.items ?? []); }).catch(() => {});`,
      ];
    }
    case 'db-indexeddb-save':
    case 'db-indexeddb-load':
    case 'db-indexeddb-delete': {
      const dbName = p.dbName || 'kaalon_local';
      const key = p.key || 'record_1';
      const vName = h.safeIdent(p.varName || 'payload', 'payload');
      const op =
        block.kind === 'db-indexeddb-save'
          ? `st.put(state[${JSON.stringify(vName)}] ?? null, ${JSON.stringify(key)});`
          : block.kind === 'db-indexeddb-delete'
            ? `st.delete(${JSON.stringify(key)});`
            : `const _req = st.get(${JSON.stringify(key)}); _req.onsuccess = () => { state[${JSON.stringify(vName)}] = _req.result; };`;
      const mode = block.kind === 'db-indexeddb-load' ? 'readonly' : 'readwrite';
      return [
        `${pad}try { const _open = indexedDB.open(${JSON.stringify(dbName)}, 1); _open.onupgradeneeded = () => { if (!_open.result.objectStoreNames.contains('kv')) _open.result.createObjectStore('kv'); }; _open.onsuccess = () => { const _tx = _open.result.transaction('kv', ${JSON.stringify(mode)}); const st = _tx.objectStore('kv'); ${op} }; } catch {}`,
      ];
    }
    case 'db-cache-ttl': {
      const cKey = p.cacheKey || 'kaalon_cache';
      const ttl = Math.max(1, Number(p.ttlSec ?? '300') || 300) * 1000;
      const vName = h.safeIdent(p.varName || 'apiData', 'apiData');
      return [
        `${pad}try { const _raw = localStorage.getItem(${JSON.stringify(cKey)}); if (_raw) { const _parsed = JSON.parse(_raw); if (_parsed && Date.now() < _parsed.exp) state[${JSON.stringify(vName)}] = _parsed.data; } if (state[${JSON.stringify(vName)}] !== undefined) localStorage.setItem(${JSON.stringify(cKey)}, JSON.stringify({ data: state[${JSON.stringify(vName)}], exp: Date.now() + ${ttl} })); } catch {}`,
      ];
    }
    case 'supabase-init': {
      const url = (p.url || '').trim().replace(/\/+$/, '');
      const key = (p.anonKey || '').trim();
      return [
        `${pad}state.supabase = { url: ${JSON.stringify(url)}, key: ${JSON.stringify(key)} };`,
      ];
    }
    case 'supabase-select': {
      const tbl = p.table || 'items';
      const sel = p.select || '*';
      const flt = p.filter || 'limit=20';
      const lName = h.safeIdent(p.listName || 'supaRows', 'supaRows');
      return [
        `${pad}if (state.supabase?.url && state.supabase?.key) {`,
        `${pad}  fetch(state.supabase.url + '/rest/v1/' + encodeURIComponent(${JSON.stringify(tbl)}) + '?select=' + encodeURIComponent(${JSON.stringify(sel)}) + '&' + ${JSON.stringify(flt)}, { headers: { apikey: state.supabase.key, Authorization: 'Bearer ' + state.supabase.key } })`,
        `${pad}    .then((r) => r.json()).then((_val) => { lists[${JSON.stringify(lName)}] = Array.isArray(_val) ? _val : []; ${setTargetCode} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'supabase-insert': {
      const tbl = p.table || 'leads';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      const vName = h.safeIdent(p.varName || 'supaInserted', 'supaInserted');
      return [
        `${pad}if (state.supabase?.url && state.supabase?.key) {`,
        `${pad}  fetch(state.supabase.url + '/rest/v1/' + encodeURIComponent(${JSON.stringify(tbl)}), { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation', apikey: state.supabase.key, Authorization: 'Bearer ' + state.supabase.key }, body: JSON.stringify(state[${JSON.stringify(bodyVar)}] ?? {}) }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'supabase-update':
    case 'supabase-delete': {
      const tbl = p.table || 'tasks';
      const match = p.match || 'id=eq.1';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      const isDel = block.kind === 'supabase-delete';
      return [
        `${pad}if (state.supabase?.url && state.supabase?.key) {`,
        `${pad}  fetch(state.supabase.url + '/rest/v1/' + encodeURIComponent(${JSON.stringify(tbl)}) + '?' + ${JSON.stringify(match)}, { method: ${JSON.stringify(isDel ? 'DELETE' : 'PATCH')}, headers: { 'Content-Type': 'application/json', apikey: state.supabase.key, Authorization: 'Bearer ' + state.supabase.key }${isDel ? '' : `, body: JSON.stringify(state[${JSON.stringify(bodyVar)}] ?? {})`} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'supabase-auth-signin':
    case 'supabase-auth-signup': {
      const epPath =
        block.kind === 'supabase-auth-signin'
          ? '/auth/v1/token?grant_type=password'
          : '/auth/v1/signup';
      const emSel = p.emailInputId ? JSON.stringify(h.selectorForId(p.emailInputId)) : null;
      const pwSel = p.passwordInputId ? JSON.stringify(h.selectorForId(p.passwordInputId)) : null;
      const redir = (p.redirectUrl || '').trim();
      return [
        `${pad}if (state.supabase?.url && state.supabase?.key) {`,
        `${pad}  const _em = ${emSel ? `document.querySelector(${emSel})?.value ?? ''` : 'state.email ?? ""'};`,
        `${pad}  const _pw = ${pwSel ? `document.querySelector(${pwSel})?.value ?? ''` : 'state.password ?? ""'};`,
        `${pad}  fetch(state.supabase.url + ${JSON.stringify(epPath)}, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: state.supabase.key }, body: JSON.stringify({ email: _em, password: _pw }) }).then((r) => r.json()).then((_d) => { if (_d?.access_token) { try { localStorage.setItem('kaalon_auth_token', _d.access_token); } catch {} ${redir ? `window.location.href = ${JSON.stringify(redir)};` : ''} } }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'supabase-storage-upload': {
      const bucket = p.bucket || 'uploads';
      const path = p.path || 'asset.png';
      const inSel = p.inputId ? JSON.stringify(h.selectorForId(p.inputId)) : null;
      return [
        `${pad}if (state.supabase?.url && state.supabase?.key) {`,
        `${pad}  const _sFile = ${inSel ? `document.querySelector(${inSel})?.files?.[0]` : 'null'};`,
        `${pad}  if (_sFile) fetch(state.supabase.url + '/storage/v1/object/' + encodeURIComponent(${JSON.stringify(bucket)}) + '/' + ${JSON.stringify(path)}, { method: 'POST', headers: { apikey: state.supabase.key, Authorization: 'Bearer ' + state.supabase.key }, body: _sFile }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'firebase-init': {
      return [
        `${pad}state.firebase = { projectId: ${JSON.stringify((p.projectId || '').trim())}, apiKey: ${JSON.stringify((p.apiKey || '').trim())} };`,
      ];
    }
    case 'firebase-firestore-get': {
      const col = p.collection || 'posts';
      const docId = p.docId || 'welcome';
      const vName = h.safeIdent(p.varName || 'fbDoc', 'fbDoc');
      return [
        `${pad}if (state.firebase?.projectId) {`,
        `${pad}  fetch('https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(state.firebase.projectId) + '/databases/(default)/documents/' + encodeURIComponent(${JSON.stringify(col)}) + '/' + encodeURIComponent(${JSON.stringify(docId)}) + (state.firebase.apiKey ? '?key=' + encodeURIComponent(state.firebase.apiKey) : '')).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'firebase-firestore-set': {
      const col = p.collection || 'messages';
      const docId = p.docId || 'item-1';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      return [
        `${pad}if (state.firebase?.projectId) {`,
        `${pad}  fetch('https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(state.firebase.projectId) + '/databases/(default)/documents/' + encodeURIComponent(${JSON.stringify(col)}) + '/' + encodeURIComponent(${JSON.stringify(docId)}) + (state.firebase.apiKey ? '?key=' + encodeURIComponent(state.firebase.apiKey) : ''), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: state[${JSON.stringify(bodyVar)}] ?? {} }) }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'firebase-firestore-query': {
      const col = p.collection || 'products';
      const sz = Math.max(1, Math.min(200, Number(p.pageSize ?? '25') || 25));
      const lName = h.safeIdent(p.listName || 'fbList', 'fbList');
      return [
        `${pad}if (state.firebase?.projectId) {`,
        `${pad}  fetch('https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(state.firebase.projectId) + '/databases/(default)/documents/' + encodeURIComponent(${JSON.stringify(col)}) + '?pageSize=${sz}' + (state.firebase.apiKey ? '&key=' + encodeURIComponent(state.firebase.apiKey) : '')).then((r) => r.json()).then((_d) => { lists[${JSON.stringify(lName)}] = Array.isArray(_d?.documents) ? _d.documents : []; }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'firebase-rtdb-read': {
      const dbUrl = (p.dbUrl || '').trim().replace(/\/+$/, '');
      const path = (p.path || 'metrics').trim().replace(/^\/+/, '');
      const vName = h.safeIdent(p.varName || 'rtdbVal', 'rtdbVal');
      return [
        `${pad}fetch(${JSON.stringify(`${dbUrl}/${path}.json`)}).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {});`,
      ];
    }
    case 'firebase-rtdb-write': {
      const dbUrl = (p.dbUrl || '').trim().replace(/\/+$/, '');
      const path = (p.path || 'status').trim().replace(/^\/+/, '');
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      return [
        `${pad}fetch(${JSON.stringify(`${dbUrl}/${path}.json`)}, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state[${JSON.stringify(bodyVar)}] ?? {}) }).catch(() => {});`,
      ];
    }
    case 'firebase-auth-signin': {
      const emSel = p.emailInputId ? JSON.stringify(h.selectorForId(p.emailInputId)) : null;
      const pwSel = p.passwordInputId ? JSON.stringify(h.selectorForId(p.passwordInputId)) : null;
      const redir = (p.redirectUrl || '').trim();
      return [
        `${pad}if (state.firebase?.apiKey) {`,
        `${pad}  const _em = ${emSel ? `document.querySelector(${emSel})?.value ?? ''` : 'state.email ?? ""'};`,
        `${pad}  const _pw = ${pwSel ? `document.querySelector(${pwSel})?.value ?? ''` : 'state.password ?? ""'};`,
        `${pad}  fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(state.firebase.apiKey), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: _em, password: _pw, returnSecureToken: true }) }).then((r) => r.json()).then((_d) => { if (_d?.idToken) { try { localStorage.setItem('kaalon_auth_token', _d.idToken); } catch {} ${redir ? `window.location.href = ${JSON.stringify(redir)};` : ''} } }).catch(() => {});`,
        `${pad}}`,
      ];
    }
    case 'firebase-analytics-log': {
      return [
        `${pad}if (typeof window.gtag === 'function') { window.gtag('event', ${JSON.stringify(p.eventName || 'cta_click')}, { event_label: ${JSON.stringify(p.detail || '')} }); }`,
      ];
    }
    case 'backend-php-call': {
      const url = p.scriptUrl || '/api/handler.php';
      const formSel = p.formId ? JSON.stringify(h.selectorForId(p.formId)) : null;
      const vName = h.safeIdent(p.varName || 'phpRes', 'phpRes');
      return [
        `${pad}const _phpForm = ${formSel ? `document.querySelector(${formSel})` : 'null'};`,
        `${pad}const _phpBody = _phpForm ? new FormData(_phpForm) : JSON.stringify({ value: state.inputValue ?? '' });`,
        `${pad}fetch(${JSON.stringify(url)}, { method: 'POST', body: _phpBody, headers: _phpForm ? {} : { 'Content-Type': 'application/json' } }).then((r) => r.text()).then((_val) => { state[${JSON.stringify(vName)}] = _val; ${setTargetCode} }).catch(() => {});`,
      ];
    }
    case 'backend-laravel-action':
    case 'backend-ruby-rails-call':
    case 'backend-fastapi-call': {
      const method = (p.method || 'POST').toUpperCase();
      const route = p.route || '/api/action';
      const bodyVar = h.safeIdent(p.bodyVar || 'payload', 'payload');
      const vName = h.safeIdent(p.varName || 'backendRes', 'backendRes');
      const csrfLine =
        block.kind === 'backend-fastapi-call'
          ? ''
          : `, 'X-CSRF-TOKEN': state.csrfToken || document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''`;
      const bodyPart =
        method === 'GET' || method === 'HEAD'
          ? ''
          : `, body: JSON.stringify(state[${JSON.stringify(bodyVar)}] ?? {})`;
      return [
        `${pad}fetch(${JSON.stringify(route)}, { method: ${JSON.stringify(method)}, headers: { 'Content-Type': 'application/json', Accept: 'application/json'${csrfLine} }${bodyPart} }).then((r) => r.json()).then((_val) => { state[${JSON.stringify(vName)}] = _val; }).catch(() => {});`,
      ];
    }
    case 'backend-laravel-csrf': {
      const meta = p.metaName || 'csrf-token';
      return [
        `${pad}state.csrfToken = document.querySelector('meta[name=' + ${JSON.stringify(meta)} + ']')?.getAttribute('content') ?? '';`,
      ];
    }
    case 'backend-stripe-checkout': {
      const ep = p.endpoint || '/api/checkout';
      const priceId = p.priceId || 'price_starter';
      return [
        `${pad}fetch(${JSON.stringify(ep)}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priceId: ${JSON.stringify(priceId)} }) }).then((r) => r.json()).then((_d) => { if (_d?.url) window.location.href = _d.url; }).catch(() => {});`,
      ];
    }
    case 'backend-resend-email': {
      const ep = p.endpoint || '/api/mail';
      const subj = p.subject || 'Contact Inquiry';
      const formSel = p.formId ? JSON.stringify(h.selectorForId(p.formId)) : null;
      return [
        `${pad}const _mailForm = ${formSel ? `document.querySelector(${formSel})` : 'null'};`,
        `${pad}const _mailBody = _mailForm ? Object.fromEntries(new FormData(_mailForm).entries()) : { subject: ${JSON.stringify(subj)}, message: state.inputValue ?? '' };`,
        `${pad}fetch(${JSON.stringify(ep)}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(_mailBody) }).catch(() => {});`,
      ];
    }
    case 'data-json-parse': {
      const src = h.safeIdent(p.sourceVar || 'apiResponse', 'apiResponse');
      const dst = h.safeIdent(p.destVar || 'parsed', 'parsed');
      return [
        `${pad}try { state[${JSON.stringify(dst)}] = JSON.parse(String(state[${JSON.stringify(src)}] ?? '{}')); } catch { state[${JSON.stringify(dst)}] = null; }`,
      ];
    }
    case 'data-json-stringify': {
      const src = h.safeIdent(p.sourceVar || 'apiData', 'apiData');
      const dst = h.safeIdent(p.destVar || 'jsonText', 'jsonText');
      return [
        `${pad}const _val = JSON.stringify(state[${JSON.stringify(src)}] ?? null, null, 2);`,
        `${pad}state[${JSON.stringify(dst)}] = _val;`,
        ...(outSel ? [`${pad}${setTargetCode}`] : []),
      ];
    }
    case 'data-json-path': {
      const src = h.safeIdent(p.sourceVar || 'apiData', 'apiData');
      const path = (p.path || 'title').trim();
      const dst = h.safeIdent(p.destVar || 'extracted', 'extracted');
      return [
        `${pad}const _val = ${JSON.stringify(path)}.split('.').reduce((acc, k) => (acc && typeof acc === 'object' ? acc[k] : undefined), state[${JSON.stringify(src)}]);`,
        `${pad}state[${JSON.stringify(dst)}] = _val;`,
        ...(outSel ? [`${pad}${setTargetCode}`] : []),
      ];
    }
    case 'data-template-render': {
      const tpl = p.template || 'Loaded: {{apiData}}';
      if (!outSel) return [`${pad}// Set target element for template render`];
      return [
        `${pad}const _rendered = ${JSON.stringify(tpl)}.replace(/\\{\\{\\s*([a-zA-Z0-9_]+)\\s*\\}\\}/g, (_, k) => String(state[k] ?? ''));`,
        `${pad}const _tplOut = document.querySelector(${outSel}); if (_tplOut) _tplOut.textContent = _rendered;`,
      ];
    }
    case 'data-string-format': {
      const vName = h.safeIdent(p.varName || 'inputValue', 'inputValue');
      const mode = (p.mode || 'trim').trim().toLowerCase();
      if (mode === 'upper') {
        return [`${pad}state[${JSON.stringify(vName)}] = String(state[${JSON.stringify(vName)}] ?? '').trim().toUpperCase();`];
      }
      if (mode === 'lower') {
        return [`${pad}state[${JSON.stringify(vName)}] = String(state[${JSON.stringify(vName)}] ?? '').trim().toLowerCase();`];
      }
      if (mode === 'slug') {
        return [`${pad}state[${JSON.stringify(vName)}] = String(state[${JSON.stringify(vName)}] ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');`];
      }
      return [`${pad}state[${JSON.stringify(vName)}] = String(state[${JSON.stringify(vName)}] ?? '').trim();`];
    }
    case 'data-array-sort': {
      const lName = h.safeIdent(p.listName || 'records', 'records');
      const desc = (p.order || 'asc').trim().toLowerCase() === 'desc';
      return [
        `${pad}if (Array.isArray(lists[${JSON.stringify(lName)}])) lists[${JSON.stringify(lName)}].sort((a, b) => ${desc ? 'String(b).localeCompare(String(a))' : 'String(a).localeCompare(String(b))'});`,
      ];
    }
    case 'data-array-map-render': {
      if (!outSel) return [`${pad}// Set container element to render list rows`];
      const lName = h.safeIdent(p.listName || 'records', 'records');
      const field = p.field || 'name';
      return [
        `${pad}const _wrap = document.querySelector(${outSel});`,
        `${pad}if (_wrap && Array.isArray(lists[${JSON.stringify(lName)}])) { _wrap.textContent = ''; for (const _it of lists[${JSON.stringify(lName)}]) { const _row = document.createElement('div'); _row.textContent = typeof _it === 'object' && _it ? String(_it[${JSON.stringify(field)}] ?? JSON.stringify(_it)) : String(_it); _wrap.appendChild(_row); } }`,
      ];
    }
    case 'data-csv-export': {
      const lName = h.safeIdent(p.listName || 'records', 'records');
      const fn = p.filename || 'kaalon-export.csv';
      return [
        `${pad}const _rows = Array.isArray(lists[${JSON.stringify(lName)}]) ? lists[${JSON.stringify(lName)}] : [];`,
        `${pad}const _csv = _rows.map((r) => (typeof r === 'object' && r ? Object.values(r) : [r]).map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\\n');`,
        `${pad}const _b = new Blob([_csv], { type: 'text/csv;charset=utf-8' }); const _u = URL.createObjectURL(_b); const _a = document.createElement('a'); _a.href = _u; _a.download = ${JSON.stringify(fn)}; _a.click(); setTimeout(() => URL.revokeObjectURL(_u), 1000);`,
      ];
    }
    case 'date-format-now': {
      const vName = h.safeIdent(p.varName || 'nowLabel', 'nowLabel');
      return [
        `${pad}const _val = new Date().toLocaleString();`,
        `${pad}state[${JSON.stringify(vName)}] = _val;`,
        ...(outSel ? [`${pad}${setTargetCode}`] : []),
      ];
    }
    case 'date-countdown-start': {
      const secs = Math.max(1, Math.min(86400, Math.floor(Number(p.seconds ?? '60') || 60)));
      return [
        `${pad}let _left = ${secs}; const _cdId = setInterval(() => { _left = Math.max(0, _left - 1); const _val = _left + 's'; ${setTargetCode} if (_left <= 0) clearInterval(_cdId); }, 1000);`,
      ];
    }
    case 'device-geolocation': {
      return [
        `${pad}navigator.geolocation?.getCurrentPosition((pos) => { const _val = pos.coords.latitude.toFixed(4) + ', ' + pos.coords.longitude.toFixed(4); state.geoLat = pos.coords.latitude; state.geoLng = pos.coords.longitude; ${setTargetCode} });`,
      ];
    }
    case 'device-online-check': {
      const vName = h.safeIdent(p.varName || 'isOnline', 'isOnline');
      return [
        `${pad}const _val = navigator.onLine ? 'Online' : 'Offline';`,
        `${pad}state[${JSON.stringify(vName)}] = navigator.onLine;`,
        ...(outSel ? [`${pad}${setTargetCode}`] : []),
      ];
    }
    case 'device-notification': {
      const title = p.title || 'Notice';
      const body = p.body || '';
      return [
        `${pad}if ('Notification' in window) { if (Notification.permission === 'granted') { new Notification(${JSON.stringify(title)}, { body: ${JSON.stringify(body)} }); } else if (Notification.permission !== 'denied') { Notification.requestPermission().then((perm) => { if (perm === 'granted') new Notification(${JSON.stringify(title)}, { body: ${JSON.stringify(body)} }); }); } }`,
      ];
    }
    case 'device-download-file': {
      const vName = h.safeIdent(p.varName || 'apiData', 'apiData');
      const fn = p.filename || 'output.json';
      return [
        `${pad}const _rawOut = state[${JSON.stringify(vName)}]; const _txt = typeof _rawOut === 'string' ? _rawOut : JSON.stringify(_rawOut ?? {}, null, 2);`,
        `${pad}const _dlB = new Blob([_txt], { type: 'text/plain;charset=utf-8' }); const _dlU = URL.createObjectURL(_dlB); const _dlA = document.createElement('a'); _dlA.href = _dlU; _dlA.download = ${JSON.stringify(fn)}; _dlA.click(); setTimeout(() => URL.revokeObjectURL(_dlU), 1000);`,
      ];
    }
    case 'device-print-page':
      return [`${pad}window.print();`];
    case 'device-fullscreen-toggle': {
      const sel = outSel ? `document.querySelector(${outSel})` : 'document.documentElement';
      return [
        `${pad}const _fsEl = ${sel};`,
        `${pad}if (!document.fullscreenElement) _fsEl?.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {});`,
      ];
    }
    case 'analytics-track-event': {
      const evName = p.eventName || 'action_triggered';
      const ep = (p.endpoint || '').trim();
      return [
        `${pad}state.trackedEvents ??= []; state.trackedEvents.push({ event: ${JSON.stringify(evName)}, at: Date.now() });`,
        ...(ep
          ? [`${pad}navigator.sendBeacon?.(${JSON.stringify(ep)}, JSON.stringify({ event: ${JSON.stringify(evName)}, path: window.location.pathname }));`]
          : []),
      ];
    }
    case 'analytics-page-view': {
      const key = p.storageKey || 'kaalon_views';
      return [
        `${pad}let _views = 1; try { _views = (Number(localStorage.getItem(${JSON.stringify(key)}) || '0') || 0) + 1; localStorage.setItem(${JSON.stringify(key)}, String(_views)); } catch {}`,
        `${pad}const _val = String(_views); state.pageViews = _views; ${setTargetCode}`,
      ];
    }
    case 'storage-cookie-set': {
      const nm = (p.name || 'kaalon_pref').replace(/[^a-zA-Z0-9_-]/g, '');
      const val = encodeURIComponent(p.value || '');
      const maxAge = Math.max(1, Math.floor(Number(p.days ?? '30') || 30)) * 86400;
      return [
        `${pad}document.cookie = ${JSON.stringify(`${nm}=${val}`)} + '; max-age=${maxAge}; path=/; SameSite=Lax';`,
      ];
    }
    case 'storage-cookie-get': {
      const nm = (p.name || 'kaalon_pref').replace(/[^a-zA-Z0-9_-]/g, '');
      const vName = h.safeIdent(p.varName || 'cookieVal', 'cookieVal');
      return [
        `${pad}const _ck = document.cookie.split('; ').find((c) => c.startsWith(${JSON.stringify(`${nm}=`)}));`,
        `${pad}state[${JSON.stringify(vName)}] = _ck ? decodeURIComponent(_ck.split('=').slice(1).join('=')) : '';`,
      ];
    }
    case 'storage-session-save': {
      const key = p.key || 'kaalon_tab';
      const expr = h.compileValueExpr(p.expr || 'state.inputValue');
      return [
        `${pad}try { sessionStorage.setItem(${JSON.stringify(key)}, String(${expr} ?? '')); } catch {}`,
      ];
    }
    case 'storage-session-load': {
      const key = p.key || 'kaalon_tab';
      const vName = h.safeIdent(p.varName || 'tabVal', 'tabVal');
      return [
        `${pad}try { state[${JSON.stringify(vName)}] = sessionStorage.getItem(${JSON.stringify(key)}) ?? ''; } catch {}`,
      ];
    }
    case 'editorial-clap-increment': {
      const sKey = p.storageKey || 'folio_claps';
      const maxCap = Math.max(1, Math.min(500, Math.floor(Number(p.maxClaps ?? '50') || 50)));
      return [
        `${pad}let _curClap = 0; try { _curClap = Number(localStorage.getItem(${JSON.stringify(sKey)}) || '0') || 0; } catch {}`,
        `${pad}if (_curClap < ${maxCap}) { _curClap += 1; try { localStorage.setItem(${JSON.stringify(sKey)}, String(_curClap)); } catch {} }`,
        `${pad}const _val = String(_curClap); state.clapCount = _curClap; ${setTargetCode}`,
      ];
    }
    case 'forum-upvote-toggle': {
      const tKey = `kaalon_vote_${p.threadKey || 'default'}`;
      return [
        `${pad}let _voted = false; try { _voted = localStorage.getItem(${JSON.stringify(tKey)}) === '1'; _voted = !_voted; localStorage.setItem(${JSON.stringify(tKey)}, _voted ? '1' : '0'); } catch {}`,
        `${pad}state.threadUpvoted = _voted; const _val = _voted ? 'Upvoted' : 'Upvote'; ${setTargetCode}`,
      ];
    }
    case 'wattpad-chapter-switch': {
      const bKey = p.bookKey || 'harbor-lights';
      const chIdx = Math.max(1, Math.floor(Number(p.chapterIndex ?? '1') || 1));
      return [
        `${pad}state.activeBook = ${JSON.stringify(bKey)}; state.activeChapter = ${chIdx};`,
        `${pad}const _val = 'Chapter ' + ${chIdx}; ${setTargetCode}`,
      ];
    }
    case 'ui-show-custom-toast': {
      const msg = p.message || 'Done';
      return [
        `${pad}if (window.KaalonChrome?.toast) window.KaalonChrome.toast(${JSON.stringify(msg)}); else window.__kaalonNotice?.(${JSON.stringify(msg)});`,
      ];
    }
    case 'ui-open-custom-dialog': {
      const act = (p.action || 'open').trim().toLowerCase();
      const targetId = p.targetId || '';
      if (!targetId) return [`${pad}window.KaalonChrome?.closeDialog?.();`];
      if (act === 'close') {
        return [`${pad}if (window.KaalonChrome?.closeDialog) window.KaalonChrome.closeDialog(${JSON.stringify(targetId)});`];
      }
      return [`${pad}if (window.KaalonChrome?.openDialog) window.KaalonChrome.openDialog(${JSON.stringify(targetId)});`];
    }
    case 'db-mock-collection-query': {
      const slug = (p.slug || 'stories').trim();
      const ep = (p.endpoint || '').trim();
      const vName = h.safeIdent(p.varName || 'collectionRows', 'collectionRows');
      const mountCode = outSel
        ? `const _mount = document.querySelector(${outSel}); if (_mount && _rows.length) { _mount.textContent = _rows.length + ' items loaded'; }`
        : '';
      return [
        `${pad}let _rows = (window.__KAALON_CMS__ && Array.isArray(window.__KAALON_CMS__[${JSON.stringify(slug)}])) ? window.__KAALON_CMS__[${JSON.stringify(slug)}] : [];`,
        `${pad}state[${JSON.stringify(vName)}] = _rows;`,
        ...(mountCode ? [`${pad}${mountCode}`] : []),
        ...(ep
          ? [
              `${pad}fetch(${JSON.stringify(ep)}).then((_res) => (_res.ok ? _res.json() : null)).then((_json) => { if (!_json) return; const _live = Array.isArray(_json) ? _json : (Array.isArray(_json.items) ? _json.items : null); if (_live) { _rows = _live; state[${JSON.stringify(vName)}] = _live; ${mountCode} } }).catch(() => {});`,
            ]
          : []),
      ];
    }
    default:
      return null;
  }
}
