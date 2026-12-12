import { link, icon, page } from '../shared/site.mjs';
import { store } from './catalogue.mjs';
import { title, helpSection, close, shelf } from './sections.mjs';

const empty = `<div id="empty" class="panel stack" hidden><h2>Your bag is empty.</h2><p>Pick a colour and size on a product page to add it to your bag.</p><div class="cluster">${link('shop', 'Browse gear')}${link('saved', 'Saved gear', 'textlink')}</div></div>`;
const summary = `<div class="stack totals"><h3>Order summary</h3><dl>
 <div class="between"><dt>Subtotal</dt><dd id="subtotal"></dd></div>
 <div class="between"><dt id="method"></dt><dd id="shipping"></dd></div>
 <div class="between"><dt>Total (GBP)</dt><dd id="total"></dd></div></dl>
 <p id="conflict" role="alert" hidden></p></div>`;
const bag = page(
  'Shopping bag',
  `${title('01 / Bag', 'Your bag.')}<div class="wrap">
 <div id="undo" hidden><span role="status"></span> <button class="under">Undo</button></div>${empty}
 <div class="order-grid"><div class="stack"><div id="bag" aria-label="Bag items"></div>
 <div class="between">${link('shop', 'Continue shopping', 'textlink', 'back')}${link('saved', 'Saved gear', 'textlink', 'heart')}</div></div>
 <aside class="stack panel" id="checkout" hidden><div class="stack"><h3>Choose delivery</h3>${store.delivery.map((m) => `<label class="choice-row"><input type="radio" name="delivery" value="${m.id}"><span>${m.label} · ${m.price ? '£' + m.price : 'Free'}<br>${m.eta} after dispatch</span></label>`).join('')}</div>
 ${summary}${link('checkout', 'Checkout', 'action proceed')}<p>We’ll check your request and email an invoice before dispatch.</p></aside></div></div>
 <div class="tinted">${shelf(['scree', 'tarn', 'burn', 'cairn'], 'Small additions.')}</div>${helpSection}`
);
const field = (label, key, autocomplete, max = 90, extra = '') =>
  `<label class="field">${label}<input name="${key}" class="form-control" type="${key === 'email' ? 'email' : 'text'}" autocomplete="${autocomplete}" maxlength="${max}" ${extra || 'pattern=".*\\S.*"'} required></label>`;
const checkout = page(
  'Checkout',
  `${title('02 / Checkout', 'Delivery details.', 'UK orders only. We’ll confirm availability and arrange payment by invoice. No card details are needed.')}
 <div class="wrap">${empty}<div class="order-grid" id="purchase" hidden><form class="stack" id="order" method="dialog">
 <h2>Contact</h2>${field('Full name', 'name', 'name', 80)}${field('Email for your invoice', 'email', 'email', 140)}
 <h2>UK address</h2>${field('House number and street', 'street', 'address-line1', 110)}<label class="field">Flat or building (optional)<input class="form-control" name="extra" autocomplete="address-line2" maxlength="90"></label>
 <div class="pair">${field('Town or city', 'town', 'address-level2', 70)}${field('UK postcode', 'postcode', 'postal-code', 8, 'pattern="[a-zA-Z]{1,2}[0-9][a-zA-Z0-9]? ?[0-9][a-zA-Z]{2}|[Gg][Ii][Rr] ?0[Aa][Aa]" title="Enter a UK postcode such as IV1 1AA"')}</div>
 <p id="order-note">Review your order and send the request to ${store.email} from your email app. Your details stay here until you send it.</p><p>Read our <a href="@/help#privacy">privacy information</a> and <a href="@/help#returns">returns policy</a>.</p>
 <button type="submit" class="action" id="review">Review order ${icon('next')}</button>
 <dialog class="draft" id="review-order" aria-labelledby="review-heading">${close('order review')}<h2 id="review-heading">Check your order</h2><textarea class="form-control" readonly rows="10" aria-label="Order summary"></textarea>
 <p id="instructions">To place your request, send the draft below in your email app. If it doesn’t open, copy the order or save it and send it to ${store.email}.</p>
 <div class="cluster"><a class="action" data-mail>Open email app ${icon('up')}</a><button class="action" id="send" hidden type="button">Submit order</button><button class="under" type="button" id="save-order">Save a copy</button></div>
 <p role="alert" id="order-error"></p><a class="under" id="recover" href="@/orders" hidden>Check order status</a></dialog></form>
 <aside class="stack panel"><div id="review-lines"></div>${summary}${link('bag', 'Edit bag or delivery', 'textlink', 'back')}</aside></div></div>${helpSection}`
);
const orders = page(
  'Order status',
  `${title('Customer care / Orders', 'Order status.')}
 <section class="wrap duo"><div id="receipt" class="panel stack">
 <h2 id="reference">Find your order</h2><p role="status" id="progress">Open the private link saved when you submitted your request. If you ordered by email or lost your link, contact us with the order date, your name and any invoice reference.</p>
 <div id="receipt-details" hidden class="stack"><div id="purchases"></div>
 <button class="under" id="save-link">Download private order link</button>
 <button class="action alt" id="cancel" hidden>Cancel request</button></div>
 ${link('help?topic=Order#contact', 'Ask about an order', 'textlink')}
 <dialog id="confirm-cancel" aria-label="Cancel order"><h3>Cancel this request?</h3><p>We’ll release the items back into stock. This can’t be undone.</p><div class="cluster"><button type="button" id="release" class="action">Yes, cancel it</button><button class="under" data-close>Keep order</button></div></dialog></div>
 <div class="stack"><h3>From request to dispatch</h3><ol class="stages"><li><b>Pending</b><p>We check availability and delivery. A private link lets you cancel while the request is pending.</p></li><li><b>Confirmed</b><p>Check your inbox for our invoice and payment instructions. For changes contact us before dispatch.</p></li><li><b>Dispatched</b><p>Look for the dispatch email. Use the delivery estimate for the service you chose.</p></li></ol>${link('help#returns', 'Arrange a return', 'textlink')}</div></section>${helpSection}`
);
export const orderPages = { bag, checkout, orders };
