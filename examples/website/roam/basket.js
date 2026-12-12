// Price and validate the same variant keys on the storefront and the order service.
function roamBasket({ products, store }) {
  const variants = new Map();
  for (const p of products)
    for (const [i, colour] of p.colors.entries())
      for (const [j, size] of p.sizes.entries()) {
        const sku = p.id + i + j;
        const stock = p.stock[i][j];
        if (variants.has(sku) || !Number.isInteger(stock) || stock < 0 || !Number.isSafeInteger(p.price) || p.price < 0)
          throw new Error('Check catalogue entry ' + sku);
        variants.set(sku, {
          sku,
          id: p.id,
          colour,
          size,
          name: p.name,
          label: [p.name, colour, size].join(' · '),
          price: p.price,
          stock
        });
      }
  function quote(items, method) {
    const delivery = store.delivery.find((d) => d.id === method);
    if (!delivery || !Array.isArray(items) || items.length > variants.size) return;
    const seen = new Set(),
      lines = [];
    let subtotal = 0;
    for (const pair of items) {
      if (!Array.isArray(pair) || pair.length !== 2) return;
      const [sku, n] = pair;
      const v = variants.get(sku);
      if (!v || seen.has(sku) || !Number.isInteger(n) || n < 1 || n > 99) return;
      seen.add(sku);
      lines.push({ sku, n, label: v.label, amount: n * v.price });
      subtotal += n * v.price;
    }
    return { lines, subtotal, delivery, total: subtotal + delivery.price };
  }
  return { variants, quote };
}
if (typeof module !== 'undefined' && module.exports) module.exports = roamBasket;
