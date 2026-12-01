import { buildWholesaleInvoiceHtml } from '../wholesaleInvoice';

it('renders the saved wholesale order in the tracker invoice layout', () => {
  const html = buildWholesaleInvoiceHtml({
    order: {
      id: '42',
      createdAt: '2026-12-02T10:00:00Z',
      totalAmount: 96,
      items: [{ productId: '7', quantity: 2, price: 48, batchNumber: 'B-42' }],
    },
    customer: { name: 'Acme & Sons', phone: '9876543210' },
    products: [{ id: '7', name: 'Medicine A', mrp: 60, gst: 0 }],
  });

  expect(html).toContain('PRIKIND HEALTHCARE PRIVATE LIMITED');
  expect(html).toContain('Acme &amp; Sons');
  expect(html).toContain('WHO-42');
  expect(html).toContain('Medicine A');
  expect(html).toContain('B-42');
  expect(html).toContain('96.00');
});
