// Each article uses the route with the matching guide ID from catalogue.mjs.
export const articles = [
  {
    id: 'first-event',
    topic: 'Getting started',
    title: 'Send your first webhook',
    time: 5,
    updated: '2026-11-20',
    intro:
      'Follow one book order from a shop basket to a warehouse pick list. You’ll learn which identifier to keep and where to check the result.',
    task: 'Start with a single order',
    setup: [
      'Open a new test order for two copies of the same book. Copy the order number onto a separate line in your notes. When the next order arrives, that number will still tell you which pick list to look for.',
      'A webhook carries a message about something that happened. Here the message has its own ID, a type and a data object. The order number lives inside data. A later cancellation of this order will have its own event ID and the same order number.'
    ],
    run: 'Run the original message. Look for the outgoing reference and units, then change quantity to 3 and check both values again.',
    inspect: 'Read the delivery in two places',
    steps: [
      'Compare the reference in the mapped output with the order number you wrote down. Keep the original ID alongside the warehouse job so a second attempt can find it.',
      'Check the receiver’s acknowledgement and the job itself separately. A successful response records that the receiver accepted the request. The books still need to appear in the picker’s queue.',
      'Remove the quantity and run the message again. The local check should tell you which field to fix before any delivery is attempted.'
    ],
    diagnosis:
      'If the warehouse shows two jobs, compare the source event IDs. The same ID on both jobs points to a repeat delivery. Different IDs call for a look at how the shop publishes orders.',
    next: 'mapping'
  },
  {
    id: 'mapping',
    topic: 'Getting started',
    title: 'Map only the fields you need',
    time: 6,
    updated: '2026-11-11',
    intro:
      'Build a small contract between an account record and a support tool. Keep changes to the sender from quietly expanding what the receiver gets.',
    task: 'Read the receiving screen first',
    setup: [
      'Ask a support colleague to find a customer, greet them and pick the right language. Write down the fields they use for those three tasks. The account object may have dozens of keys, but this screen needs just three.',
      'Use a stable account identifier to find the existing record. Names change and two customers can share the same one. Give each of the other values a destination field with a clear meaning.'
    ],
    run: 'Add a field named internal_note inside data and give it a short fictional value. Run the message and look at the outgoing keys.',
    inspect: 'Check a rename and a missing value',
    steps: [
      'Match customer_id to external_id. The value should stay identical even when the field name changes. Use a second account with a similar display name to check the lookup.',
      'Verify that the preferred name and language appear in the right fields. Search the mapped output for internal_note. Only explicitly mapped fields should make the crossing.',
      'Try an empty display_name. Decide with the receiving team whether an empty value means no change or a deliberate removal. This route rejects it until someone resolves the ambiguity.'
    ],
    diagnosis:
      'If a new field is missing, inspect the mapping before changing the source. A spelling change on the receiving side can look exactly like an empty field at the sender.',
    next: 'filter'
  },
  {
    id: 'filter',
    topic: 'Routing',
    title: 'Route only paid orders',
    time: 5,
    updated: '2026-10-29',
    intro:
      'A payment can have several updates before settlement. Give dispatch one clear signal that a parcel is ready to leave.',
    task: 'Choose the moment that matters',
    setup: [
      'Start with two messages from the same test purchase. One records a pending payment and the next records a settled one. They share the order reference but have different event IDs. Keep both as fixtures.',
      'Match the event type first, then examine data.status. This route accepts the exact string paid. A status such as unpaid contains the same letters and would slip through a loose text search.'
    ],
    run: 'Run the paid example, then choose the alternate example. Compare the decision and the outgoing data. Try unpaid as a third value.',
    inspect: 'Confirm the hold',
    steps: [
      'For a paid result, open the mapped data and find the order and payment references. A warehouse operator should be able to trace the job back to the original purchase.',
      'A pending update should end at the filter with no outgoing payload. Keep that decision in the log. A team investigating a delay can then see why dispatch has no matching job.',
      'When payment settles, send the new message with its own event ID. Replaying the pending payload would only repeat the same decision.'
    ],
    diagnosis:
      'If nothing reaches dispatch, check the field path, spelling and case. If a paid delivery appears twice, compare event IDs and the receiver’s deduplication record before trying again.',
    next: 'duplicates'
  },
  {
    id: 'duplicates',
    topic: 'Routing',
    title: 'Process the same invoice just once',
    time: 7,
    updated: '2026-10-12',
    intro:
      'A ledger can accept an entry just before the connection closes. Make a second delivery safe when the sender cannot tell what happened.',
    task: 'Keep a stable receipt key',
    setup: [
      'Imagine the ledger records a payment but the sender never receives a reply. The next attempt contains the same invoice. It also needs the original event ID, so the ledger can recognise an action it has already completed.',
      'Use a receipt key made from the destination and the event ID. The same message can legitimately feed two different destinations. Within one destination there should only be one completed receipt for that key.'
    ],
    run: 'Check the amount and currency below. Then open Studio, deliver the same valid invoice twice and inspect the second decision. Leave its ID unchanged.',
    inspect: 'Test the second attempt',
    steps: [
      'On the receiving side, make the receipt and the posting part of one database transaction when they share a database. A unique key on the receipt lets competing attempts find the same outcome.',
      'Return the recorded result for a completed receipt. If the incoming data has changed under the same ID, pause and investigate which version the sender intended.',
      'Try a genuinely new invoice with a new event ID. Compare ledger rows and receipt counts to make sure a previous delivery has not blocked a separate payment.'
    ],
    diagnosis:
      'Studio keeps successful IDs only for this page session. A production receiver needs persistent receipts covering the period in which repeat deliveries can arrive.',
    next: 'triage'
  },
  {
    id: 'triage',
    topic: 'Recovery',
    title: 'Find where a delivery stopped',
    time: 6,
    updated: '2026-09-18',
    intro:
      'A customer has a tracking number and no shipping message. Follow the record through the route before deciding whether a retry will help.',
    task: 'Start with the parcel',
    setup: [
      'Ask for the parcel reference and the approximate handover time. A single order can ship in two boxes, so an order number alone may lead you to the wrong notification.',
      'Look for the most recent carrier event. If the newest record is still labelled, the route is waiting for the carrier to confirm collection. A retry will carry the same label status.'
    ],
    run: 'Compare the labelled and shipped examples. Then try the carrier route in Studio with the receiver set to unavailable.',
    inspect: 'Follow the last recorded decision',
    steps: [
      'No matching input means the first check belongs with the carrier. Confirm which parcel reference the source used and whether the event was published.',
      'A filtered message has no delivery attempt. Review the status in the original data and wait for the next update when the label is still pending.',
      'A failed attempt is different. Check whether the destination already queued the message. Once the receiver is healthy and the queue is clear, replay that event once and verify the parcel reference.'
    ],
    diagnosis:
      'If the notification service accepted the message, follow its queue reference. Repeating an accepted delivery may send a second message without solving the original delay.',
    next: 'replay'
  },
  {
    id: 'replay',
    topic: 'Recovery',
    title: 'Replay a missed update',
    time: 7,
    updated: '2026-09-03',
    intro:
      'Restore an inventory change after a pause. Compare revisions, keep the original event and check the product record after recovery.',
    task: 'Find the newest count',
    setup: [
      'The warehouse counted sixteen lime notebooks. The shop was offline when revision 12 arrived. Before replaying that change, look up LIME-8 in the shop and find the revision beside its current count.',
      'If the shop already has revision 13, replaying revision 12 could undo a later sale. If it is still on revision 11, check the warehouse for any newer change that should take priority.'
    ],
    run: 'Start with revision 12. The alternate example represents revision 11. In Studio, process 12 first to see the older version skipped.',
    inspect: 'Keep a record of recovery',
    steps: [
      'Choose the stock route in Studio and set the receiver to unavailable. Run the event. The delivery log should retain the original ID and the failed attempt.',
      'Switch the receiver to ready and replay the failed record. Check that the attempt count goes up while the event ID stays the same. Look at the mapped quantity and revision together.',
      'Submit the alternate example. The route should recognise an older update for this SKU. In a live system, store the revision check alongside the stock write so simultaneous deliveries cannot reverse their order.'
    ],
    diagnosis:
      'If the shop stores no revision, confirm the latest count with the warehouse before applying a change. Save a copy of the decision and check the storefront again after the next sale.',
    next: 'first-event'
  }
];
