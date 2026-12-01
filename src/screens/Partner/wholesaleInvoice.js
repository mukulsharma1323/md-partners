import { buildPrintableHtml } from './wholesaleInvoiceHtml';

const amount = value => Number.isFinite(Number(value)) ? Number(value) : 0;

export function buildWholesaleInvoiceHtml({ order, customer, products, user, fallbackRows = [] }) {
  const items = order?.items?.length ? order.items : fallbackRows;
  if (!order?.id || !items.length) {
    throw new Error('Order items are not available yet. Please refresh and try again.');
  }

  const productById = new Map(products.map(product => [String(product.id), product]));
  const invoiceRows = items.map(item => {
    const product = productById.get(String(item.productId)) || item.product || {};
    return {
      name: product.name || item.name || `Product ${item.productId}`,
      composition: product.salt || product.composition || '',
      brand: product.maker || product.brand || '',
      packing: product.strength || product.strength_pack_size || '',
      hsnCode: product.hsn || product.hsn_code || '',
      batchNumber: item.batchNumber || item.batch || '',
      expiry: item.expiry || '',
      gstRate: amount(product.gst ?? product.gst_rate),
      mrp: amount(product.mrp),
      netRate: amount(item.price),
      schemeDiscount: amount(item.itemDiscountPercent),
      price: amount(item.price),
      quantity: amount(item.quantity),
    };
  });
  const grossSubtotal = invoiceRows.reduce((sum, row) => sum + row.price * row.quantity, 0);
  const itemDiscountTotal = invoiceRows.reduce(
    (sum, row) => sum + row.price * row.quantity * row.schemeDiscount / 100,
    0,
  );
  const discount = amount(order.discount);
  const total = amount(order.totalAmount) || Math.max(0, grossSubtotal - itemDiscountTotal - discount);
  const gstAmount = amount(order.gst ?? order.gstAmount);
  const invoiceMeta = order.invoiceMeta || {};
  const businessProfile = user?.business_profile || user?.businessProfile;

  return buildPrintableHtml({
    businessProfile,
    billingType: order.billingType || 'wholesale',
    customerName: customer?.name || order.customerName || '',
    phoneNumber: customer?.phone || order.phoneNumber || '',
    paymentMethod: invoiceMeta.paymentMode || order.paymentMode || 'Pending',
    deliveryMethod: order.deliveryMethod || 'To be confirmed',
    discount,
    gstAmount,
    grossSubtotal,
    itemDiscountTotal,
    subtotalAfterItemDiscount: grossSubtotal - itemDiscountTotal,
    taxableAmount: Math.max(0, total - gstAmount),
    total,
    gstNumber: customer?.gstin || order.gstNumber || '',
    drugLicense: customer?.drugLicense || order.drugLicense || '',
    panNumber: customer?.panNumber || order.panNumber || '',
    address: customer?.address || order.address || '',
    state: customer?.state || order.state || '',
    city: customer?.city || order.city || '',
    pincode: customer?.pincode || order.pincode || '',
    notes: order.remarks || '',
    invoiceDate: invoiceMeta.invoiceDate || order.createdAt || new Date(),
    invoiceNumber: invoiceMeta.invoiceNumber || order.invoiceNumber || `WHO-${order.id}`,
    invoiceRows,
    store: null,
  });
}
