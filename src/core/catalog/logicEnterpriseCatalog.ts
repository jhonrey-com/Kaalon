import type { LogicBlockSpec, LogicFieldSpec } from '../logicCompiler';
import type { LogicBlock, LogicBlockCategory } from '../types';
import type { ExtendedCompileHelpers } from './logicBlocksExtended';
import type { EnterpriseLogicBlockKind } from './logicEnterpriseKinds';

type EnterpriseArch =
  | { domain: 'crm'; op: string }
  | { domain: 'cal'; op: string }
  | { domain: 'bill'; op: string }
  | { domain: 'cms'; op: string }
  | { domain: 'ana'; op: string }
  | { domain: 'pwa'; op: string }
  | { domain: 'wf'; op: string }
  | { domain: 'collab'; op: string }
  | { domain: 'ops'; op: string };

interface EnterpriseBlockMeta {
  category: LogicBlockCategory;
  label: string;
  description: string;
  defaultParams: Record<string, string>;
  fields: LogicFieldSpec[];
  arch: EnterpriseArch;
}

const fTarget = (key: string, label: string, prefix = 'Element'): LogicFieldSpec => ({
  key,
  label,
  placeholder: 'element',
  shape: 'chip',
  chipPrefix: prefix,
  isTarget: true,
});
const fInput = (key = 'inputId', label = 'Input'): LogicFieldSpec => fTarget(key, label, 'Input');
const fOut = (key = 'outputId', label = 'Output'): LogicFieldSpec => fTarget(key, label, 'Element');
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

const ENT_LOGIC_META: Record<EnterpriseLogicBlockKind, EnterpriseBlockMeta> = {
  // ======================== 1. CRM & SUPPORT OPERATIONS (20) ========================
  'crm-lead-score': {
    category: 'Data',
    label: 'Compute lead score',
    description: 'Score incoming inquiry using company size and budget fields cleanly.',
    defaultParams: { budgetVar: 'budget', sizeVar: 'teamSize', varName: 'leadScore', outputId: '' },
    fields: [fRect('budgetVar', 'Budget Var', 'budget'), fRect('sizeVar', 'Size Var', 'teamSize'), fRect('varName', 'Var', 'leadScore'), fOut()],
    arch: { domain: 'crm', op: 'lead-score' },
  },
  'crm-ticket-priority': {
    category: 'Control',
    label: 'Classify ticket priority',
    description: 'Assign P1/P2/P3 severity based on keyword or tier threshold.',
    defaultParams: { inputId: '', outputId: '', varName: 'ticketPriority' },
    fields: [fInput(), fOut(), fRect('varName', 'Var', 'ticketPriority')],
    arch: { domain: 'crm', op: 'ticket-priority' },
  },
  'crm-sla-timer': {
    category: 'View',
    label: 'Render SLA countdown badge',
    description: 'Calculate minutes remaining against target SLA deadline safely.',
    defaultParams: { minutes: '60', outputId: '' },
    fields: [fPill('minutes', 'SLA Mins', '60'), fOut()],
    arch: { domain: 'crm', op: 'sla-timer' },
  },
  'crm-pipeline-stage': {
    category: 'Data',
    label: 'Update deal pipeline stage',
    description: 'Move active CRM deal record to a named funnel stage.',
    defaultParams: { stage: 'Qualified', varName: 'dealStage', outputId: '' },
    fields: [fRect('stage', 'Stage', 'Qualified'), fRect('varName', 'Var', 'dealStage'), fOut()],
    arch: { domain: 'crm', op: 'pipeline-stage' },
  },
  'crm-contact-dedupe': {
    category: 'List',
    label: 'Deduplicate CRM contacts list',
    description: 'Filter duplicate contact rows cleanly by normalized email field.',
    defaultParams: { listName: 'contacts' },
    fields: [fRect('listName', 'List', 'contacts')],
    arch: { domain: 'crm', op: 'contact-dedupe' },
  },
  'crm-weighted-forecast': {
    category: 'Operator',
    label: 'Compute weighted deal value',
    description: 'Multiply deal amount by probability percentage cleanly.',
    defaultParams: { amountVar: 'dealAmount', prob: '60', varName: 'weightedValue', outputId: '' },
    fields: [fRect('amountVar', 'Amount Var', 'dealAmount'), fPill('prob', 'Prob %', '60'), fOut()],
    arch: { domain: 'crm', op: 'weighted-forecast' },
  },
  'crm-pin-note': {
    category: 'Data',
    label: 'Save pinned account note',
    description: 'Persist an internal customer note into browser storage.',
    defaultParams: { inputId: '', storageKey: 'kl_crm_note', outputId: '' },
    fields: [fInput(), fRect('storageKey', 'Key', 'kl_crm_note'), fOut()],
    arch: { domain: 'crm', op: 'pin-note' },
  },
  'crm-escalate-ticket': {
    category: 'Network',
    label: 'Escalate support ticket POST',
    description: 'Send ticket escalation payload with fallback notice.',
    defaultParams: { endpoint: '/api/tickets/escalate', ticketIdVar: 'ticketId', outputId: '' },
    fields: [fWide('endpoint', 'Endpoint', '/api/tickets/escalate'), fRect('ticketIdVar', 'Ticket Var', 'ticketId'), fOut()],
    arch: { domain: 'crm', op: 'escalate-ticket' },
  },
  'crm-csat-submit': {
    category: 'Network',
    label: 'Submit CSAT rating response',
    description: 'Record 1-5 satisfaction feedback locally and POST to backend.',
    defaultParams: { rating: '5', endpoint: '/api/csat', outputId: '' },
    fields: [fPill('rating', 'Score', '5'), fWide('endpoint', 'Endpoint', '/api/csat'), fOut()],
    arch: { domain: 'crm', op: 'csat-submit' },
  },
  'crm-assign-owner': {
    category: 'Data',
    label: 'Assign ticket owner round-robin',
    description: 'Select next owner from team list cleanly.',
    defaultParams: { ownersCsv: 'Alex,Jordan,Sam', varName: 'assignedOwner', outputId: '' },
    fields: [fWide('ownersCsv', 'Owners', 'Alex,Jordan,Sam'), fRect('varName', 'Var', 'assignedOwner'), fOut()],
    arch: { domain: 'crm', op: 'assign-owner' },
  },
  'crm-tag-contact': {
    category: 'List',
    label: 'Append tag to active contact',
    description: 'Add a unique label tag to lists.contactTags.',
    defaultParams: { tag: 'enterprise', listName: 'contactTags' },
    fields: [fRect('tag', 'Tag', 'enterprise'), fRect('listName', 'List', 'contactTags')],
    arch: { domain: 'crm', op: 'tag-contact' },
  },
  'crm-merge-fields': {
    category: 'Operator',
    label: 'Interpolate CRM merge tokens',
    description: 'Replace {{name}} and {{company}} placeholders with state values cleanly.',
    defaultParams: { template: 'Hello {{name}}, review ready for {{company}}.', outputId: '' },
    fields: [fWide('template', 'Template', 'Hello {{name}}'), fOut()],
    arch: { domain: 'crm', op: 'merge-fields' },
  },
  'crm-deal-probability': {
    category: 'Operator',
    label: 'Map stage to win probability',
    description: 'Convert deal stage name into default win percentage.',
    defaultParams: { stageVar: 'dealStage', varName: 'winProb', outputId: '' },
    fields: [fRect('stageVar', 'Stage Var', 'dealStage'), fRect('varName', 'Var', 'winProb'), fOut()],
    arch: { domain: 'crm', op: 'deal-probability' },
  },
  'crm-churn-flag': {
    category: 'Control',
    label: 'Flag low engagement churn risk',
    description: 'Set state.churnRisk boolean when inactive days exceed threshold.',
    defaultParams: { daysVar: 'inactiveDays', threshold: '30', outputId: '' },
    fields: [fRect('daysVar', 'Days Var', 'inactiveDays'), fPill('threshold', 'Max Days', '30'), fOut()],
    arch: { domain: 'crm', op: 'churn-flag' },
  },
  'crm-renewal-reminder': {
    category: 'View',
    label: 'Compute contract days to renewal',
    description: 'Display days remaining before ISO renewal date.',
    defaultParams: { isoDate: '2027-01-15', outputId: '' },
    fields: [fRect('isoDate', 'Renewal Date', '2027-01-15'), fOut()],
    arch: { domain: 'crm', op: 'renewal-reminder' },
  },
  'crm-activity-log': {
    category: 'List',
    label: 'Append CRM timeline event',
    description: 'Record timestamped activity entry into lists.crmTimeline.',
    defaultParams: { summary: 'Status updated', targetId: '' },
    fields: [fWide('summary', 'Event Note', 'Status updated'), fTarget('targetId', 'Feed')],
    arch: { domain: 'crm', op: 'activity-log' },
  },
  'crm-filter-pipeline': {
    category: 'View',
    label: 'Filter board cards by stage',
    description: 'Show/hide [data-stage] items matching filter text cleanly.',
    defaultParams: { targetId: '', stage: 'All' },
    fields: [fTarget('targetId', 'Board'), fRect('stage', 'Stage', 'All')],
    arch: { domain: 'crm', op: 'filter-pipeline' },
  },
  'crm-export-leads': {
    category: 'Data',
    label: 'Download CRM leads JSON',
    description: 'Export lists.leads cleanly as a downloadable JSON file.',
    defaultParams: { listName: 'leads', filename: 'leads.json' },
    fields: [fRect('listName', 'List', 'leads'), fRect('filename', 'Filename', 'leads.json')],
    arch: { domain: 'crm', op: 'export-leads' },
  },
  'crm-queue-depth': {
    category: 'View',
    label: 'Display support queue depth',
    description: 'Count visible queue rows and show count in target element.',
    defaultParams: { listId: '', outputId: '' },
    fields: [fTarget('listId', 'Queue List'), fOut()],
    arch: { domain: 'crm', op: 'queue-depth' },
  },
  'crm-sla-badge': {
    category: 'View',
    label: 'Highlight overdue SLA item',
    description: 'Set data-overdue="true" attribute when elapsed minutes exceed SLA.',
    defaultParams: { elapsedVar: 'elapsedMins', sla: '60', targetId: '' },
    fields: [fRect('elapsedVar', 'Elapsed Var', 'elapsedMins'), fPill('sla', 'SLA', '60'), fTarget('targetId', 'Badge')],
    arch: { domain: 'crm', op: 'sla-badge' },
  },

  // ======================== 2. BOOKING & SCHEDULING (20) ========================
  'cal-slot-filter': {
    category: 'View',
    label: 'Filter booking slots by period',
    description: 'Filter time slot buttons matching morning/afternoon period.',
    defaultParams: { targetId: '', period: 'all' },
    fields: [fTarget('targetId', 'Slots Container'), fRect('period', 'Period', 'am | pm | all')],
    arch: { domain: 'cal', op: 'slot-filter' },
  },
  'cal-timezone-convert': {
    category: 'Operator',
    label: 'Format time in visitor timezone',
    description: 'Format an ISO timestamp into a target Intl timezone string cleanly.',
    defaultParams: { iso: '2026-12-10T15:00:00Z', tz: 'UTC', outputId: '' },
    fields: [fRect('iso', 'ISO Time', '2026-12-10T15:00:00Z'), fRect('tz', 'TimeZone', 'America/New_York'), fOut()],
    arch: { domain: 'cal', op: 'timezone-convert' },
  },
  'cal-end-time-calc': {
    category: 'Operator',
    label: 'Add duration minutes to time',
    description: 'Compute meeting end timestamp from start ISO + duration.',
    defaultParams: { mins: '45', outputId: '' },
    fields: [fPill('mins', 'Minutes', '45'), fOut()],
    arch: { domain: 'cal', op: 'end-time-calc' },
  },
  'cal-conflict-guard': {
    category: 'Control',
    label: 'Check slot overlap conflict',
    description: 'Check lists.bookedSlots before confirming a selected slot.',
    defaultParams: { slotVar: 'selectedSlot', varName: 'slotAvailable', outputId: '' },
    fields: [fRect('slotVar', 'Slot Var', 'selectedSlot'), fRect('varName', 'Var', 'slotAvailable'), fOut()],
    arch: { domain: 'cal', op: 'conflict-guard' },
  },
  'cal-booking-token': {
    category: 'Data',
    label: 'Generate booking confirmation ID',
    description: 'Create a collision-safe short reservation reference code.',
    defaultParams: { prefix: 'BK', varName: 'bookingCode', outputId: '' },
    fields: [fPill('prefix', 'Prefix', 'BK'), fRect('varName', 'Var', 'bookingCode'), fOut()],
    arch: { domain: 'cal', op: 'booking-token' },
  },
  'cal-recurring-preview': {
    category: 'View',
    label: 'Preview next 4 weekly occurrences',
    description: 'Populate upcoming weekly meeting dates into target element.',
    defaultParams: { count: '4', outputId: '' },
    fields: [fPill('count', 'Count', '4'), fOut()],
    arch: { domain: 'cal', op: 'recurring-preview' },
  },
  'cal-cancel-cutoff': {
    category: 'Control',
    label: 'Enforce 24h cancellation window',
    description: 'Check whether remaining hours allow self-service cancellation.',
    defaultParams: { hoursRequired: '24', varName: 'canCancel', outputId: '' },
    fields: [fPill('hoursRequired', 'Hours', '24'), fRect('varName', 'Var', 'canCancel'), fOut()],
    arch: { domain: 'cal', op: 'cancel-cutoff' },
  },
  'cal-capacity-badge': {
    category: 'View',
    label: 'Update event seats left badge',
    description: 'Display remaining capacity and waitlist hint cleanly.',
    defaultParams: { total: '20', bookedVar: 'bookedCount', outputId: '' },
    fields: [fPill('total', 'Capacity', '20'), fRect('bookedVar', 'Booked Var', 'bookedCount'), fOut()],
    arch: { domain: 'cal', op: 'capacity-badge' },
  },
  'cal-waitlist-join': {
    category: 'Network',
    label: 'Submit event waitlist email',
    description: 'Save attendee email to local waitlist queue and POST cleanly.',
    defaultParams: { inputId: '', endpoint: '/api/waitlist', outputId: '' },
    fields: [fInput(), fWide('endpoint', 'Endpoint', '/api/waitlist'), fOut()],
    arch: { domain: 'cal', op: 'waitlist-join' },
  },
  'cal-download-ics': {
    category: 'Device',
    label: 'Download .ics calendar invite',
    description: 'Generate an RFC 5545 .ics calendar file download locally.',
    defaultParams: { title: 'Consultation', durationMins: '30' },
    fields: [fRect('title', 'Event Title', 'Consultation'), fPill('durationMins', 'Mins', '30')],
    arch: { domain: 'cal', op: 'download-ics' },
  },
  'cal-business-hours': {
    category: 'Control',
    label: 'Check Mon-Fri business hours',
    description: 'Evaluate local weekday and hour range into state.inHours.',
    defaultParams: { startHr: '9', endHr: '17', outputId: '' },
    fields: [fPill('startHr', 'Start', '9'), fPill('endHr', 'End', '17'), fOut()],
    arch: { domain: 'cal', op: 'business-hours' },
  },
  'cal-buffer-minutes': {
    category: 'Operator',
    label: 'Add prep buffer to duration',
    description: 'Sum session length plus pre/post buffer minutes safely.',
    defaultParams: { duration: '30', buffer: '10', varName: 'blockedMinutes' },
    fields: [fPill('duration', 'Mins', '30'), fPill('buffer', 'Buffer', '10'), fRect('varName', 'Var', 'blockedMinutes')],
    arch: { domain: 'cal', op: 'buffer-minutes' },
  },
  'cal-blackout-date': {
    category: 'Control',
    label: 'Reject holiday blackout date',
    description: 'Compare picked date input against comma-separated blackout dates.',
    defaultParams: { inputId: '', holidaysCsv: '2026-12-25,2027-01-01', outputId: '' },
    fields: [fInput(), fWide('holidaysCsv', 'Blackout CSV', '2026-12-25,2027-01-01'), fOut()],
    arch: { domain: 'cal', op: 'blackout-date' },
  },
  'cal-duration-format': {
    category: 'Operator',
    label: 'Format minutes as Xh Ym',
    description: 'Convert raw minute count to readable duration string.',
    defaultParams: { minsVar: 'durationMins', outputId: '' },
    fields: [fRect('minsVar', 'Mins Var', 'durationMins'), fOut()],
    arch: { domain: 'cal', op: 'duration-format' },
  },
  'cal-attendee-limit': {
    category: 'Control',
    label: 'Clamp attendee count to max',
    description: 'Clamp integer guest count between 1 and maxGuests.',
    defaultParams: { inputId: '', maxGuests: '10', outputId: '' },
    fields: [fInput(), fPill('maxGuests', 'Max', '10'), fOut()],
    arch: { domain: 'cal', op: 'attendee-limit' },
  },
  'cal-reschedule-link': {
    category: 'View',
    label: 'Build safe reschedule URL',
    description: 'Construct query-encoded booking reschedule link into element.',
    defaultParams: { path: '/reschedule.html', codeVar: 'bookingCode', outputId: '' },
    fields: [fRect('path', 'Path', '/reschedule.html'), fRect('codeVar', 'Code Var', 'bookingCode'), fOut()],
    arch: { domain: 'cal', op: 'reschedule-link' },
  },
  'cal-reminder-offset': {
    category: 'Data',
    label: 'Store reminder lead preference',
    description: 'Save selected reminder offset minutes cleanly in localStorage.',
    defaultParams: { mins: '15', storageKey: 'kl_reminder_mins' },
    fields: [fPill('mins', 'Lead Mins', '15'), fRect('storageKey', 'Key', 'kl_reminder_mins')],
    arch: { domain: 'cal', op: 'reminder-offset' },
  },
  'cal-week-align': {
    category: 'Operator',
    label: 'Get Monday date of current week',
    description: 'Store ISO date string of Monday in current week.',
    defaultParams: { varName: 'weekStartIso', outputId: '' },
    fields: [fRect('varName', 'Var', 'weekStartIso'), fOut()],
    arch: { domain: 'cal', op: 'week-align' },
  },
  'cal-day-label': {
    category: 'Operator',
    label: 'Format weekday name from date',
    description: 'Convert date input value into localized weekday name.',
    defaultParams: { inputId: '', outputId: '' },
    fields: [fInput(), fOut()],
    arch: { domain: 'cal', op: 'day-label' },
  },
  'cal-slot-lock': {
    category: 'Data',
    label: 'Hold selected slot for 5 minutes',
    description: 'Store temporary hold expiry timestamp cleanly in sessionStorage.',
    defaultParams: { slotVar: 'selectedSlot', holdMins: '5', outputId: '' },
    fields: [fRect('slotVar', 'Slot Var', 'selectedSlot'), fPill('holdMins', 'Hold Mins', '5'), fOut()],
    arch: { domain: 'cal', op: 'slot-lock' },
  },

  // ======================== 3. SAAS BILLING & USAGE (20) ========================
  'bill-seat-proration': {
    category: 'Commerce',
    label: 'Estimate mid-cycle seat cost',
    description: 'Compute prorated charge for added seats across remaining cycle days.',
    defaultParams: { seats: '2', unitPrice: '19', daysLeft: '15', outputId: '' },
    fields: [fPill('seats', 'Seats', '2'), fPill('unitPrice', 'Seat $', '19'), fPill('daysLeft', 'Days Left', '15'), fOut()],
    arch: { domain: 'bill', op: 'seat-proration' },
  },
  'bill-usage-overage': {
    category: 'Commerce',
    label: 'Calculate metered overage fee',
    description: 'Multiply usage units exceeding plan quota by unit overage rate.',
    defaultParams: { usedVar: 'usageCount', included: '1000', rate: '0.01', outputId: '' },
    fields: [fRect('usedVar', 'Used Var', 'usageCount'), fPill('included', 'Included', '1000'), fPill('rate', 'Rate', '0.01'), fOut()],
    arch: { domain: 'bill', op: 'usage-overage' },
  },
  'bill-cycle-toggle': {
    category: 'Commerce',
    label: 'Switch monthly / annual pricing',
    description: 'Update state.billingAnnual and display discounted monthly price.',
    defaultParams: { baseMonthly: '49', discountPct: '20', outputId: '' },
    fields: [fPill('baseMonthly', 'Monthly $', '49'), fPill('discountPct', 'Annual %', '20'), fOut()],
    arch: { domain: 'bill', op: 'cycle-toggle' },
  },
  'bill-quota-guard': {
    category: 'Control',
    label: 'Guard action against plan quota',
    description: 'Block action and display upgrade banner when count meets max.',
    defaultParams: { usedVar: 'usageCount', maxQuota: '100', outputId: '' },
    fields: [fRect('usedVar', 'Used Var', 'usageCount'), fPill('maxQuota', 'Max', '100'), fOut()],
    arch: { domain: 'bill', op: 'quota-guard' },
  },
  'bill-metered-counter': {
    category: 'View',
    label: 'Update usage meter width & pct',
    description: 'Set progress bar element width safely from current/max values.',
    defaultParams: { usedVar: 'usageCount', maxQuota: '100', targetId: '' },
    fields: [fRect('usedVar', 'Used Var', 'usageCount'), fPill('maxQuota', 'Max', '100'), fTarget('targetId', 'Bar')],
    arch: { domain: 'bill', op: 'metered-counter' },
  },
  'bill-vat-check': {
    category: 'Control',
    label: 'Validate EU VAT prefix format',
    description: 'Check alphanumeric country-prefixed VAT tax ID format cleanly.',
    defaultParams: { inputId: '', outputId: '', varName: 'vatValid' },
    fields: [fInput(), fOut(), fRect('varName', 'Var', 'vatValid')],
    arch: { domain: 'bill', op: 'vat-check' },
  },
  'bill-invoice-sum': {
    category: 'Commerce',
    label: 'Sum invoice line items cleanly',
    description: 'Total numeric items in lists.invoiceLines and format USD.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'bill', op: 'invoice-sum' },
  },
  'bill-trial-countdown': {
    category: 'View',
    label: 'Render trial days left label',
    description: 'Compute whole days remaining in trial cleanly into element.',
    defaultParams: { daysTotal: '14', outputId: '' },
    fields: [fPill('daysTotal', 'Days', '14'), fOut()],
    arch: { domain: 'bill', op: 'trial-countdown' },
  },
  'bill-plan-gate': {
    category: 'Auth',
    label: 'Show element for paid plan tier',
    description: 'Reveal target element only when state.plan matches required tier.',
    defaultParams: { requiredTier: 'team', targetId: '' },
    fields: [fRect('requiredTier', 'Tier', 'team'), fTarget('targetId', 'Feature')],
    arch: { domain: 'bill', op: 'plan-gate' },
  },
  'bill-dunning-banner': {
    category: 'View',
    label: 'Display payment past-due banner',
    description: 'Toggle visibility of billing alert bar when state.pastDue is true.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Banner')],
    arch: { domain: 'bill', op: 'dunning-banner' },
  },
  'bill-credit-apply': {
    category: 'Commerce',
    label: 'Subtract account credit from due',
    description: 'Apply positive account credit safely without negative balance.',
    defaultParams: { dueVar: 'cartSubtotal', credit: '15', outputId: '' },
    fields: [fRect('dueVar', 'Due Var', 'cartSubtotal'), fPill('credit', 'Credit $', '15'), fOut()],
    arch: { domain: 'bill', op: 'credit-apply' },
  },
  'bill-currency-tier': {
    category: 'Commerce',
    label: 'Scale SaaS tier price by currency',
    description: 'Format plan amount cleanly in USD, EUR, or GBP.',
    defaultParams: { usdAmount: '49', currency: 'USD', outputId: '' },
    fields: [fPill('usdAmount', 'USD', '49'), fPill('currency', 'Currency', 'USD'), fOut()],
    arch: { domain: 'bill', op: 'currency-tier' },
  },
  'bill-tier-badge': {
    category: 'View',
    label: 'Update active workspace plan pill',
    description: 'Write current plan name into header badge cleanly.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'bill', op: 'tier-badge' },
  },
  'bill-seat-bounds': {
    category: 'Control',
    label: 'Clamp workspace seat stepper',
    description: 'Keep seat count inside minSeats..maxSeats cleanly.',
    defaultParams: { inputId: '', minSeats: '1', maxSeats: '500', outputId: '' },
    fields: [fInput(), fPill('minSeats', 'Min', '1'), fPill('maxSeats', 'Max', '500'), fOut()],
    arch: { domain: 'bill', op: 'seat-bounds' },
  },
  'bill-renewal-date': {
    category: 'View',
    label: 'Compute next monthly billing date',
    description: 'Display formatted date 30 days from today.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'bill', op: 'renewal-date' },
  },
  'bill-portal-link': {
    category: 'Network',
    label: 'Request customer billing portal URL',
    description: 'POST to billing portal route and redirect cleanly when URL returned.',
    defaultParams: { endpoint: '/api/billing/portal', outputId: '' },
    fields: [fWide('endpoint', 'Endpoint', '/api/billing/portal'), fOut()],
    arch: { domain: 'bill', op: 'portal-link' },
  },
  'bill-receipt-print': {
    category: 'Device',
    label: 'Print / save PDF invoice',
    description: 'Open browser print dialog for clean invoice receipt printing.',
    defaultParams: {},
    fields: [],
    arch: { domain: 'bill', op: 'receipt-print' },
  },
  'bill-overage-alert': {
    category: 'View',
    label: 'Highlight >=80% quota warning',
    description: 'Add warning border/data attribute when usage crosses threshold%.',
    defaultParams: { usedVar: 'usageCount', maxQuota: '100', targetId: '' },
    fields: [fRect('usedVar', 'Used Var', 'usageCount'), fPill('maxQuota', 'Max', '100'), fTarget('targetId', 'Meter Box')],
    arch: { domain: 'bill', op: 'overage-alert' },
  },
  'bill-promo-check': {
    category: 'Commerce',
    label: 'Verify annual billing promo code',
    description: 'Require minimum term or annual cycle before applying code.',
    defaultParams: { inputId: '', outputId: '' },
    fields: [fInput(), fOut()],
    arch: { domain: 'bill', op: 'promo-check' },
  },
  'bill-mrr-estimate': {
    category: 'Operator',
    label: 'Calculate seats x price MRR total',
    description: 'Compute total recurring price from seat count and unit rate.',
    defaultParams: { seatsVar: 'seats', rate: '19', outputId: '' },
    fields: [fRect('seatsVar', 'Seats Var', 'seats'), fPill('rate', 'Rate $', '19'), fOut()],
    arch: { domain: 'bill', op: 'mrr-estimate' },
  },

  // ======================== 4. HEADLESS CMS & I18N (20) ========================
  'cms-reading-time': {
    category: 'Operator',
    label: 'Calculate article reading time',
    description: 'Estimate 220 WPM reading duration from article element text.',
    defaultParams: { sourceId: '', outputId: '' },
    fields: [fTarget('sourceId', 'Article'), fOut()],
    arch: { domain: 'cms', op: 'reading-time' },
  },
  'cms-heading-toc': {
    category: 'View',
    label: 'Build safe Table of Contents',
    description: 'Scan h2/h3 headings inside container and render safe text links.',
    defaultParams: { sourceId: '', targetId: '' },
    fields: [fTarget('sourceId', 'Article'), fTarget('targetId', 'TOC List')],
    arch: { domain: 'cms', op: 'heading-toc' },
  },
  'cms-tag-filter': {
    category: 'View',
    label: 'Filter CMS cards by category tag',
    description: 'Toggle visibility of children matching data-tag attribute.',
    defaultParams: { targetId: '', tag: 'all' },
    fields: [fTarget('targetId', 'Collection'), fRect('tag', 'Tag', 'all')],
    arch: { domain: 'cms', op: 'tag-filter' },
  },
  'cms-status-badge': {
    category: 'View',
    label: 'Display Draft / Published status',
    description: 'Update editorial workflow pill safely via textContent.',
    defaultParams: { status: 'Published', outputId: '' },
    fields: [fRect('status', 'Status', 'Published'), fOut()],
    arch: { domain: 'cms', op: 'status-badge' },
  },
  'cms-i18n-swap': {
    category: 'View',
    label: 'Switch localized UI text bundle',
    description: 'Apply language preference and update [data-i18n-en/es/fr] nodes.',
    defaultParams: { lang: 'en', storageKey: 'kl_lang' },
    fields: [fPill('lang', 'Lang', 'en'), fRect('storageKey', 'Key', 'kl_lang')],
    arch: { domain: 'cms', op: 'i18n-swap' },
  },
  'cms-rtl-toggle': {
    category: 'View',
    label: 'Switch LTR / RTL document direction',
    description: 'Update document.documentElement.dir cleanly between ltr and rtl.',
    defaultParams: { dir: 'auto' },
    fields: [fPill('dir', 'Dir', 'ltr | rtl | auto')],
    arch: { domain: 'cms', op: 'rtl-toggle' },
  },
  'cms-canonical-sync': {
    category: 'View',
    label: 'Update canonical link href',
    description: 'Keep rel="canonical" link synchronized with active route.',
    defaultParams: { path: '' },
    fields: [fRect('path', 'Path', '/article.html')],
    arch: { domain: 'cms', op: 'canonical-sync' },
  },
  'cms-og-preview': {
    category: 'View',
    label: 'Update meta description dynamically',
    description: 'Write safe text into meta[name="description"] for client state.',
    defaultParams: { summary: 'Product overview' },
    fields: [fWide('summary', 'Summary', 'Product overview')],
    arch: { domain: 'cms', op: 'og-preview' },
  },
  'cms-prose-render': {
    category: 'View',
    label: 'Render plain multi-paragraph prose',
    description: 'Split double-newline prose into safe <p> textContent blocks.',
    defaultParams: { varName: 'articleBody', targetId: '' },
    fields: [fRect('varName', 'Body Var', 'articleBody'), fTarget('targetId', 'Prose Box')],
    arch: { domain: 'cms', op: 'prose-render' },
  },
  'cms-pagination-slice': {
    category: 'View',
    label: 'Paginate collection items slice',
    description: 'Show page N slice of collection children cleanly.',
    defaultParams: { targetId: '', pageSize: '6', pageVar: 'cmsPage' },
    fields: [fTarget('targetId', 'Grid'), fPill('pageSize', 'Size', '6'), fRect('pageVar', 'Page Var', 'cmsPage')],
    arch: { domain: 'cms', op: 'pagination-slice' },
  },
  'cms-sort-date': {
    category: 'View',
    label: 'Sort CMS cards newest-first',
    description: 'Reorder collection child nodes by data-date attribute descending.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Grid')],
    arch: { domain: 'cms', op: 'sort-date' },
  },
  'cms-search-highlight': {
    category: 'View',
    label: 'Filter & mark search matches safely',
    description: 'Filter cards matching search input text without HTML injection.',
    defaultParams: { inputId: '', targetId: '' },
    fields: [fInput(), fTarget('targetId', 'Grid')],
    arch: { domain: 'cms', op: 'search-highlight' },
  },
  'cms-author-filter': {
    category: 'View',
    label: 'Filter posts by author attribute',
    description: 'Toggle collection children matching data-author value.',
    defaultParams: { targetId: '', author: '' },
    fields: [fTarget('targetId', 'Grid'), fRect('author', 'Author', '')],
    arch: { domain: 'cms', op: 'author-filter' },
  },
  'cms-related-posts': {
    category: 'View',
    label: 'Show top N related collection rows',
    description: 'Cap visible secondary collection items to clean limit.',
    defaultParams: { targetId: '', limit: '3' },
    fields: [fTarget('targetId', 'Related Grid'), fPill('limit', 'Limit', '3')],
    arch: { domain: 'cms', op: 'related-posts' },
  },
  'cms-featured-toggle': {
    category: 'View',
    label: 'Filter featured-only collection',
    description: 'Display only children marked data-featured="true".',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Grid')],
    arch: { domain: 'cms', op: 'featured-toggle' },
  },
  'cms-archive-group': {
    category: 'View',
    label: 'Count entries inside collection grid',
    description: 'Display total collection count safely inside badge element.',
    defaultParams: { targetId: '', outputId: '' },
    fields: [fTarget('targetId', 'Grid'), fOut()],
    arch: { domain: 'cms', op: 'archive-group' },
  },
  'cms-excerpt-trim': {
    category: 'Operator',
    label: 'Truncate long text cleanly to excerpt',
    description: 'Trim long paragraph text to maxChars with clean ellipsis.',
    defaultParams: { targetId: '', maxChars: '140' },
    fields: [fTarget('targetId', 'Paragraph'), fPill('maxChars', 'Max Chars', '140')],
    arch: { domain: 'cms', op: 'excerpt-trim' },
  },
  'cms-slug-generate': {
    category: 'Operator',
    label: 'Generate clean URL slug from title',
    description: 'Normalize heading text into lowercase hyphenated URL slug.',
    defaultParams: { inputId: '', outputId: '' },
    fields: [fInput(), fOut()],
    arch: { domain: 'cms', op: 'slug-generate' },
  },
  'cms-word-counter': {
    category: 'View',
    label: 'Live word count from input or prose',
    description: 'Write live word tally from text input into counter element.',
    defaultParams: { inputId: '', outputId: '' },
    fields: [fInput(), fOut()],
    arch: { domain: 'cms', op: 'word-counter' },
  },
  'cms-collection-bind': {
    category: 'Network',
    label: 'Load static CMS collection JSON',
    description: 'Fetch data/<slug>.json with window.__KAALON_CMS__ offline fallback.',
    defaultParams: { slug: 'posts', targetId: '' },
    fields: [fRect('slug', 'Collection Slug', 'posts'), fTarget('targetId', 'Container')],
    arch: { domain: 'cms', op: 'collection-bind' },
  },

  // ======================== 5. ANALYTICS & TELEMETRY (20) ========================
  'ana-capture-utm': {
    category: 'Data',
    label: 'Capture UTM query parameters',
    description: 'Read utm_source, utm_medium, and utm_campaign into state & sessionStorage.',
    defaultParams: { storageKey: 'kl_utm' },
    fields: [fRect('storageKey', 'Key', 'kl_utm')],
    arch: { domain: 'ana', op: 'capture-utm' },
  },
  'ana-funnel-step': {
    category: 'Data',
    label: 'Record funnel milestone locally',
    description: 'Append timestamped funnel stage event to lists.funnelEvents.',
    defaultParams: { stepName: 'pricing_viewed' },
    fields: [fRect('stepName', 'Step', 'pricing_viewed')],
    arch: { domain: 'ana', op: 'funnel-step' },
  },
  'ana-scroll-milestone': {
    category: 'Data',
    label: 'Track 25/50/75/100% scroll depth',
    description: 'Record highest scroll percentage quartile reached cleanly.',
    defaultParams: { varName: 'maxScrollPct' },
    fields: [fRect('varName', 'Var', 'maxScrollPct')],
    arch: { domain: 'ana', op: 'scroll-milestone' },
  },
  'ana-cta-attribution': {
    category: 'Data',
    label: 'Save clicked CTA attribution tag',
    description: 'Store most recent CTA name cleanly in state.lastCta.',
    defaultParams: { ctaName: 'hero_primary' },
    fields: [fRect('ctaName', 'CTA Name', 'hero_primary')],
    arch: { domain: 'ana', op: 'cta-attribution' },
  },
  'ana-session-timer': {
    category: 'View',
    label: 'Display active session seconds',
    description: 'Compute seconds elapsed since page load cleanly.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'session-timer' },
  },
  'ana-form-dropoff': {
    category: 'Data',
    label: 'Log last focused form field',
    description: 'Record active input name to identify multi-step dropoff points.',
    defaultParams: { fieldName: 'email' },
    fields: [fRect('fieldName', 'Field Name', 'email')],
    arch: { domain: 'ana', op: 'form-dropoff' },
  },
  'ana-nav-timing': {
    category: 'Device',
    label: 'Read DOM load timing (ms)',
    description: 'Read Navigation Timing API load duration safely without network calls.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'nav-timing' },
  },
  'ana-error-counter': {
    category: 'Data',
    label: 'Increment client error counter',
    description: 'Maintain safe local error tally inside state.errorCount.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'error-counter' },
  },
  'ana-ab-exposure': {
    category: 'Data',
    label: 'Log experiment exposure once',
    description: 'Ensure A/B test exposure event records once per session.',
    defaultParams: { expId: 'hero_copy_v2' },
    fields: [fRect('expId', 'Experiment', 'hero_copy_v2')],
    arch: { domain: 'ana', op: 'ab-exposure' },
  },
  'ana-consent-beacon': {
    category: 'Network',
    label: 'Send consent-gated analytics beacon',
    description: 'Send analytics beacon only if kl_consent === "granted".',
    defaultParams: { endpoint: '/api/events', eventName: 'cta_click' },
    fields: [fWide('endpoint', 'Endpoint', '/api/events'), fRect('eventName', 'Event', 'cta_click')],
    arch: { domain: 'ana', op: 'consent-beacon' },
  },
  'ana-outbound-link': {
    category: 'Data',
    label: 'Record outbound link destination',
    description: 'Log destination domain hostname safely in state.lastOutbound.',
    defaultParams: { url: 'https://example.com' },
    fields: [fWide('url', 'URL', 'https://example.com')],
    arch: { domain: 'ana', op: 'outbound-link' },
  },
  'ana-video-milestone': {
    category: 'Media',
    label: 'Compute video completion percent',
    description: 'Store currentTime / duration percentage of target media element.',
    defaultParams: { targetId: '', outputId: '' },
    fields: [fTarget('targetId', 'Video'), fOut()],
    arch: { domain: 'ana', op: 'video-milestone' },
  },
  'ana-search-query': {
    category: 'List',
    label: 'Record site search query history',
    description: 'Append non-empty query string cleanly into lists.searchLogs.',
    defaultParams: { inputId: '' },
    fields: [fInput()],
    arch: { domain: 'ana', op: 'search-query' },
  },
  'ana-rage-guard': {
    category: 'Control',
    label: 'Prevent duplicate rapid clicks',
    description: 'Ignore clicks faster than windowMs cooldown cleanly.',
    defaultParams: { windowMs: '800', targetId: '' },
    fields: [fPill('windowMs', 'Ms', '800'), fTarget('targetId', 'Button')],
    arch: { domain: 'ana', op: 'rage-guard' },
  },
  'ana-viewport-bucket': {
    category: 'Device',
    label: 'Classify mobile / tablet / desktop',
    description: 'Write current breakpoint bucket cleanly into state.viewportBucket.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'viewport-bucket' },
  },
  'ana-referrer-classify': {
    category: 'Data',
    label: 'Classify document.referrer source',
    description: 'Categorize Direct, Same-Site, or External referral cleanly.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'referrer-classify' },
  },
  'ana-conversion-val': {
    category: 'Commerce',
    label: 'Record conversion value in state',
    description: 'Store formatted conversion amount for analytics checkout step.',
    defaultParams: { amountVar: 'cartSubtotal', currency: 'USD' },
    fields: [fRect('amountVar', 'Amount Var', 'cartSubtotal'), fPill('currency', 'Currency', 'USD')],
    arch: { domain: 'ana', op: 'conversion-val' },
  },
  'ana-clear-attrib': {
    category: 'Data',
    label: 'Reset stored UTM attribution',
    description: 'Clear UTM and referral tracking keys cleanly on opt-out.',
    defaultParams: { storageKey: 'kl_utm' },
    fields: [fRect('storageKey', 'Key', 'kl_utm')],
    arch: { domain: 'ana', op: 'clear-attrib' },
  },
  'ana-pageview-count': {
    category: 'Data',
    label: 'Increment session pageview counter',
    description: 'Track pages visited in sessionStorage cleanly.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'pageview-count' },
  },
  'ana-vitals-hint': {
    category: 'Device',
    label: 'Report first-paint timing metric',
    description: 'Read browser paint performance entries cleanly if supported.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ana', op: 'vitals-hint' },
  },

  // ======================== 6. BROWSER & OFFLINE PWA (20) ========================
  'pwa-online-status': {
    category: 'Device',
    label: 'Show Online / Offline banner status',
    description: 'Reflect navigator.onLine status safely into element.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'pwa', op: 'online-status' },
  },
  'pwa-install-bind': {
    category: 'Device',
    label: 'Trigger captured PWA install prompt',
    description: 'Show native install prompt if captured, else show status hint.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'pwa', op: 'install-bind' },
  },
  'pwa-wakelock-toggle': {
    category: 'Device',
    label: 'Request screen wake lock safely',
    description: 'Keep device screen awake during reader or presentation views.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'pwa', op: 'wakelock-toggle' },
  },
  'pwa-web-share': {
    category: 'Device',
    label: 'Web Share API with clipboard fallback',
    description: 'Share URL natively or copy cleanly when Web Share is absent.',
    defaultParams: { title: 'Shared Page', outputId: '' },
    fields: [fRect('title', 'Title', 'Shared Page'), fOut()],
    arch: { domain: 'pwa', op: 'web-share' },
  },
  'pwa-file-drop-guard': {
    category: 'Security',
    label: 'Validate dropped / selected file type',
    description: 'Verify file input extension & max byte size cleanly.',
    defaultParams: { inputId: '', maxMb: '5', outputId: '' },
    fields: [fInput(), fPill('maxMb', 'Max MB', '5'), fOut()],
    arch: { domain: 'pwa', op: 'file-drop-guard' },
  },
  'pwa-image-dimensions': {
    category: 'Media',
    label: 'Display natural image pixel dimensions',
    description: 'Read naturalWidth x naturalHeight of an image element.',
    defaultParams: { targetId: '', outputId: '' },
    fields: [fTarget('targetId', 'Image'), fOut()],
    arch: { domain: 'pwa', op: 'image-dimensions' },
  },
  'pwa-export-table-csv': {
    category: 'Data',
    label: 'Export HTML <table> rows to CSV',
    description: 'Serialize table cells cleanly and trigger local CSV download.',
    defaultParams: { targetId: '', filename: 'export.csv' },
    fields: [fTarget('targetId', 'Table'), fRect('filename', 'Filename', 'export.csv')],
    arch: { domain: 'pwa', op: 'export-table-csv' },
  },
  'pwa-print-trigger': {
    category: 'Device',
    label: 'Trigger clean page print dialog',
    description: 'Invoke window.print() cleanly from any button.',
    defaultParams: {},
    fields: [],
    arch: { domain: 'pwa', op: 'print-trigger' },
  },
  'pwa-network-hint': {
    category: 'Device',
    label: 'Read effective network connection tier',
    description: 'Read navigator.connection effectiveType safely with fallback.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'pwa', op: 'network-hint' },
  },
  'pwa-fullscreen-toggle': {
    category: 'Device',
    label: 'Toggle fullscreen for element',
    description: 'Enter or exit fullscreen cleanly on target stage.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Stage')],
    arch: { domain: 'pwa', op: 'fullscreen-toggle' },
  },
  'pwa-vibrate-pulse': {
    category: 'Device',
    label: 'Trigger subtle haptic pulse',
    description: 'Call navigator.vibrate safely if device supports haptics.',
    defaultParams: { ms: '25' },
    fields: [fPill('ms', 'Duration ms', '25')],
    arch: { domain: 'pwa', op: 'vibrate-pulse' },
  },
  'pwa-storage-quota': {
    category: 'Device',
    label: 'Check browser storage estimate',
    description: 'Read navigator.storage.estimate() safely and show MB used.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'pwa', op: 'storage-quota' },
  },
  'pwa-orientation-hint': {
    category: 'Device',
    label: 'Detect portrait vs landscape layout',
    description: 'Store screen orientation string into state and output element.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'pwa', op: 'orientation-hint' },
  },
  'pwa-clipboard-read': {
    category: 'Device',
    label: 'Paste text from clipboard safely',
    description: 'Read clipboard text into input/element when user clicks Paste.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Input/Box')],
    arch: { domain: 'pwa', op: 'clipboard-read' },
  },
  'pwa-reorder-save': {
    category: 'Data',
    label: 'Persist container child order IDs',
    description: 'Save data-kaalon-id order array cleanly into localStorage.',
    defaultParams: { targetId: '', storageKey: 'kl_item_order' },
    fields: [fTarget('targetId', 'List Container'), fRect('storageKey', 'Key', 'kl_item_order')],
    arch: { domain: 'pwa', op: 'reorder-save' },
  },
  'pwa-dark-listen': {
    category: 'View',
    label: 'Sync with OS color-scheme preference',
    description: 'Detect prefers-color-scheme: dark cleanly on page load.',
    defaultParams: { varName: 'osPrefersDark' },
    fields: [fRect('varName', 'Var', 'osPrefersDark')],
    arch: { domain: 'pwa', op: 'dark-listen' },
  },
  'pwa-shortcut-bind': {
    category: 'Control',
    label: 'Bind keyboard focus shortcut',
    description: 'Focus search input cleanly when visitor presses "/" key.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Search Input')],
    arch: { domain: 'pwa', op: 'shortcut-bind' },
  },
  'pwa-idle-detect': {
    category: 'Data',
    label: 'Record last user interaction time',
    description: 'Store timestamp of active user click or keypress in state.',
    defaultParams: { varName: 'lastActiveAt' },
    fields: [fRect('varName', 'Var', 'lastActiveAt')],
    arch: { domain: 'pwa', op: 'idle-detect' },
  },
  'pwa-tab-pause': {
    category: 'Media',
    label: 'Pause media when tab becomes hidden',
    description: 'Listen for visibilitychange and pause target audio/video cleanly.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Media')],
    arch: { domain: 'pwa', op: 'tab-pause' },
  },
  'pwa-badge-count': {
    category: 'Device',
    label: 'Set installed app icon badge count',
    description: 'Call navigator.setAppBadge cleanly when PWA supports badging.',
    defaultParams: { count: '1' },
    fields: [fPill('count', 'Count', '1')],
    arch: { domain: 'pwa', op: 'badge-count' },
  },

  // ======================== 7. AUTOMATION & PIPELINES (20) ========================
  'wf-rule-router': {
    category: 'Control',
    label: 'Route state value to target branch',
    description: 'Evaluate value equality and write matched route label.',
    defaultParams: { varName: 'status', expected: 'approved', routeOut: 'next_step', outputId: '' },
    fields: [fRect('varName', 'Var', 'status'), fRect('expected', 'Match', 'approved'), fRect('routeOut', 'Result', 'next_step'), fOut()],
    arch: { domain: 'wf', op: 'rule-router' },
  },
  'wf-approval-step': {
    category: 'Control',
    label: 'Advance approval workflow state',
    description: 'Move workflow status cleanly through Draft -> Review -> Approved.',
    defaultParams: { varName: 'approvalState', outputId: '' },
    fields: [fRect('varName', 'Var', 'approvalState'), fOut()],
    arch: { domain: 'wf', op: 'approval-step' },
  },
  'wf-batch-map': {
    category: 'List',
    label: 'Normalize items across state list',
    description: 'Trim string rows in a named state list safely.',
    defaultParams: { listName: 'batchItems' },
    fields: [fRect('listName', 'List', 'batchItems')],
    arch: { domain: 'wf', op: 'batch-map' },
  },
  'wf-rate-cooldown': {
    category: 'Control',
    label: 'Client cooldown gate (per key)',
    description: 'Track timestamp cooldown cleanly and skip if invoked too soon.',
    defaultParams: { key: 'submit_cooldown', seconds: '10', outputId: '' },
    fields: [fRect('key', 'Key', 'submit_cooldown'), fPill('seconds', 'Seconds', '10'), fOut()],
    arch: { domain: 'wf', op: 'rate-cooldown' },
  },
  'wf-idempotency-uuid': {
    category: 'Data',
    label: 'Generate idempotency request key',
    description: 'Generate crypto.randomUUID() with timestamp fallback safely.',
    defaultParams: { varName: 'idempotencyKey' },
    fields: [fRect('varName', 'Var', 'idempotencyKey')],
    arch: { domain: 'wf', op: 'idempotency-uuid' },
  },
  'wf-dlq-save': {
    category: 'Data',
    label: 'Queue failed payload to dead-letter list',
    description: 'Persist failed workflow payload locally for later replay.',
    defaultParams: { payloadVar: 'payload', storageKey: 'kl_dlq' },
    fields: [fRect('payloadVar', 'Payload Var', 'payload'), fRect('storageKey', 'Key', 'kl_dlq')],
    arch: { domain: 'wf', op: 'dlq-save' },
  },
  'wf-schedule-check': {
    category: 'Control',
    label: 'Check active campaign date window',
    description: 'Set state.campaignActive true only between start and end ISO dates.',
    defaultParams: { startIso: '2026-01-01', endIso: '2027-12-31', outputId: '' },
    fields: [fRect('startIso', 'Start', '2026-01-01'), fRect('endIso', 'End', '2027-12-31'), fOut()],
    arch: { domain: 'wf', op: 'schedule-check' },
  },
  'wf-diff-summary': {
    category: 'Operator',
    label: 'Compare old vs new draft values',
    description: 'Report changed field count cleanly between two state variables.',
    defaultParams: { aVar: 'draftPrev', bVar: 'draftNext', outputId: '' },
    fields: [fRect('aVar', 'Prev Var', 'draftPrev'), fRect('bVar', 'Next Var', 'draftNext'), fOut()],
    arch: { domain: 'wf', op: 'diff-summary' },
  },
  'wf-schema-check': {
    category: 'Control',
    label: 'Verify required JSON keys exist',
    description: 'Ensure payload contains comma-separated required keys.',
    defaultParams: { payloadVar: 'payload', keysCsv: 'email,name', outputId: '' },
    fields: [fRect('payloadVar', 'Var', 'payload'), fWide('keysCsv', 'Required Keys', 'email,name'), fOut()],
    arch: { domain: 'wf', op: 'schema-check' },
  },
  'wf-retry-counter': {
    category: 'Control',
    label: 'Increment bounded retry counter',
    description: 'Track retry attempts safely up to maxAttempts limit.',
    defaultParams: { varName: 'retries', maxAttempts: '3', outputId: '' },
    fields: [fRect('varName', 'Var', 'retries'), fPill('maxAttempts', 'Max', '3'), fOut()],
    arch: { domain: 'wf', op: 'retry-counter' },
  },
  'wf-circuit-reset': {
    category: 'Data',
    label: 'Reset API circuit breaker flag',
    description: 'Clear open circuit breaker state after recovery.',
    defaultParams: { varName: 'circuitOpen', outputId: '' },
    fields: [fRect('varName', 'Flag Var', 'circuitOpen'), fOut()],
    arch: { domain: 'wf', op: 'circuit-reset' },
  },
  'wf-step-progress': {
    category: 'View',
    label: 'Compute pipeline step completion %',
    description: 'Calculate percent complete from step/total and update width.',
    defaultParams: { stepVar: 'formStep', totalSteps: '5', targetId: '' },
    fields: [fRect('stepVar', 'Step Var', 'formStep'), fPill('totalSteps', 'Total', '5'), fTarget('targetId', 'Progress Bar')],
    arch: { domain: 'wf', op: 'step-progress' },
  },
  'wf-webhook-header': {
    category: 'Network',
    label: 'POST signed idempotency webhook',
    description: 'Send JSON POST with X-Idempotency-Key header cleanly.',
    defaultParams: { endpoint: '/api/webhook', payloadVar: 'payload', outputId: '' },
    fields: [fWide('endpoint', 'Endpoint', '/api/webhook'), fRect('payloadVar', 'Payload Var', 'payload'), fOut()],
    arch: { domain: 'wf', op: 'webhook-header' },
  },
  'wf-payload-sanitize': {
    category: 'Security',
    label: 'Strip angle brackets from input',
    description: 'Sanitize plain text input cleanly before saving into state.',
    defaultParams: { inputId: '', varName: 'cleanText' },
    fields: [fInput(), fRect('varName', 'Var', 'cleanText')],
    arch: { domain: 'wf', op: 'payload-sanitize' },
  },
  'wf-template-interp': {
    category: 'Operator',
    label: 'Format confirmation summary text',
    description: 'Join current state values into clean status text.',
    defaultParams: { prefix: 'Saved record', varName: 'idempotencyKey', outputId: '' },
    fields: [fRect('prefix', 'Prefix', 'Saved record'), fRect('varName', 'Var', 'idempotencyKey'), fOut()],
    arch: { domain: 'wf', op: 'template-interp' },
  },
  'wf-fallback-chain': {
    category: 'Network',
    label: 'Fetch primary endpoint with backup',
    description: 'Try primary URL and fall back automatically to secondary URL.',
    defaultParams: { primary: '/api/v1/feed', backup: '/data/fallback.json', outputId: '' },
    fields: [fWide('primary', 'Primary', '/api/v1/feed'), fWide('backup', 'Backup', '/data/fallback.json'), fOut()],
    arch: { domain: 'wf', op: 'fallback-chain' },
  },
  'wf-debounce-submit': {
    category: 'Control',
    label: 'Disable button briefly on click',
    description: 'Lock submit trigger for ms milliseconds to stop double submits.',
    defaultParams: { targetId: '', ms: '1500' },
    fields: [fTarget('targetId', 'Button'), fPill('ms', 'Lock ms', '1500')],
    arch: { domain: 'wf', op: 'debounce-submit' },
  },
  'wf-lock-submit': {
    category: 'Control',
    label: 'Toggle form busy attribute',
    description: 'Set aria-busy="true" and disable inputs during submission.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Form')],
    arch: { domain: 'wf', op: 'lock-submit' },
  },
  'wf-queue-flush': {
    category: 'Network',
    label: 'Replay saved local dead-letter queue',
    description: 'Flush queued payloads cleanly when browser returns online.',
    defaultParams: { endpoint: '/api/sync', storageKey: 'kl_dlq', outputId: '' },
    fields: [fWide('endpoint', 'Endpoint', '/api/sync'), fRect('storageKey', 'Key', 'kl_dlq'), fOut()],
    arch: { domain: 'wf', op: 'queue-flush' },
  },
  'wf-audit-append': {
    category: 'Data',
    label: 'Append local audit trail item',
    description: 'Record timestamped operator action cleanly into lists.auditLog.',
    defaultParams: { action: 'settings_saved' },
    fields: [fRect('action', 'Action', 'settings_saved')],
    arch: { domain: 'wf', op: 'audit-append' },
  },

  // ======================== 8. COLLABORATION & REALTIME (20) ========================
  'collab-broadcast-sync': {
    category: 'Data',
    label: 'Broadcast state update across tabs',
    description: 'Post message across same-origin browser tabs via BroadcastChannel.',
    defaultParams: { channel: 'kaalon_sync', message: 'refresh' },
    fields: [fRect('channel', 'Channel', 'kaalon_sync'), fRect('message', 'Message', 'refresh')],
    arch: { domain: 'collab', op: 'broadcast-sync' },
  },
  'collab-optimistic-roll': {
    category: 'Network',
    label: 'Optimistic label update + rollback',
    description: 'Update element text optimistically and revert cleanly if POST fails.',
    defaultParams: { targetId: '', nextText: 'Saved', endpoint: '/api/save' },
    fields: [fTarget('targetId', 'Target'), fRect('nextText', 'Next Text', 'Saved'), fWide('endpoint', 'Endpoint', '/api/save')],
    arch: { domain: 'collab', op: 'optimistic-roll' },
  },
  'collab-unread-badge': {
    category: 'View',
    label: 'Update unread notification badge',
    description: 'Increment or set badge count and toggle hidden attribute cleanly.',
    defaultParams: { targetId: '', delta: '1' },
    fields: [fTarget('targetId', 'Badge'), fPill('delta', 'Delta', '1')],
    arch: { domain: 'collab', op: 'unread-badge' },
  },
  'collab-notify-fallback': {
    category: 'View',
    label: 'Desktop notification with notice fallback',
    description: 'Show status notice without crashing if Notification API is denied.',
    defaultParams: { message: 'Update received', outputId: '' },
    fields: [fWide('message', 'Message', 'Update received'), fOut()],
    arch: { domain: 'collab', op: 'notify-fallback' },
  },
  'collab-presence-ping': {
    category: 'Network',
    label: 'Send active workspace heartbeat',
    description: 'POST lightweight presence heartbeat silently with safe error catch.',
    defaultParams: { endpoint: '/api/presence' },
    fields: [fWide('endpoint', 'Endpoint', '/api/presence')],
    arch: { domain: 'collab', op: 'presence-ping' },
  },
  'collab-comment-append': {
    category: 'View',
    label: 'Append plain comment row safely',
    description: 'Create safe DOM comment paragraph inside feed container (no innerHTML).',
    defaultParams: { inputId: '', targetId: '' },
    fields: [fInput(), fTarget('targetId', 'Comment Feed')],
    arch: { domain: 'collab', op: 'comment-append' },
  },
  'collab-typing-clear': {
    category: 'View',
    label: 'Hide typing indicator safely',
    description: 'Mark typing indicator element hidden when input clears.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Indicator')],
    arch: { domain: 'collab', op: 'typing-clear' },
  },
  'collab-cursor-pill': {
    category: 'View',
    label: 'Display active editor role chip',
    description: 'Write active collaborator label cleanly into chip element.',
    defaultParams: { memberName: 'Editor', outputId: '' },
    fields: [fRect('memberName', 'Name', 'Editor'), fOut()],
    arch: { domain: 'collab', op: 'cursor-pill' },
  },
  'collab-version-check': {
    category: 'Control',
    label: 'Detect revision mismatch warning',
    description: 'Compare local version against server version cleanly.',
    defaultParams: { localVar: 'localRev', remoteVar: 'remoteRev', outputId: '' },
    fields: [fRect('localVar', 'Local Var', 'localRev'), fRect('remoteVar', 'Remote Var', 'remoteRev'), fOut()],
    arch: { domain: 'collab', op: 'version-check' },
  },
  'collab-activity-prepend': {
    category: 'View',
    label: 'Prepend entry to activity stream',
    description: 'Insert newest plain text activity line at top of container.',
    defaultParams: { message: 'Member joined workspace', targetId: '' },
    fields: [fWide('message', 'Entry', 'Member joined workspace'), fTarget('targetId', 'Stream')],
    arch: { domain: 'collab', op: 'activity-prepend' },
  },
  'collab-mention-parse': {
    category: 'Operator',
    label: 'Extract @mentions from draft text',
    description: 'Parse clean @handle tokens from input into lists.mentions.',
    defaultParams: { inputId: '' },
    fields: [fInput()],
    arch: { domain: 'collab', op: 'mention-parse' },
  },
  'collab-reaction-toggle': {
    category: 'View',
    label: 'Toggle upvote / reaction counter',
    description: 'Flip pressed state and adjust numeric counter cleanly.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Counter Btn')],
    arch: { domain: 'collab', op: 'reaction-toggle' },
  },
  'collab-thread-collapse': {
    category: 'View',
    label: 'Collapse or expand reply thread',
    description: 'Toggle hidden attribute cleanly on thread container.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Thread Box')],
    arch: { domain: 'collab', op: 'thread-collapse' },
  },
  'collab-read-receipt': {
    category: 'Data',
    label: 'Mark message thread read timestamp',
    description: 'Store current ISO timestamp in localStorage under thread key.',
    defaultParams: { storageKey: 'kl_thread_read' },
    fields: [fRect('storageKey', 'Key', 'kl_thread_read')],
    arch: { domain: 'collab', op: 'read-receipt' },
  },
  'collab-draft-sync': {
    category: 'Data',
    label: 'Mirror composer draft across tabs',
    description: 'Persist composer text into localStorage on input cleanly.',
    defaultParams: { inputId: '', storageKey: 'kl_shared_draft' },
    fields: [fInput(), fRect('storageKey', 'Key', 'kl_shared_draft')],
    arch: { domain: 'collab', op: 'draft-sync' },
  },
  'collab-edit-lock': {
    category: 'Control',
    label: 'Toggle read-only editing lock',
    description: 'Flip disabled attribute on target form control cleanly.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Field')],
    arch: { domain: 'collab', op: 'edit-lock' },
  },
  'collab-avatar-list': {
    category: 'View',
    label: 'Update active collaborators count',
    description: 'Format collaborator list length cleanly into pill badge.',
    defaultParams: { listName: 'members', outputId: '' },
    fields: [fRect('listName', 'List', 'members'), fOut()],
    arch: { domain: 'collab', op: 'avatar-list' },
  },
  'collab-filter-unread': {
    category: 'View',
    label: 'Show only unread thread items',
    description: 'Filter feed children where data-unread="true".',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Inbox List')],
    arch: { domain: 'collab', op: 'filter-unread' },
  },
  'collab-mute-channel': {
    category: 'Data',
    label: 'Toggle muted notifications flag',
    description: 'Flip state.channelMuted boolean cleanly and update button label.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'collab', op: 'mute-channel' },
  },
  'collab-pin-message': {
    category: 'View',
    label: 'Pin selected notice text to banner',
    description: 'Copy text from source element safely to pinned banner slot.',
    defaultParams: { sourceId: '', outputId: '' },
    fields: [fTarget('sourceId', 'Source'), fOut()],
    arch: { domain: 'collab', op: 'pin-message' },
  },

  // ======================== 9. INFRASTRUCTURE & OPS (20) ========================
  'ops-service-aggregate': {
    category: 'Cloud',
    label: 'Summarize multi-service health',
    description: 'Inspect child status indicators and display aggregate status.',
    defaultParams: { targetId: '', outputId: '' },
    fields: [fTarget('targetId', 'Services List'), fOut()],
    arch: { domain: 'ops', op: 'service-aggregate' },
  },
  'ops-maint-countdown': {
    category: 'View',
    label: 'Display maintenance notice timer',
    description: 'Render scheduled maintenance window countdown cleanly.',
    defaultParams: { minutes: '30', outputId: '' },
    fields: [fPill('minutes', 'Minutes', '30'), fOut()],
    arch: { domain: 'ops', op: 'maint-countdown' },
  },
  'ops-region-ping': {
    category: 'Network',
    label: 'Measure round-trip latency (ms)',
    description: 'Time a HEAD/GET request cleanly with offline fallback readout.',
    defaultParams: { endpoint: '/', outputId: '' },
    fields: [fWide('endpoint', 'Probe URL', '/'), fOut()],
    arch: { domain: 'ops', op: 'region-ping' },
  },
  'ops-gdpr-export': {
    category: 'Security',
    label: 'Download user local preferences JSON',
    description: 'Export Kaalon site localStorage keys as downloadable JSON.',
    defaultParams: { filename: 'my-data.json' },
    fields: [fRect('filename', 'Filename', 'my-data.json')],
    arch: { domain: 'ops', op: 'gdpr-export' },
  },
  'ops-cookie-matrix': {
    category: 'Security',
    label: 'Save granular cookie preference map',
    description: 'Persist analytics and preferences flags into localStorage cleanly.',
    defaultParams: { analytics: 'false', prefs: 'true' },
    fields: [fPill('analytics', 'Analytics', 'false'), fPill('prefs', 'Prefs', 'true')],
    arch: { domain: 'ops', op: 'cookie-matrix' },
  },
  'ops-sec-header-note': {
    category: 'Security',
    label: 'Inspect browser protocol HTTPS check',
    description: 'Display TLS protocol state cleanly into compliance badge.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ops', op: 'sec-header-note' },
  },
  'ops-killswitch-read': {
    category: 'Cloudflare',
    label: 'Poll remote kill-switch flag',
    description: 'Fetch feature flag JSON cleanly and hide gated UI when disabled.',
    defaultParams: { endpoint: '/api/flags', targetId: '' },
    fields: [fWide('endpoint', 'Flags URL', '/api/flags'), fTarget('targetId', 'Feature')],
    arch: { domain: 'ops', op: 'killswitch-read' },
  },
  'ops-cache-bust': {
    category: 'Operator',
    label: 'Append cache-bust timestamp to src',
    description: 'Refresh an image or frame element URL safely without duplicate params.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Image/Frame')],
    arch: { domain: 'ops', op: 'cache-bust' },
  },
  'ops-backup-download': {
    category: 'Data',
    label: 'Export runtime state snapshot JSON',
    description: 'Download current runtime state & lists cleanly as JSON.',
    defaultParams: { filename: 'state-backup.json' },
    fields: [fRect('filename', 'Filename', 'state-backup.json')],
    arch: { domain: 'ops', op: 'backup-download' },
  },
  'ops-dismiss-incident': {
    category: 'View',
    label: 'Dismiss incident banner by ID',
    description: 'Hide incident notice and persist dismissed incident ID.',
    defaultParams: { targetId: '', incidentId: 'inc-1' },
    fields: [fTarget('targetId', 'Banner'), fRect('incidentId', 'Incident ID', 'inc-1')],
    arch: { domain: 'ops', op: 'dismiss-incident' },
  },
  'ops-health-retry': {
    category: 'Network',
    label: 'Probe health URL and update chip',
    description: 'Check endpoint HTTP status cleanly and write Healthy / Degraded.',
    defaultParams: { endpoint: '/api/health', outputId: '' },
    fields: [fWide('endpoint', 'Health URL', '/api/health'), fOut()],
    arch: { domain: 'ops', op: 'health-retry' },
  },
  'ops-uptime-calc': {
    category: 'Operator',
    label: 'Calculate SLA uptime percentage',
    description: 'Compute 30-day availability % from downtime minutes cleanly.',
    defaultParams: { downtimeMins: '12', outputId: '' },
    fields: [fPill('downtimeMins', 'Down Mins', '12'), fOut()],
    arch: { domain: 'ops', op: 'uptime-calc' },
  },
  'ops-env-badge': {
    category: 'View',
    label: 'Detect localhost vs production host',
    description: 'Write Preview vs Production environment label into badge element.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ops', op: 'env-badge' },
  },
  'ops-log-filter': {
    category: 'View',
    label: 'Filter log rows by severity level',
    description: 'Show log items matching ERROR / WARN / ALL attribute.',
    defaultParams: { targetId: '', level: 'ALL' },
    fields: [fTarget('targetId', 'Log Feed'), fPill('level', 'Level', 'ERROR | WARN | ALL')],
    arch: { domain: 'ops', op: 'log-filter' },
  },
  'ops-support-bundle': {
    category: 'Device',
    label: 'Copy safe diagnostic info summary',
    description: 'Copy viewport, URL path, and userAgent without secrets to clipboard.',
    defaultParams: { outputId: '' },
    fields: [fOut()],
    arch: { domain: 'ops', op: 'support-bundle' },
  },
  'ops-release-banner': {
    category: 'View',
    label: 'Show release note banner once',
    description: 'Reveal release strip unless version was already acknowledged.',
    defaultParams: { targetId: '', version: '2.2.0' },
    fields: [fTarget('targetId', 'Banner'), fPill('version', 'Version', '2.2.0')],
    arch: { domain: 'ops', op: 'release-banner' },
  },
  'ops-sla-chip': {
    category: 'View',
    label: 'Format latency threshold status pill',
    description: 'Label latency under 200ms as Normal, higher as Slow.',
    defaultParams: { msVar: 'latencyMs', outputId: '' },
    fields: [fRect('msVar', 'Latency Var', 'latencyMs'), fOut()],
    arch: { domain: 'ops', op: 'sla-chip' },
  },
  'ops-failover-switch': {
    category: 'Network',
    label: 'Switch active API base URL',
    description: 'Set state.apiBaseUrl to backup origin cleanly for manual failover.',
    defaultParams: { backupBase: 'https://backup.example.com', outputId: '' },
    fields: [fWide('backupBase', 'Backup URL', 'https://backup.example.com'), fOut()],
    arch: { domain: 'ops', op: 'failover-switch' },
  },
  'ops-diag-ping': {
    category: 'Network',
    label: 'Check CDN edge status endpoint',
    description: 'Fetch lightweight status endpoint and write HTTP code safely.',
    defaultParams: { endpoint: '/cdn-cgi/trace', outputId: '' },
    fields: [fWide('endpoint', 'Trace URL', '/cdn-cgi/trace'), fOut()],
    arch: { domain: 'ops', op: 'diag-ping' },
  },
  'ops-ratelimit-read': {
    category: 'Network',
    label: 'Inspect API rate-limit remaining header',
    description: 'Fetch endpoint and read X-RateLimit-Remaining cleanly.',
    defaultParams: { endpoint: '/api/status', outputId: '' },
    fields: [fWide('endpoint', 'Endpoint', '/api/status'), fOut()],
    arch: { domain: 'ops', op: 'ratelimit-read' },
  },
};

export const ENTERPRISE_LOGIC_SPECS: LogicBlockSpec[] = (
  Object.keys(ENT_LOGIC_META) as EnterpriseLogicBlockKind[]
).map((kind) => {
  const m = ENT_LOGIC_META[kind];
  return {
    kind,
    category: m.category,
    shape: 'stack',
    label: m.label,
    description: m.description,
    defaultParams: m.defaultParams,
    fields: m.fields,
  };
});

function compileEnterpriseBody(
  block: LogicBlock,
  meta: EnterpriseBlockMeta,
  pad: string,
  h: ExtendedCompileHelpers
): string[] {
  const p = block.params ?? {};
  const s = (k: string, fb = '') => JSON.stringify(p[k] !== undefined && p[k] !== '' ? p[k] : fb);
  const v = (k: string, fb: string) => JSON.stringify(h.safeIdent(p[k] || fb, fb));
  const sel = (k: string) => JSON.stringify(h.selectorForId(p[k] || ''));
  const num = (k: string, fb: number) => {
    const n = Number(p[k] ?? fb);
    return Number.isFinite(n) ? n : fb;
  };
  const { op } = meta.arch;

  switch (meta.arch.domain) {
    case 'crm':
      switch (op) {
        case 'lead-score':
          return [`${pad}const _b = Number(state[${v('budgetVar', 'budget')}] || 0); const _sz = Number(state[${v('sizeVar', 'teamSize')}] || 0); const _sc = Math.min(100, Math.round((_b >= 1000 ? 40 : 15) + (_sz >= 10 ? 40 : 20))); state[${v('varName', 'leadScore')}] = _sc; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _sc + ' / 100';`];
        case 'ticket-priority':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _txt = String(_i && 'value' in _i ? _i.value : state.inputValue || '').toLowerCase(); const _p = /outage|down|urgent|security/.test(_txt) ? 'P1 Critical' : (/billing|bug/.test(_txt) ? 'P2 High' : 'P3 Normal'); state[${v('varName', 'ticketPriority')}] = _p; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _p;`];
        case 'sla-timer':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = ${Math.max(1, num('minutes', 60))} + 'm SLA';`];
        case 'pipeline-stage':
          return [`${pad}state[${v('varName', 'dealStage')}] = ${s('stage', 'Qualified')}; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = String(state[${v('varName', 'dealStage')}]);`];
        case 'contact-dedupe':
          return [`${pad}const _ln = ${v('listName', 'contacts')}; const _arr = Array.isArray(lists[_ln]) ? lists[_ln] : []; const _seen = new Set(); lists[_ln] = _arr.filter(x => { const _k = String(x?.email || x || '').trim().toLowerCase(); if (!_k || _seen.has(_k)) return false; _seen.add(_k); return true; });`];
        case 'weighted-forecast':
          return [`${pad}const _amt = Number(state[${v('amountVar', 'dealAmount')}] || 0); const _wv = Math.round(_amt * (${Math.max(0, Math.min(100, num('prob', 60)))} / 100)); state[${v('varName', 'weightedValue')}] = _wv; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _wv;`];
        case 'pin-note':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _txt = String(_i && 'value' in _i ? _i.value : state.inputValue || ''); localStorage.setItem(${s('storageKey', 'kl_crm_note')}, _txt); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _txt;`];
        case 'escalate-ticket':
          return [`${pad}fetch(${s('endpoint', '/api/tickets/escalate')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticketId: state[${v('ticketIdVar', 'ticketId')}] || 'new' }) }).then(() => { const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Escalated'; }).catch(() => { const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Queued offline'; });`];
        case 'csat-submit':
          return [`${pad}fetch(${s('endpoint', '/api/csat')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ score: ${Math.max(1, Math.min(5, num('rating', 5)))} }) }).catch(() => {}); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Feedback recorded (' + ${Math.max(1, Math.min(5, num('rating', 5)))} + '/5)';`];
        case 'assign-owner':
          return [`${pad}const _pool = ${s('ownersCsv', 'Alex,Jordan,Sam')}.split(',').map(x => x.trim()).filter(Boolean); const _idx = Number(state._rrIdx || 0) % Math.max(1, _pool.length); state._rrIdx = _idx + 1; const _pick = _pool[_idx] || 'Unassigned'; state[${v('varName', 'assignedOwner')}] = _pick; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _pick;`];
        case 'tag-contact':
          return [`${pad}const _ln = ${v('listName', 'contactTags')}; const _cur = Array.isArray(lists[_ln]) ? lists[_ln] : []; const _tg = ${s('tag', 'enterprise')}; if (!_cur.includes(_tg)) _cur.push(_tg); lists[_ln] = _cur;`];
        case 'merge-fields':
          return [`${pad}const _outStr = ${s('template', 'Hello {{name}}')}.replace(/\\{\\{\\s*([A-Za-z0-9_]+)\\s*\\}\\}/g, (_, k) => String(state[k] ?? '')); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _outStr;`];
        case 'deal-probability':
          return [`${pad}const _st = String(state[${v('stageVar', 'dealStage')}] || '').toLowerCase(); const _pr = _st.includes('won') ? 100 : (_st.includes('prop') ? 60 : (_st.includes('qual') ? 35 : 15)); state[${v('varName', 'winProb')}] = _pr; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _pr + '%';`];
        case 'churn-flag':
          return [`${pad}const _risk = Number(state[${v('daysVar', 'inactiveDays')}] || 0) >= ${Math.max(1, num('threshold', 30))}; state.churnRisk = _risk; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _risk ? 'Churn Risk' : 'Active';`];
        case 'renewal-reminder':
          return [`${pad}const _ms = Date.parse(${s('isoDate', '2027-01-15')}) - Date.now(); const _d = Number.isFinite(_ms) ? Math.max(0, Math.ceil(_ms / 86400000)) : 0; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _d + ' days until renewal';`];
        case 'activity-log':
          return [`${pad}const _entry = new Date().toLocaleTimeString() + ' - ' + ${s('summary', 'Status updated')}; lists.crmTimeline = Array.isArray(lists.crmTimeline) ? [_entry, ...lists.crmTimeline] : [_entry]; const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) { const _row = document.createElement('div'); _row.textContent = _entry; _t.prepend(_row); }`];
        case 'filter-pipeline':
          return [`${pad}const _b = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _stg = ${s('stage', 'All')}.toLowerCase(); if (_b) { Array.from(_b.children).forEach(c => { const _cs = (c.getAttribute('data-stage') || '').toLowerCase(); c.style.display = _stg === 'all' || _cs === _stg ? '' : 'none'; }); }`];
        case 'export-leads':
          return [`${pad}const _blob = new Blob([JSON.stringify(lists[${v('listName', 'leads')}] || [], null, 2)], { type: 'application/json' }); const _a = document.createElement('a'); _a.href = URL.createObjectURL(_blob); _a.download = ${s('filename', 'leads.json')}; _a.click();`];
        case 'queue-depth':
          return [`${pad}const _l = ${sel('listId')} ? document.querySelector(${sel('listId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_l && _o) _o.textContent = Array.from(_l.children).filter(c => c.style.display !== 'none').length + ' open';`];
        default:
          return [`${pad}const _over = Number(state[${v('elapsedVar', 'elapsedMins')}] || 0) > ${Math.max(1, num('sla', 60))}; const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) { _t.setAttribute('data-overdue', String(_over)); if (_over) _t.style.borderColor = '#ef4444'; }`];
      }

    case 'cal':
      switch (op) {
        case 'slot-filter':
          return [`${pad}const _c = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _pd = ${s('period', 'all')}.toLowerCase(); if (_c) Array.from(_c.children).forEach(el => { el.style.display = _pd === 'all' || (el.textContent || '').toLowerCase().includes(_pd) ? '' : 'none'; });`];
        case 'timezone-convert':
          return [`${pad}const _dt = new Date(${s('iso', '2026-12-10T15:00:00Z')}); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o && !Number.isNaN(_dt.getTime())) _o.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: ${s('tz', 'UTC')} }).format(_dt);`];
        case 'end-time-calc':
          return [`${pad}const _end = new Date(Date.now() + ${Math.max(5, num('mins', 45))} * 60000); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });`];
        case 'conflict-guard':
          return [`${pad}const _slot = String(state[${v('slotVar', 'selectedSlot')}] || ''); const _taken = Array.isArray(lists.bookedSlots) && lists.bookedSlots.includes(_slot); state[${v('varName', 'slotAvailable')}] = !_taken; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _taken ? 'Slot already booked' : 'Slot available';`];
        case 'booking-token':
          return [`${pad}const _code = ${s('prefix', 'BK')} + '-' + Math.random().toString(36).slice(2, 8).toUpperCase(); state[${v('varName', 'bookingCode')}] = _code; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _code;`];
        case 'recurring-preview':
          return [`${pad}const _cnt = ${Math.max(1, Math.min(12, num('count', 4)))}; const _dates = Array.from({ length: _cnt }, (_, i) => new Date(Date.now() + i * 7 * 86400000).toLocaleDateString()); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _dates.join(', ');`];
        case 'cancel-cutoff':
          return [`${pad}const _hrs = ${Math.max(1, num('hoursRequired', 24))}; state[${v('varName', 'canCancel')}] = Number(state.hoursUntilEvent ?? 48) >= _hrs; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = state[${v('varName', 'canCancel')}] ? 'Self-cancel allowed' : 'Inside cutoff window';`];
        case 'capacity-badge':
          return [`${pad}const _rem = Math.max(0, ${Math.max(1, num('total', 20))} - Number(state[${v('bookedVar', 'bookedCount')}] || 0)); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _rem > 0 ? (_rem + ' spots left') : 'Waitlist only';`];
        case 'waitlist-join':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _em = String(_i && 'value' in _i ? _i.value : '').trim(); if (_em) { fetch(${s('endpoint', '/api/waitlist')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: _em }) }).catch(() => {}); } const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _em ? 'Added to waitlist' : 'Enter valid email';`];
        case 'download-ics':
          return [`${pad}const _now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'; const _end = new Date(Date.now() + ${Math.max(5, num('durationMins', 30))} * 60000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'; const _ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'DTSTART:' + _now, 'DTEND:' + _end, 'SUMMARY:' + ${s('title', 'Consultation')}, 'END:VEVENT', 'END:VCALENDAR'].join('\\r\\n'); const _a = document.createElement('a'); _a.href = URL.createObjectURL(new Blob([_ics], { type: 'text/calendar' })); _a.download = 'event.ics'; _a.click();`];
        case 'business-hours':
          return [`${pad}const _d = new Date(); const _ok = _d.getDay() >= 1 && _d.getDay() <= 5 && _d.getHours() >= ${num('startHr', 9)} && _d.getHours() < ${num('endHr', 17)}; state.inHours = _ok; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ok ? 'Team Online' : 'After Hours';`];
        case 'buffer-minutes':
          return [`${pad}state[${v('varName', 'blockedMinutes')}] = ${Math.max(5, num('duration', 30))} + ${Math.max(0, num('buffer', 10))};`];
        case 'blackout-date':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _val = String(_i && 'value' in _i ? _i.value : '').trim(); const _blk = ${s('holidaysCsv', '2026-12-25')}.split(',').map(x => x.trim()).includes(_val); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _blk ? 'Date unavailable (holiday)' : 'Date open';`];
        case 'duration-format':
          return [`${pad}const _m = Math.max(0, Math.round(Number(state[${v('minsVar', 'durationMins')}] || 90))); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = Math.floor(_m / 60) + 'h ' + (_m % 60) + 'm';`];
        case 'attendee-limit':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _n = Math.max(1, Math.min(${Math.max(1, num('maxGuests', 10))}, Math.round(Number(_i?.value || 1) || 1))); if (_i && 'value' in _i) _i.value = String(_n); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _n + ' attendee(s)';`];
        case 'reschedule-link':
          return [`${pad}const _u = ${s('path', '/reschedule.html')} + '?ref=' + encodeURIComponent(String(state[${v('codeVar', 'bookingCode')}] || 'pending')); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) { if ('href' in _o) _o.href = _u; _o.textContent = _u; }`];
        case 'reminder-offset':
          return [`${pad}localStorage.setItem(${s('storageKey', 'kl_reminder_mins')}, String(${Math.max(5, num('mins', 15))}));`];
        case 'week-align':
          return [`${pad}const _now = new Date(); const _diff = (_now.getDay() + 6) % 7; _now.setDate(_now.getDate() - _diff); const _iso = _now.toISOString().slice(0, 10); state[${v('varName', 'weekStartIso')}] = _iso; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _iso;`];
        case 'day-label':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _dt = new Date(String(_i?.value || Date.now())); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o && !Number.isNaN(_dt.getTime())) _o.textContent = _dt.toLocaleDateString(undefined, { weekday: 'long' });`];
        default:
          return [`${pad}const _exp = Date.now() + ${Math.max(1, num('holdMins', 5))} * 60000; sessionStorage.setItem('kl_slot_hold', JSON.stringify({ slot: state[${v('slotVar', 'selectedSlot')}] || 'pending', exp: _exp })); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Slot held for ' + ${Math.max(1, num('holdMins', 5))} + 'm';`];
      }

    case 'bill':
      switch (op) {
        case 'seat-proration':
          return [`${pad}const _est = Number((${Math.max(1, num('seats', 2))} * ${Math.max(0, num('unitPrice', 19))} * (${Math.max(0, num('daysLeft', 15))} / 30)).toFixed(2)); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _est.toFixed(2) + ' prorated';`];
        case 'usage-overage':
          return [`${pad}const _extra = Math.max(0, Number(state[${v('usedVar', 'usageCount')}] || 0) - ${Math.max(0, num('included', 1000))}); const _fee = _extra * ${Math.max(0, num('rate', 0.01))}; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _fee.toFixed(2);`];
        case 'cycle-toggle':
          return [`${pad}state.billingAnnual = !state.billingAnnual; const _mo = ${Math.max(0, num('baseMonthly', 49))}; const _eff = state.billingAnnual ? (_mo * (1 - ${Math.max(0, Math.min(90, num('discountPct', 20)))} / 100)) : _mo; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _eff.toFixed(0) + '/mo (' + (state.billingAnnual ? 'Annual' : 'Monthly') + ')';`];
        case 'quota-guard':
          return [`${pad}const _over = Number(state[${v('usedVar', 'usageCount')}] || 0) >= ${Math.max(1, num('maxQuota', 100))}; state.quotaExceeded = _over; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _over ? 'Plan quota reached' : 'Within quota';`];
        case 'metered-counter':
          return [`${pad}const _pct = Math.max(0, Math.min(100, Math.round((Number(state[${v('usedVar', 'usageCount')}] || 0) / ${Math.max(1, num('maxQuota', 100))}) * 100))); const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) { _t.style.width = _pct + '%'; _t.textContent = _pct + '%'; }`];
        case 'vat-check':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _ok = /^[A-Z]{2}[A-Z0-9]{6,12}$/.test(String(_i?.value || '').trim().toUpperCase()); state[${v('varName', 'vatValid')}] = _ok; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ok ? 'Valid VAT ID' : 'Check VAT format';`];
        case 'invoice-sum':
          return [`${pad}const _sum = (Array.isArray(lists.invoiceLines) ? lists.invoiceLines : []).reduce((a, b) => a + (Number(b?.amount ?? b) || 0), 0); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _sum.toFixed(2);`];
        case 'trial-countdown':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = ${Math.max(0, num('daysTotal', 14))} + ' days remaining in trial';`];
        case 'plan-gate':
          return [`${pad}const _ok = String(state.plan || '').toLowerCase() === ${s('requiredTier', 'team')}.toLowerCase(); const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.style.display = _ok ? '' : 'none';`];
        case 'dunning-banner':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.hidden = !state.pastDue;`];
        case 'credit-apply':
          return [`${pad}const _net = Math.max(0, Number(state[${v('dueVar', 'cartSubtotal')}] || 0) - ${Math.max(0, num('credit', 15))}); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _net.toFixed(2);`];
        case 'currency-tier':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: ${s('currency', 'USD')} }).format(${Math.max(0, num('usdAmount', 49))});`];
        case 'tier-badge':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = String(state.plan || 'Starter');`];
        case 'seat-bounds':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _val = Math.max(${Math.max(1, num('minSeats', 1))}, Math.min(${Math.max(1, num('maxSeats', 500))}, Math.round(Number(_i?.value || 1) || 1))); if (_i && 'value' in _i) _i.value = String(_val); state.seats = _val; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _val + ' seats';`];
        case 'renewal-date':
          return [`${pad}const _d = new Date(Date.now() + 30 * 86400000); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _d.toLocaleDateString();`];
        case 'portal-link':
          return [`${pad}fetch(${s('endpoint', '/api/billing/portal')}, { method: 'POST' }).then(r => r.ok ? r.json() : null).then(d => { if (d?.url && /^https?:\\/\\//.test(d.url)) window.location.href = d.url; else { const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Configure portal endpoint'; } }).catch(() => {});`];
        case 'receipt-print':
          return [`${pad}window.print();`];
        case 'overage-alert':
          return [`${pad}const _pct = (Number(state[${v('usedVar', 'usageCount')}] || 0) / ${Math.max(1, num('maxQuota', 100))}) * 100; const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.style.borderColor = _pct >= 80 ? '#f59e0b' : '';`];
        case 'promo-check':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _ok = Boolean(state.billingAnnual) && String(_i?.value || '').trim().length >= 4; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ok ? 'Annual promo eligible' : 'Requires annual plan';`];
        default:
          return [`${pad}const _tot = Number(state[${v('seatsVar', 'seats')}] || 1) * ${Math.max(0, num('rate', 19))}; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$' + _tot.toFixed(2) + ' / mo';`];
      }

    case 'cms':
      switch (op) {
        case 'reading-time':
          return [`${pad}const _src = ${sel('sourceId')} ? document.querySelector(${sel('sourceId')}) : null; const _w = String(_src?.textContent || '').trim().split(/\\s+/).filter(Boolean).length; const _m = Math.max(1, Math.ceil(_w / 220)); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _m + ' min read';`];
        case 'heading-toc':
          return [`${pad}const _src = ${sel('sourceId')} ? document.querySelector(${sel('sourceId')}) : null; const _tgt = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_src && _tgt) { _tgt.textContent = ''; _src.querySelectorAll('h2, h3').forEach((hd, i) => { if (!hd.id) hd.id = 'sec-' + (i + 1); const _a = document.createElement('a'); _a.href = '#' + hd.id; _a.textContent = hd.textContent || ('Section ' + (i + 1)); _a.style.display = 'block'; _tgt.appendChild(_a); }); }`];
        case 'tag-filter':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _tg = ${s('tag', 'all')}.toLowerCase(); if (_g) Array.from(_g.children).forEach(el => { const _t = (el.getAttribute('data-tag') || '').toLowerCase(); el.style.display = _tg === 'all' || _t === _tg ? '' : 'none'; });`];
        case 'status-badge':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = ${s('status', 'Published')};`];
        case 'i18n-swap':
          return [`${pad}const _lg = ${s('lang', 'en')}.toLowerCase(); localStorage.setItem(${s('storageKey', 'kl_lang')}, _lg); document.querySelectorAll('[data-i18n-' + _lg + ']').forEach(el => { el.textContent = el.getAttribute('data-i18n-' + _lg) || el.textContent; });`];
        case 'rtl-toggle':
          return [`${pad}const _d = ${s('dir', 'auto')}; document.documentElement.dir = _d === 'auto' ? (document.documentElement.dir === 'rtl' ? 'ltr' : 'rtl') : _d;`];
        case 'canonical-sync':
          return [`${pad}let _lk = document.querySelector('link[rel="canonical"]'); if (!_lk) { _lk = document.createElement('link'); _lk.rel = 'canonical'; document.head.appendChild(_lk); } _lk.href = ${s('path', '')} || window.location.href;`];
        case 'og-preview':
          return [`${pad}let _m = document.querySelector('meta[name="description"]'); if (!_m) { _m = document.createElement('meta'); _m.name = 'description'; document.head.appendChild(_m); } _m.content = ${s('summary', 'Product overview')};`];
        case 'prose-render':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _raw = String(state[${v('varName', 'articleBody')}] || ''); if (_t) { _t.textContent = ''; _raw.split(/\\n\\n+/).forEach(para => { const _p = document.createElement('p'); _p.textContent = para.trim(); if (_p.textContent) _t.appendChild(_p); }); }`];
        case 'pagination-slice':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _sz = ${Math.max(1, num('pageSize', 6))}; const _pg = Math.max(1, Number(state[${v('pageVar', 'cmsPage')}] || 1)); if (_g) { Array.from(_g.children).forEach((el, idx) => { el.style.display = idx >= (_pg - 1) * _sz && idx < _pg * _sz ? '' : 'none'; }); }`];
        case 'sort-date':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_g) { const _ch = Array.from(_g.children).sort((a, b) => String(b.getAttribute('data-date') || '').localeCompare(String(a.getAttribute('data-date') || ''))); _ch.forEach(c => _g.appendChild(c)); }`];
        case 'search-highlight':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _q = String(_i?.value || '').trim().toLowerCase(); if (_g) Array.from(_g.children).forEach(el => { el.style.display = !_q || (el.textContent || '').toLowerCase().includes(_q) ? '' : 'none'; });`];
        case 'author-filter':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _au = ${s('author', '')}.toLowerCase(); if (_g) Array.from(_g.children).forEach(el => { el.style.display = !_au || (el.getAttribute('data-author') || '').toLowerCase() === _au ? '' : 'none'; });`];
        case 'related-posts':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _lim = ${Math.max(1, num('limit', 3))}; if (_g) Array.from(_g.children).forEach((el, idx) => { el.style.display = idx < _lim ? '' : 'none'; });`];
        case 'featured-toggle':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_g) Array.from(_g.children).forEach(el => { el.style.display = el.getAttribute('data-featured') === 'true' ? '' : 'none'; });`];
        case 'archive-group':
          return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_g && _o) _o.textContent = _g.children.length + ' entries';`];
        case 'excerpt-trim':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _max = ${Math.max(20, num('maxChars', 140))}; if (_t && (_t.textContent || '').length > _max) _t.textContent = (_t.textContent || '').slice(0, _max - 1) + '...';`];
        case 'slug-generate':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _slug = String(_i?.value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _slug;`];
        case 'word-counter':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _cnt = String(_i?.value ?? _i?.textContent ?? '').trim().split(/\\s+/).filter(Boolean).length; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _cnt + ' words';`];
        default:
          return [`${pad}const _slug = ${s('slug', 'posts')}; const _tgt = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _fb = window.__KAALON_CMS__?.[_slug] || []; fetch('data/' + _slug + '.json').then(r => r.ok ? r.json() : { items: _fb }).then(d => { const _items = Array.isArray(d?.items) ? d.items : _fb; if (_tgt) { _tgt.textContent = ''; _items.forEach(it => { const _d = document.createElement('div'); _d.textContent = Object.values(it).join(' - '); _tgt.appendChild(_d); }); } }).catch(() => {});`];
      }

    case 'ana':
      switch (op) {
        case 'capture-utm':
          return [`${pad}const _sp = new URLSearchParams(window.location.search); const _u = { source: _sp.get('utm_source') || '', medium: _sp.get('utm_medium') || '', campaign: _sp.get('utm_campaign') || '' }; state.utm = _u; sessionStorage.setItem(${s('storageKey', 'kl_utm')}, JSON.stringify(_u));`];
        case 'funnel-step':
          return [`${pad}lists.funnelEvents = Array.isArray(lists.funnelEvents) ? lists.funnelEvents : []; lists.funnelEvents.push({ step: ${s('stepName', 'pricing_viewed')}, at: Date.now() });`];
        case 'scroll-milestone':
          return [`${pad}const _max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); const _pct = Math.min(100, Math.round((window.scrollY / _max) * 100)); const _q = Math.floor(_pct / 25) * 25; state[${v('varName', 'maxScrollPct')}] = Math.max(Number(state[${v('varName', 'maxScrollPct')}] || 0), _q);`];
        case 'cta-attribution':
          return [`${pad}state.lastCta = ${s('ctaName', 'hero_primary')};`];
        case 'session-timer':
          return [`${pad}if (!state._sessionStart) state._sessionStart = Date.now(); const _sec = Math.round((Date.now() - state._sessionStart) / 1000); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _sec + 's';`];
        case 'form-dropoff':
          return [`${pad}state.lastFocusedField = ${s('fieldName', 'email')};`];
        case 'nav-timing':
          return [`${pad}const _nav = performance.getEntriesByType?.('navigation')?.[0]; const _ms = _nav ? Math.round(_nav.domContentLoadedEventEnd || _nav.duration || 0) : 0; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ms + ' ms';`];
        case 'error-counter':
          return [`${pad}state.errorCount = (Number(state.errorCount) || 0) + 1; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = String(state.errorCount);`];
        case 'ab-exposure':
          return [`${pad}const _ex = 'kl_exp_' + ${s('expId', 'hero_copy_v2')}; if (!sessionStorage.getItem(_ex)) sessionStorage.setItem(_ex, 'exposed');`];
        case 'consent-beacon':
          return [`${pad}if (localStorage.getItem('kl_consent') === 'granted' && typeof navigator.sendBeacon === 'function') { navigator.sendBeacon(${s('endpoint', '/api/events')}, JSON.stringify({ event: ${s('eventName', 'cta_click')}, ts: Date.now() })); }`];
        case 'outbound-link':
          return [`${pad}try { state.lastOutbound = new URL(${s('url', 'https://example.com')}).hostname; } catch {}`];
        case 'video-milestone':
          return [`${pad}const _m = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_m && _o && _m.duration) _o.textContent = Math.round(((_m.currentTime || 0) / _m.duration) * 100) + '% watched';`];
        case 'search-query':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _q = String(_i?.value || '').trim(); if (_q) { lists.searchLogs = Array.isArray(lists.searchLogs) ? [_q, ...lists.searchLogs] : [_q]; }`];
        case 'rage-guard':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) { _t.disabled = true; setTimeout(() => { _t.disabled = false; }, ${Math.max(100, num('windowMs', 800))}); }`];
        case 'viewport-bucket':
          return [`${pad}const _w = window.innerWidth; const _bk = _w < 768 ? 'mobile' : (_w < 1024 ? 'tablet' : 'desktop'); state.viewportBucket = _bk; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _bk;`];
        case 'referrer-classify':
          return [`${pad}const _ref = document.referrer ? (document.referrer.includes(window.location.host) ? 'Internal' : 'External') : 'Direct'; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ref;`];
        case 'conversion-val':
          return [`${pad}state.lastConversion = { amount: Number(state[${v('amountVar', 'cartSubtotal')}] || 0), currency: ${s('currency', 'USD')} };`];
        case 'clear-attrib':
          return [`${pad}sessionStorage.removeItem(${s('storageKey', 'kl_utm')}); delete state.utm;`];
        case 'pageview-count':
          return [`${pad}const _pv = (Number(sessionStorage.getItem('kl_pv') || '0') || 0) + 1; sessionStorage.setItem('kl_pv', String(_pv)); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = String(_pv);`];
        default:
          return [`${pad}const _fp = performance.getEntriesByName?.('first-contentful-paint')?.[0]; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _fp ? Math.round(_fp.startTime) + ' ms FCP' : 'FCP ready';`];
      }

    case 'pwa':
      switch (op) {
        case 'online-status':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = navigator.onLine ? 'Online' : 'Offline';`];
        case 'install-bind':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (window.__kaalonInstallPrompt) { window.__kaalonInstallPrompt.prompt(); } else if (_o) { _o.textContent = 'Install ready via browser menu'; }`];
        case 'wakelock-toggle':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (navigator.wakeLock?.request) { navigator.wakeLock.request('screen').then(() => { if (_o) _o.textContent = 'Screen lock active'; }).catch(() => {}); } else if (_o) { _o.textContent = 'Wake Lock unsupported'; }`];
        case 'web-share':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (navigator.share) { navigator.share({ title: ${s('title', 'Shared Page')}, url: window.location.href }).catch(() => {}); } else if (navigator.clipboard) { navigator.clipboard.writeText(window.location.href).then(() => { if (_o) _o.textContent = 'Link copied'; }).catch(() => {}); }`];
        case 'file-drop-guard':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _f = _i?.files?.[0]; const _maxB = ${Math.max(1, num('maxMb', 5))} * 1048576; const _ok = _f ? _f.size <= _maxB : false; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = !_f ? 'Select a file' : (_ok ? _f.name + ' OK' : 'File exceeds limit');`];
        case 'image-dimensions':
          return [`${pad}const _im = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_im && _o) _o.textContent = (_im.naturalWidth || 0) + 'x' + (_im.naturalHeight || 0);`];
        case 'export-table-csv':
          return [`${pad}const _tbl = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_tbl) { const _csv = Array.from(_tbl.querySelectorAll('tr')).map(r => Array.from(r.children).map(c => '"' + String(c.textContent || '').replace(/"/g, '""') + '"').join(',')).join('\\n'); const _a = document.createElement('a'); _a.href = URL.createObjectURL(new Blob([_csv], { type: 'text/csv' })); _a.download = ${s('filename', 'export.csv')}; _a.click(); }`];
        case 'print-trigger':
          return [`${pad}window.print();`];
        case 'network-hint':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = navigator.connection?.effectiveType || (navigator.onLine ? 'online' : 'offline');`];
        case 'fullscreen-toggle':
          return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : document.documentElement; if (document.fullscreenElement) document.exitFullscreen?.(); else _el?.requestFullscreen?.();`];
        case 'vibrate-pulse':
          return [`${pad}if (typeof navigator.vibrate === 'function') navigator.vibrate(${Math.max(5, Math.min(200, num('ms', 25)))});`];
        case 'storage-quota':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; navigator.storage?.estimate?.().then(q => { if (_o) _o.textContent = Math.round((q.usage || 0) / 1048576) + ' MB used'; }).catch(() => {});`];
        case 'orientation-hint':
          return [`${pad}const _or = window.innerHeight >= window.innerWidth ? 'portrait' : 'landscape'; state.orientation = _or; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _or;`];
        case 'clipboard-read':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; navigator.clipboard?.readText?.().then(txt => { if (_t) { if ('value' in _t) _t.value = txt; else _t.textContent = txt; } }).catch(() => {});`];
        case 'reorder-save':
          return [`${pad}const _l = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_l) localStorage.setItem(${s('storageKey', 'kl_item_order')}, JSON.stringify(Array.from(_l.children).map(c => c.getAttribute('data-kaalon-id') || c.id || '')));`];
        case 'dark-listen':
          return [`${pad}state[${v('varName', 'osPrefersDark')}] = Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);`];
        case 'shortcut-bind':
          return [`${pad}window.addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') { e.preventDefault(); ${sel('targetId')} && document.querySelector(${sel('targetId')})?.focus(); } });`];
        case 'idle-detect':
          return [`${pad}state[${v('varName', 'lastActiveAt')}] = Date.now();`];
        case 'tab-pause':
          return [`${pad}document.addEventListener('visibilitychange', () => { if (document.hidden) { const _m = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; _m?.pause?.(); } });`];
        default:
          return [`${pad}if (typeof navigator.setAppBadge === 'function') navigator.setAppBadge(${Math.max(0, num('count', 1))}).catch(() => {});`];
      }

    case 'wf':
      switch (op) {
        case 'rule-router':
          return [`${pad}const _match = String(state[${v('varName', 'status')}] || '') === ${s('expected', 'approved')}; const _r = _match ? ${s('routeOut', 'next_step')} : 'fallback'; state.activeRoute = _r; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _r;`];
        case 'approval-step':
          return [`${pad}const _cur = String(state[${v('varName', 'approvalState')}] || 'Draft'); const _nxt = _cur === 'Draft' ? 'Review' : (_cur === 'Review' ? 'Approved' : 'Draft'); state[${v('varName', 'approvalState')}] = _nxt; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _nxt;`];
        case 'batch-map':
          return [`${pad}const _ln = ${v('listName', 'batchItems')}; if (Array.isArray(lists[_ln])) lists[_ln] = lists[_ln].map(x => typeof x === 'string' ? x.trim() : x);`];
        case 'rate-cooldown':
          return [`${pad}const _ck = 'kl_cd_' + ${s('key', 'submit_cooldown')}; const _prev = Number(sessionStorage.getItem(_ck) || '0'); const _wait = Math.ceil((_prev + ${Math.max(1, num('seconds', 10))} * 1000 - Date.now()) / 1000); state.cooldownReady = _wait <= 0; if (_wait <= 0) sessionStorage.setItem(_ck, String(Date.now())); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _wait > 0 ? ('Wait ' + _wait + 's') : 'Ready';`];
        case 'idempotency-uuid':
          return [`${pad}state[${v('varName', 'idempotencyKey')}] = typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : ('id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8));`];
        case 'dlq-save':
          return [`${pad}const _cur = JSON.parse(localStorage.getItem(${s('storageKey', 'kl_dlq')}) || '[]'); _cur.push({ payload: state[${v('payloadVar', 'payload')}] ?? {}, ts: Date.now() }); localStorage.setItem(${s('storageKey', 'kl_dlq')}, JSON.stringify(_cur.slice(-25)));`];
        case 'schedule-check':
          return [`${pad}const _t = Date.now(); const _on = _t >= Date.parse(${s('startIso', '2026-01-01')}) && _t <= Date.parse(${s('endIso', '2027-12-31')}); state.campaignActive = _on; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _on ? 'Campaign Live' : 'Scheduled';`];
        case 'diff-summary':
          return [`${pad}const _a = state[${v('aVar', 'draftPrev')}] || {}; const _b = state[${v('bVar', 'draftNext')}] || {}; const _keys = new Set([...Object.keys(_a), ...Object.keys(_b)]); let _chg = 0; _keys.forEach(k => { if (_a[k] !== _b[k]) _chg++; }); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _chg + ' field(s) changed';`];
        case 'schema-check':
          return [`${pad}const _obj = state[${v('payloadVar', 'payload')}] || {}; const _miss = ${s('keysCsv', 'email,name')}.split(',').map(x => x.trim()).filter(k => k && (_obj[k] === undefined || _obj[k] === '')); state.schemaValid = _miss.length === 0; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _miss.length === 0 ? 'Schema OK' : ('Missing: ' + _miss.join(', '));`];
        case 'retry-counter':
          return [`${pad}const _nx = Math.min(${Math.max(1, num('maxAttempts', 3))}, (Number(state[${v('varName', 'retries')}]) || 0) + 1); state[${v('varName', 'retries')}] = _nx; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Attempt ' + _nx + ' / ' + ${Math.max(1, num('maxAttempts', 3))};`];
        case 'circuit-reset':
          return [`${pad}state[${v('varName', 'circuitOpen')}] = false; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Circuit Closed';`];
        case 'step-progress':
          return [`${pad}const _pct = Math.max(0, Math.min(100, Math.round((Number(state[${v('stepVar', 'formStep')}] || 1) / ${Math.max(1, num('totalSteps', 5))}) * 100))); const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.style.width = _pct + '%';`];
        case 'webhook-header':
          return [`${pad}const _ikey = state.idempotencyKey || String(Date.now()); fetch(${s('endpoint', '/api/webhook')}, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Idempotency-Key': _ikey }, body: JSON.stringify(state[${v('payloadVar', 'payload')}] ?? {}) }).then(r => { const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = r.ok ? 'Webhook Sent' : ('Status ' + r.status); }).catch(() => {});`];
        case 'payload-sanitize':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; state[${v('varName', 'cleanText')}] = String(_i?.value ?? '').replace(/[<>]/g, '').trim();`];
        case 'template-interp':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = ${s('prefix', 'Saved record')} + ' (' + String(state[${v('varName', 'idempotencyKey')}] || 'ok') + ')';`];
        case 'fallback-chain':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; fetch(${s('primary', '/api/v1/feed')}).then(r => { if (!r.ok) throw new Error(); return r.text(); }).catch(() => fetch(${s('backup', '/data/fallback.json')}).then(r => r.text())).then(txt => { if (_o) _o.textContent = txt.slice(0, 200); }).catch(() => { if (_o) _o.textContent = 'Fallback unavailable'; });`];
        case 'debounce-submit':
          return [`${pad}const _b = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_b) { _b.disabled = true; setTimeout(() => { _b.disabled = false; }, ${Math.max(200, num('ms', 1500))}); }`];
        case 'lock-submit':
          return [`${pad}const _f = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_f) { const _next = _f.getAttribute('aria-busy') !== 'true'; _f.setAttribute('aria-busy', String(_next)); _f.querySelectorAll('button[type="submit"]').forEach(b => b.disabled = _next); }`];
        case 'queue-flush':
          return [`${pad}const _q = JSON.parse(localStorage.getItem(${s('storageKey', 'kl_dlq')}) || '[]'); if (navigator.onLine && _q.length > 0) { fetch(${s('endpoint', '/api/sync')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: _q }) }).then(r => { if (r.ok) localStorage.removeItem(${s('storageKey', 'kl_dlq')}); }).catch(() => {}); } const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _q.length + ' queued';`];
        default:
          return [`${pad}lists.auditLog = Array.isArray(lists.auditLog) ? lists.auditLog : []; lists.auditLog.push({ action: ${s('action', 'settings_saved')}, ts: new Date().toISOString() });`];
      }

    case 'collab':
      switch (op) {
        case 'broadcast-sync':
          return [`${pad}if (typeof BroadcastChannel === 'function') { const _bc = new BroadcastChannel(${s('channel', 'kaalon_sync')}); _bc.postMessage(${s('message', 'refresh')}); _bc.close(); }`];
        case 'optimistic-roll':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _prev = _t ? _t.textContent : ''; if (_t) _t.textContent = ${s('nextText', 'Saved')}; fetch(${s('endpoint', '/api/save')}, { method: 'POST' }).then(r => { if (!r.ok && _t) _t.textContent = _prev; }).catch(() => { if (_t) _t.textContent = _prev; });`];
        case 'unread-badge':
          return [`${pad}const _b = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_b) { const _n = Math.max(0, (Number(_b.textContent) || 0) + ${num('delta', 1)}); _b.textContent = String(_n); _b.hidden = _n === 0; }`];
        case 'notify-fallback':
          return [`${pad}const _msg = ${s('message', 'Update received')}; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _msg; if (typeof Notification === 'function' && Notification.permission === 'granted') { new Notification(_msg); }`];
        case 'presence-ping':
          return [`${pad}fetch(${s('endpoint', '/api/presence')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ activeAt: Date.now() }) }).catch(() => {});`];
        case 'comment-append':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _f = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _txt = String(_i?.value || '').trim(); if (_f && _txt) { const _p = document.createElement('p'); _p.textContent = _txt; _f.appendChild(_p); if ('value' in _i) _i.value = ''; }`];
        case 'typing-clear':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.hidden = true;`];
        case 'cursor-pill':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = ${s('memberName', 'Editor')} + ' editing';`];
        case 'version-check':
          return [`${pad}const _conflict = String(state[${v('localVar', 'localRev')}] || '1') !== String(state[${v('remoteVar', 'remoteRev')}] || '1'); state.versionConflict = _conflict; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _conflict ? 'Newer version exists' : 'Up to date';`];
        case 'activity-prepend':
          return [`${pad}const _s = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_s) { const _row = document.createElement('div'); _row.textContent = ${s('message', 'Member joined workspace')}; _s.prepend(_row); }`];
        case 'mention-parse':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; lists.mentions = String(_i?.value || '').match(/@[a-zA-Z0-9_-]+/g) || [];`];
        case 'reaction-toggle':
          return [`${pad}const _b = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_b) { const _on = _b.getAttribute('aria-pressed') === 'true'; _b.setAttribute('aria-pressed', String(!_on)); const _n = Number((_b.textContent || '').replace(/\\D/g, '')) || 0; _b.textContent = String(_on ? Math.max(0, _n - 1) : _n + 1); }`];
        case 'thread-collapse':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.hidden = !_t.hidden;`];
        case 'read-receipt':
          return [`${pad}localStorage.setItem(${s('storageKey', 'kl_thread_read')}, new Date().toISOString());`];
        case 'draft-sync':
          return [`${pad}const _i = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; localStorage.setItem(${s('storageKey', 'kl_shared_draft')}, String(_i?.value || ''));`];
        case 'edit-lock':
          return [`${pad}const _f = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_f && 'disabled' in _f) _f.disabled = !_f.disabled;`];
        case 'avatar-list':
          return [`${pad}const _cnt = Array.isArray(lists[${v('listName', 'members')}]) ? lists[${v('listName', 'members')}].length : 1; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _cnt + ' active';`];
        case 'filter-unread':
          return [`${pad}const _l = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_l) Array.from(_l.children).forEach(el => { el.style.display = el.getAttribute('data-unread') === 'true' ? '' : 'none'; });`];
        case 'mute-channel':
          return [`${pad}state.channelMuted = !state.channelMuted; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = state.channelMuted ? 'Muted' : 'Alerts On';`];
        default:
          return [`${pad}const _src = ${sel('sourceId')} ? document.querySelector(${sel('sourceId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_src && _o) _o.textContent = 'Pinned: ' + (_src.textContent || '').trim();`];
      }

    case 'ops':
    default:
      switch (op) {
        case 'service-aggregate':
          return [`${pad}const _l = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_l && _o) { const _deg = Array.from(_l.children).some(c => (c.getAttribute('data-status') || '').toLowerCase() === 'down'); _o.textContent = _deg ? 'Partial Outage' : 'All Systems Operational'; }`];
        case 'maint-countdown':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Window: ' + ${Math.max(1, num('minutes', 30))} + 'm remaining';`];
        case 'region-ping':
          return [`${pad}const _t0 = performance.now(); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; fetch(${s('endpoint', '/')}, { method: 'HEAD' }).then(() => { const _ms = Math.round(performance.now() - _t0); state.latencyMs = _ms; if (_o) _o.textContent = _ms + ' ms'; }).catch(() => { if (_o) _o.textContent = 'Offline'; });`];
        case 'gdpr-export':
          return [`${pad}const _dump = Object.create(null); for (let i = 0; i < localStorage.length; i++) { const _k = localStorage.key(i); if (_k && _k.startsWith('kl_')) _dump[_k] = localStorage.getItem(_k); } const _a = document.createElement('a'); _a.href = URL.createObjectURL(new Blob([JSON.stringify(_dump, null, 2)], { type: 'application/json' })); _a.download = ${s('filename', 'my-data.json')}; _a.click();`];
        case 'cookie-matrix':
          return [`${pad}localStorage.setItem('kl_cookie_matrix', JSON.stringify({ essential: true, analytics: ${s('analytics', 'false')} === 'true', prefs: ${s('prefs', 'true')} === 'true' }));`];
        case 'sec-header-note':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = window.location.protocol === 'https:' ? 'HTTPS Encrypted' : 'Local Preview';`];
        case 'killswitch-read':
          return [`${pad}fetch(${s('endpoint', '/api/flags')}).then(r => r.ok ? r.json() : {}).then(d => { const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t && d && d.enabled === false) _t.style.display = 'none'; }).catch(() => {});`];
        case 'cache-bust':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t && 'src' in _t && _t.src) { const _base = _t.src.split('?')[0]; _t.src = _base + '?v=' + Date.now(); }`];
        case 'backup-download':
          return [`${pad}const _a = document.createElement('a'); _a.href = URL.createObjectURL(new Blob([JSON.stringify({ state, lists }, null, 2)], { type: 'application/json' })); _a.download = ${s('filename', 'state-backup.json')}; _a.click();`];
        case 'dismiss-incident':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.hidden = true; localStorage.setItem('kl_dismissed_' + ${s('incidentId', 'inc-1')}, '1');`];
        case 'health-retry':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; fetch(${s('endpoint', '/api/health')}).then(r => { if (_o) _o.textContent = r.ok ? 'Healthy' : 'Degraded'; }).catch(() => { if (_o) _o.textContent = 'Offline'; });`];
        case 'uptime-calc':
          return [`${pad}const _pct = Math.max(0, Math.min(100, 100 - (${Math.max(0, num('downtimeMins', 12))} / 43200) * 100)); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _pct.toFixed(3) + '%';`];
        case 'env-badge':
          return [`${pad}const _loc = ['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'Local Preview' : 'Production'; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _loc;`];
        case 'log-filter':
          return [`${pad}const _l = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; const _lv = ${s('level', 'ALL')}.toUpperCase(); if (_l) Array.from(_l.children).forEach(el => { el.style.display = _lv === 'ALL' || (el.textContent || '').toUpperCase().includes(_lv) ? '' : 'none'; });`];
        case 'support-bundle':
          return [`${pad}const _info = JSON.stringify({ path: window.location.pathname, width: window.innerWidth, lang: navigator.language }); navigator.clipboard?.writeText?.(_info).catch(() => {}); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Bundle copied';`];
        case 'release-banner':
          return [`${pad}const _t = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_t) _t.hidden = localStorage.getItem('kl_rel_ack') === ${s('version', '2.2.0')};`];
        case 'sla-chip':
          return [`${pad}const _ms = Number(state[${v('msVar', 'latencyMs')}] || 80); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ms < 200 ? 'Normal (' + _ms + 'ms)' : 'Slow (' + _ms + 'ms)';`];
        case 'failover-switch':
          return [`${pad}state.apiBaseUrl = ${s('backupBase', 'https://backup.example.com')}; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = 'Failover: ' + state.apiBaseUrl;`];
        case 'diag-ping':
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; fetch(${s('endpoint', '/cdn-cgi/trace')}).then(r => { if (_o) _o.textContent = 'HTTP ' + r.status; }).catch(() => { if (_o) _o.textContent = 'Trace unavailable'; });`];
        default:
          return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; fetch(${s('endpoint', '/api/status')}).then(r => { const _rem = r.headers.get('X-RateLimit-Remaining'); if (_o) _o.textContent = _rem ? (_rem + ' left') : ('HTTP ' + r.status); }).catch(() => { if (_o) _o.textContent = 'Unavailable'; });`];
      }
  }
}

export function compileEnterpriseLogicBlock(
  block: LogicBlock,
  pad: string,
  h: ExtendedCompileHelpers
): string[] | null {
  const meta = ENT_LOGIC_META[block.kind as EnterpriseLogicBlockKind];
  if (!meta) return null;
  const inner = compileEnterpriseBody(block, meta, `${pad}  `, h);
  return [
    `${pad}try {`,
    ...inner,
    `${pad}} catch (_kaalonBlockErr) { console.warn('[Kaalon Logic Fallback]', _kaalonBlockErr); }`,
  ];
}
