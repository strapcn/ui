import { link, page, select, input, icon } from '../shared/site.mjs';
import { store, fit, products } from './catalogue.mjs';
import { title, details, landscape, helpSection, workshop, heading, close } from './sections.mjs';
import { latest } from './journal.mjs';

const measurements = [
  [
    'Chest',
    'Relax your arms. Run a tape around the fullest part of your chest, level across the back. Measure over a thin tee.'
  ],
  [
    'Hips',
    'Stand with your feet together. Keep the tape level around the widest point of your seat and leave room to move.'
  ],
  [
    'Between sizes',
    'Use the larger measurement for a regular fit. Try your shell over your usual fleece before removing the tags.'
  ]
];
function steps(rows) {
  return `<div class="trio steps">${rows.map(([heading, text], i) => `<div class="stack"><small>0${i + 1} /</small><h3>${heading}</h3><p>${text}</p></div>`).join('')}</div>`;
}
const sizing = page(
  'Size guide',
  `${title('Fit room / Body measurements', 'Find your fit.', 'Start with a soft tape and the layer you normally wear next to your skin. All measurements here are in centimetres.')}
 <section class="wrap">${steps(measurements)}</section><section class="wrap section duo">
 <div class="stack"><h2>Jackets & fleece</h2><p>These are body measurements. Drift has a relaxed cut and Glen sits closer at the shoulder.</p>
 <table><thead><tr><th>Size</th><th>Chest</th><th>Hips</th></tr></thead><tbody>${fit.map(([s, a, b, c, d]) => `<tr><th>${s}</th><td>${a}–${b}</td><td>${c}–${d}</td></tr>`).join('')}</tbody></table>${link('shop?category=Apparel', 'Shop apparel', 'textlink')}</div>
 <form id="measure" method="dialog" class="panel stack"><h3>Check your size</h3><p>Use whole centimetres. Your measurements stay on this page.</p><div class="pair">${[
   ['Chest', 'chest'],
   ['Hips', 'hips']
 ]
   .map(
     ([label, key]) =>
       `<label class="field">${label} (cm)<input class="form-control" type="number" min="1" max="300" name="${key}" required></label>`
   )
   .join(
     ''
   )}</div><button class="action" type="submit">Find my size ${icon('next')}</button><output id="match"></output>${link('help?topic=Sizing#contact', 'Ask about fit', 'textlink')}</form></section>
 <div class="tinted"><section class="section wrap duo"><div class="stack"><h2>Packs & headwear</h2><p>For back length, ask someone to measure from the prominent bone at the base of your neck down to the level of the top of your hip bones. Check a full pack with both straps on.</p>${link('journal/weekend', 'Compare pack volumes', 'textlink')}</div><div>${details(products.filter((p) => p.sizes.length === 1).map((p) => [p.name, p.sizeNote + ' <a href="@/shop/' + p.id + '">View ' + p.name + '</a>']))}</div></section></div>${helpSection}`
);
const about = page(
  'About us',
  `${title('Roam / ' + store.base, 'Made for days out.', 'We design small runs of outdoor equipment around the days we actually have. A morning train, a long stretch on foot and time for a late lunch.')}
 <div class="wrap panorama">${landscape('moorland', true)}</div>
 <section class="wrap section duo"><div class="stack"><small>01 / Inverness</small><h2>From station to shoreline.</h2></div><div class="stack"><p class="copy">Our first pack started with a wet jacket on the luggage rack and nowhere for a sandwich.</p><p>We wanted a bag that would sit under a train seat, carry a day’s worth of gear and still let us reach a folded map without opening the main compartment. A paper pattern, some borrowed webbing and a lot of trips along the canal became the Ridge.</p><p>Today the same table holds layers, caps and bottles. Each piece starts with a question from a walk. Can you open the pocket with cold fingers? Can you replace a buckle when it wears through?</p>${link('shop/ridge', 'Meet Ridge 24', 'textlink')}</div></section>
 <div class="tinted"><section class="wrap section">${heading('How we work.')}${steps([
   [
     'Draw it at full size',
     'Tape the outline of the bag on a table and lay the lunch box, camera and spare layer inside. Change the shape before cutting fabric.'
   ],
   [
     'Take it outside',
     'Walk the same route with two versions. Keep notes about the moments we stop to adjust a strap or go looking for a pocket.'
   ],
   [
     'Bring it back',
     'Look at abrasion and stitching on returned gear. Where the same fault comes up twice, revisit the pattern and the repair method.'
   ]
 ])}</section></div>
 ${workshop}${latest}<div class="wrap section ruled stack"><h2>Tell us what you carry.</h2><p>We read every fit question and repair note. If there’s a detail you’d change, we’d like to hear about it.</p>${link('help#contact', 'Talk to the shop')}</div>`
);
const care = page(
  'Care & repairs',
  `${title('Inverness / Workshop', 'Keep it in play.', 'Clean by material, check the points of wear and ask us about a repair before retiring a favourite piece.')}
 <div class="wrap panorama">${landscape('bench', true)}</div>
 <section class="wrap section duo"><div class="stack"><small>01 / Routine care</small><h2>After a day out.</h2><p>Empty everything and let mud dry before brushing it off. Follow the care label sewn into your piece. For older gear send a photo of the label and we’ll help identify it.</p>${link('journal/care', 'Read our repair notes', 'textlink')}</div><div>${details(products.map((p) => [p.name + ' · ' + p.material, p.care]))}</div></section>
 <div class="tinted"><section class="section wrap stack">${heading('Send in a repair.')}${steps([
   [
     'Show us the wear',
     'Tell us which item you have, how old it is and what happened. Attach one full photo and a close-up in your email app.'
   ],
   [
     'Review the quote',
     'We’ll check for a product fault first. For wear and tear we’ll explain the repair, price, postage and lead time before you agree.'
   ],
   [
     'Post it clean',
     'Wait for your repair reference and our workshop address. Empty pockets, wash as directed and let the item dry. Use tracked postage.'
   ]
 ])}${link('help?topic=Repair#contact', 'Request a repair')}</section></div>
 <section class="wrap section duo"><h2>Workshop questions</h2><div>${details([
   [
     'What can you fix?',
     'We assess seams, zip sliders, webbing and buckles on Roam gear. With widespread fabric wear we may recommend a local specialist or a different repair.'
   ],
   [
     'Will the patch match?',
     'We match the weight of the fabric first. Where the original shade is unavailable, we’ll offer a choice before cutting a patch.'
   ],
   [
     'What if it arrived damaged?',
     'Keep the packaging and send your order reference and photos via <a href="@/help?topic=Fault#contact">our fault form</a>. Wait for return instructions before paying any postage.'
   ]
 ])}</div></section>`
);
const contact = `<section class="wrap section duo ruled" id="contact"><div class="stack"><small>Customer care / ${store.base}</small><h2>Ask the shop.</h2><p>We aim to reply ${store.reply}. For a repair or delivery issue include the item name, the order reference if you have one and a description of the issue.</p><p><a href="mailto:${store.email}">${store.email}</a></p><p>Leave out payment details and private order links. You can attach photos after opening the draft in your email app.</p></div>
 <form class="request panel" method="dialog" data-email="${store.email}" data-subject="Roam shop enquiry">
 ${select('Topic', 'topic', ['Sizing', 'Delivery', 'Return', 'Repair', 'Fault', 'Order', 'Other'])}
 ${input('Your name', 'name', 'text', 'maxlength="80" autocomplete="name" pattern=".*\\S.*"')}${input('Email', 'email', 'email', 'autocomplete="email" maxlength="140"')}
 <label>How can we help?<textarea class="form-control" name="message" required maxlength="800" rows="5"></textarea></label>
 <button class="action" type="submit">Prepare email ${icon('up')}</button><small>Review the draft, then send it in your email app.</small>
 <dialog class="draft" aria-label="Email draft">${close('draft')}<h2>Review your message</h2><textarea class="form-control" rows="9" readonly aria-label="Email text"></textarea><p>Send to ${store.email}. You can also copy the text above.</p><a class="action" data-mail>Open email app ${icon('up')}</a></dialog></form></section>`;
const help = page(
  'Help & contact',
  `${title('Customer care', 'How can we help?')}<nav class="wrap filters help-nav" aria-label="Help topics">${[
    ['delivery', 'Delivery'],
    ['returns', 'Returns'],
    ['contact', 'Contact'],
    ['privacy', 'Privacy']
  ]
    .map(([id, t]) => `<a class="action alt" href="#${id}">${t}</a>`)
    .join('')}${link('orders', 'Order status', 'textlink')}</nav>
 <section class="wrap section duo" id="delivery"><div class="stack"><h2>UK delivery.</h2><p>We pack orders in Inverness on working days. Allow up to two working days after payment for dispatch. The timings below start when your parcel leaves us.</p><p>Island deliveries can take longer. We’ll check your postcode before invoicing you and confirm any change to the estimate.</p></div>
 <div>${store.delivery.map((m) => `<div class="point"><div class="between"><h3>${m.label}</h3><b>${m.price ? '£' + m.price : 'Free'}</b></div><p>${m.eta}</p></div>`).join('')}${link('orders', 'Find an order', 'textlink')}</div></section>
 <div class="tinted" id="returns"><section class="wrap section stack">${heading(store.returnDays + '-day returns.')}${steps(
   [
     [
       'Get in touch',
       `Request a return within ${store.returnDays} days of delivery. Tell us the item, colour, size and reference. Mention any fault before sending the parcel.`
     ],
     [
       'Pack it up',
       'Wait for your return address and reference. Pack unused items with tags and keep proof of postage. You cover change-of-mind postage. We arrange postage for faults.'
     ],
     [
       'Refund or swap',
       'We’ll check the return, confirm any available replacement or arrange a refund to the original payment method. Allow five working days for inspection after arrival.'
     ]
   ]
 )}${link('help?topic=Return#contact', 'Start a return')}</section></div>
 <section class="wrap section duo"><h2>Common questions</h2><div>${details([
   [
     'When do I pay?',
     'We check stock and delivery first, then email an invoice. Payment is handled separately. Never send card details in a message.'
   ],
   [
     'Can I change my order?',
     'Use your private link to cancel a pending request. For a confirmed order or an email request, <a href="@/help?topic=Order#contact">contact us</a> as soon as possible.'
   ],
   [
     'Which size should I choose?',
     'Check <a href="@/size-guide">the size guide</a> against your chest and hip measurements. Each product page also lists its cut or dimensions.'
   ],
   [
     'Can you repair my pack?',
     'Visit <a href="@/care">care and repairs</a> to see what we can mend and how to get a quote.'
   ]
 ])}</div></section>
 ${contact}<section class="wrap section duo ruled" id="privacy"><h2>Order privacy</h2><div class="stack"><p>Your bag, delivery choice and saved gear stay in this browser. When storage is unavailable these item codes and quantities travel in links between pages.</p><p>We use your contact details and address to answer your request, prepare the invoice and arrange delivery with our carrier. Email drafts stay with you until you send them. Keep your order link private as it lets anyone with it check progress and cancel a pending request.</p><p>For questions about your information, corrections or deletion requests, email <a href="mailto:${store.email}">${store.email}</a>.</p></div></section>`
);
export const supportPages = { about, care, help, 'size-guide': sizing };
