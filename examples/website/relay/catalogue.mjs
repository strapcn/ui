// Public product settings. Replace the example address and commercial terms before publishing.
export const brand = {
  name: 'Relay',
  email: 'team@relay.example',
  tagline: 'Event delivery for product teams.',
  response: 'We’ll reply within two working days to agree on a time and a short agenda.',
  duration: 30
};
export const plans = [
  {
    name: 'Sandbox',
    price: 0,
    events: 1000,
    endpoints: 1,
    days: 1,
    users: 1,
    copy: 'Build your first route and check the payload before sharing it.',
    support: 'Guides'
  },
  {
    name: 'Team',
    price: 30,
    events: 100000,
    endpoints: 10,
    days: 30,
    users: 10,
    copy: 'Run several connected apps with a shared delivery history.',
    support: 'Email'
  },
  {
    name: 'Scale',
    price: 120,
    events: 1000000,
    endpoints: null,
    days: 90,
    users: null,
    copy: 'Keep more history for multiple teams and higher volumes.',
    support: 'Priority email'
  }
];
if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(brand.email)) throw new Error('Set a public email in catalogue.mjs');

// Field entries pair an incoming key with its outgoing key, example value and purpose.
export const routes = [
  {
    id: 'orders',
    from: 'Storefront',
    to: 'Fulfilment',
    category: 'Commerce',
    type: 'order.created',
    guide: 'first-event',
    title: 'Start a fulfilment job',
    description: 'Turn an order into a pick list with the right product and quantity.',
    purpose:
      'A bookseller takes an order while the warehouse is packing the last collection of the day. The picker needs three details to start work. The rest of the checkout can stay in the shop.',
    fields: [
      ['order_id', 'reference', 'B-438', 'Use the shop’s order number on the pick list.'],
      ['sku', 'item', 'BOOK-04', 'Match the exact edition on the shelf.'],
      ['quantity', 'units', 2, 'Request a positive whole number of copies.']
    ],
    change: ['quantity', 0],
    problem: 'A quantity of zero creates an empty job. Fix the quantity at the source before running this event again.',
    result: 'The warehouse receives one job for two copies of BOOK-04, with B-438 as the order reference.',
    verify:
      'Look up the order number in the picking queue. Confirm that a single job contains the right edition and quantity before marking it ready to pack.'
  },
  {
    id: 'payments',
    from: 'Payments',
    to: 'Dispatch',
    category: 'Commerce',
    type: 'payment.updated',
    guide: 'filter',
    title: 'Dispatch after payment',
    description: 'Let settled orders reach dispatch while pending payments stay with billing.',
    purpose:
      'A customer can authorise a payment several minutes before it settles. A dispatch request should only arrive when the payment record carries the final paid status.',
    fields: [
      ['order_id', 'reference', 'B-438', 'Find the matching order.'],
      ['payment_id', 'payment', 'PAY-812', 'Keep a link to the settlement record.'],
      ['status', 'state', 'paid', 'Only the exact value paid opens this route.']
    ],
    match: ['status', 'paid'],
    change: ['status', 'pending'],
    problem:
      'A pending status is a valid event. It stops at the filter. Wait for a new payment update with a paid status.',
    result: 'Dispatch receives a paid record for order B-438 linked to payment PAY-812.',
    verify:
      'Compare the payment reference with the dispatch queue. Try a pending update and check that it produces no additional shipment.'
  },
  {
    id: 'stock',
    from: 'Warehouse',
    to: 'Storefront',
    category: 'Commerce',
    type: 'stock.changed',
    guide: 'replay',
    title: 'Refresh a stock level',
    description: 'Carry the latest shelf count into a product listing and check older changes before replay.',
    purpose:
      'During an inventory count the storefront can fall behind the warehouse. A new count replaces the previous one, so applying an older change later can make a sold item appear available.',
    fields: [
      ['sku', 'item', 'LIME-8', 'Identify the exact product variant.'],
      ['available', 'quantity', 16, 'Set the available count, including zero.'],
      ['revision', 'version', 12, 'Compare this revision with the last accepted one.']
    ],
    revision: ['sku', 'revision'],
    change: ['revision', 11],
    problem:
      'Revision 11 is older than revision 12 for the same item. In Studio, deliver 12 first, then try 11. The newer count stays in place.',
    result: 'The product LIME-8 has 16 available units at revision 12.',
    verify:
      'Check the item and the revision together. A newer version at the shop means the older delivery can stay closed.'
  },
  {
    id: 'invoices',
    from: 'Billing',
    to: 'Ledger',
    category: 'Finance',
    type: 'invoice.paid',
    guide: 'duplicates',
    title: 'Record a settled invoice',
    description: 'Identify a payment once and preserve its original amount and currency.',
    purpose:
      'A payment can land in the ledger while the response back to billing is delayed. Keeping the original event ID with the ledger entry gives the team something concrete to check before posting again.',
    fields: [
      ['invoice_id', 'reference', 'INV-91', 'Identify the invoice being settled.'],
      ['amount_minor', 'amount', 4250, 'Keep the integer count of minor units.'],
      ['currency', 'currency_code', 'USD', 'Carry the currency along with the amount.']
    ],
    change: ['amount_minor', 42.5],
    problem:
      'A decimal amount is ambiguous here. Send the count in minor units as a whole number and keep the currency alongside it.',
    result: 'The ledger gets 4,250 minor units in USD for INV-91. The event ID stays on the record.',
    verify:
      'Look up the source event ID in the ledger. If a matching entry already exists, check its amount and currency before making another change.'
  },
  {
    id: 'contacts',
    from: 'Accounts',
    to: 'CRM',
    category: 'Operations',
    type: 'customer.updated',
    guide: 'mapping',
    title: 'Sync a customer profile',
    description: 'Update a customer’s display name and language while leaving unrelated fields behind.',
    purpose:
      'A support agent needs the customer’s chosen name and language. The account service also carries internal notes and billing data. A short list of fields keeps the receiving record focused.',
    fields: [
      ['customer_id', 'external_id', 'CUS-53', 'Match a stable account ID.'],
      ['display_name', 'name', 'Alex Chen', 'Use the current preferred name.'],
      ['locale', 'language', 'en-GB', 'Pass the customer’s language preference.']
    ],
    change: ['display_name', ''],
    problem:
      'A blank display name could clear an existing record. Supply a non-empty name or route this change through a separate, explicit deletion flow.',
    result: 'The CRM receives external ID CUS-53, the name Alex Chen and the language en-GB.',
    verify:
      'Compare the three outgoing fields with the profile. Add an extra key to the sample and confirm it stays out of the mapped data.'
  },
  {
    id: 'shipping',
    from: 'Carrier',
    to: 'Notifications',
    category: 'Operations',
    type: 'delivery.sent',
    guide: 'triage',
    title: 'Send a shipping update',
    description: 'Prepare a message for a parcel that has left the warehouse.',
    purpose:
      'A printed label can sit on a packing bench for hours. Customers should get a tracking update when the parcel is with the carrier. A status check distinguishes those two moments.',
    fields: [
      ['parcel_id', 'parcel', 'PK-682', 'Match the shipment record.'],
      ['tracking_id', 'tracking', 'TR-311', 'Keep the tracking reference as text.'],
      ['status', 'state', 'shipped', 'Release the message when the parcel ships.']
    ],
    match: ['status', 'shipped'],
    change: ['status', 'labelled'],
    problem:
      'A labelled parcel has not left the building. The filter holds the message until a separate shipped event arrives.',
    result: 'The notification service gets a shipped message for PK-682 with tracking number TR-311.',
    verify:
      'Check the message queue for the parcel reference and the carrier’s tracking number. Confirm that a labelled event leaves the queue unchanged.'
  }
];
export function example(route, alternate = false) {
  const data = Object.fromEntries(route.fields.map(([field, , value]) => [field, value]));
  if (alternate) data[route.change[0]] = route.change[1];
  return { id: 'evt_' + route.id + (alternate ? '_002' : '_001'), type: route.type, data };
}
