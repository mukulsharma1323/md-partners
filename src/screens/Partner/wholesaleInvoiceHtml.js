
const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});

const escapeHtml = value =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const formatDate = value => dateFormatter.format(new Date(value));
const formatAmount = value => Number(value || 0).toFixed(2);
const numberToWordsBelowThousand = number => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  if (number === 0) {
    return '';
  }

  if (number < 10) {
    return ones[number];
  }

  if (number < 20) {
    return teens[number - 10];
  }

  if (number < 100) {
    return `${tens[Math.floor(number / 10)]}${number % 10 ? ` ${ones[number % 10]}` : ''}`;
  }

  return `${ones[Math.floor(number / 100)]} Hundred${number % 100 ? ` ${numberToWordsBelowThousand(number % 100)}` : ''}`;
};

const numberToIndianWords = number => {
  const value = Math.floor(Number(number || 0));

  if (value === 0) {
    return 'Zero';
  }

  const parts = [];
  const crore = Math.floor(value / 10000000);
  const lakh = Math.floor(value % 10000000 / 100000);
  const thousand = Math.floor(value % 100000 / 1000);
  const remainder = value % 1000;

  if (crore) {
    parts.push(`${numberToWordsBelowThousand(crore)} Crore`);
  }

  if (lakh) {
    parts.push(`${numberToWordsBelowThousand(lakh)} Lakh`);
  }

  if (thousand) {
    parts.push(`${numberToWordsBelowThousand(thousand)} Thousand`);
  }

  if (remainder) {
    parts.push(numberToWordsBelowThousand(remainder));
  }

  return parts.join(' ').trim();
};

const DEFAULT_COMPANY_PROFILE = {
  companyName: 'PRIKIND HEALTHCARE PRIVATE LIMITED',
  address: 'Raja Colony, Transit Rudrapur, Udham Singh Nagar, Uttarakhand-263153',
  contactLine: 'Phone: +91 8755810744  Website: www.prikind.com  E-mail: sales@prikind.com',
  regdAddress: 'Regd. Add: Kashipur-Sitarganj Highway, 180 Lalpur Kichha, Rudrapur, Udham Singh Nagar, Uttarakhand 263148',
  gstin: '05AAPCP4300G1ZN',
  registeredState: '05 UTTARAKHAND',
  cin: 'U21001UT2025PTC018590',
  pan: 'AAPCP4300G',
  drugLicense: '20B/UA-UDH-143325, 21B/UA-UDH-143326',
  supportPhone: '+91 8755810744'
};

const buildPrintableHtml = payload => {
  const COMPANY_PROFILE = payload.businessProfile && Object.keys(payload.businessProfile).length
    ? payload.businessProfile
    : DEFAULT_COMPANY_PROFILE;
  const {
    customerName,
    phoneNumber,
    deliveryMethod,
    discount,
    gstAmount,
    grossSubtotal,
    itemDiscountTotal,
    subtotalAfterItemDiscount,
    taxableAmount,
    total,
    gstNumber,
    drugLicense,
    panNumber,
    address,
    state,
    city,
    notes,
    invoiceDate,
    invoiceNumber,
    invoiceRows
  } = payload;

  const grandTotalWords = `${numberToIndianWords(total)} Rupees Only`;
  const roundedGrossSubtotal = Number(grossSubtotal || 0);
  const roundedItemDiscountTotal = Number(itemDiscountTotal || 0);
  const roundedSubtotalAfterItemDiscount = Number(subtotalAfterItemDiscount || 0);
  const roundedTaxableAmount = Number(taxableAmount || 0);
  const roundOff = Number(total || 0) - Number((roundedTaxableAmount + Number(gstAmount || 0)).toFixed(2));
  const invoiceTypeLabel = 'Order Summary — Not a Tax Invoice';
  const buyerName = customerName || '';
  const buyerAddress = address || notes || '';
  const buyerGstin = gstNumber || '';
  const buyerState = state || '';
  const invoiceDateText = formatDate(invoiceDate);

  const itemRows = invoiceRows
    .map((row, index) => {
      const rate = Number(row.price || 0);
      const quantity = Number(row.quantity || 0);
      const gstRate = Number(row.gstRate || 0);
      const displayMrp = Number(row.mrp || rate);
      const netRate = Number(row.netRate || rate);
      const discountPercent = Number(row.schemeDiscount || 0);
      const basicAmount = netRate * quantity;

      return `
        <tr>
          <td>${index + 1}</td>
          <td class="text-left">
            <div class="item-name">${escapeHtml(row.name)}</div>
            <div class="item-meta">${escapeHtml(row.composition || row.brand || 'Medicine')}</div>
          </td>
          <td>${escapeHtml(row.packing || '10X10')}</td>
          <td>${escapeHtml(row.hsnCode || '300490')}</td>
          <td>${gstRate}%</td>
          <td>${escapeHtml(row.batchNumber || 'BT-PENDING')}</td>
          <td>${escapeHtml(row.expiry || 'NA')}</td>
          <td>${formatAmount(displayMrp)}</td>
          <td>${formatAmount(netRate)}</td>
          <td>${formatAmount(discountPercent)}</td>
          <td>${formatAmount(rate)}</td>
          <td>${quantity}</td>
          <td>${formatAmount(basicAmount)}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(invoiceNumber)}</title>
        <style>
          @page {
            size: A4;
            margin: 12mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            color: #111827;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 11px;
            line-height: 1.25;
            background: #ffffff;
          }

          .invoice {
            width: 100%;
            border: 1px solid #111827;
          }

          .center {
            text-align: center;
          }

          .title {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 0.2px;
          }

          .subtitle {
            font-size: 11px;
            margin-top: 3px;
          }

          .section {
            border-top: 1px solid #111827;
          }

          .top-meta {
            width: 100%;
            border-collapse: collapse;
          }

          .top-meta td {
            border: 1px solid #111827;
            padding: 4px 6px;
            font-size: 10px;
            font-weight: 700;
          }

          .party-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }

          .panel {
            min-height: 110px;
            padding: 6px 8px;
          }

          .panel + .panel {
            border-left: 1px solid #111827;
          }

          .panel-title {
            font-size: 10px;
            font-weight: 700;
            margin-bottom: 6px;
          }

          .buyer-name {
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 4px;
          }

          .compact-grid {
            width: 100%;
            border-collapse: collapse;
          }

          .compact-grid td {
            border: 1px solid #111827;
            padding: 3px 5px;
            font-size: 10px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th,
          td {
            border: 1px solid #111827;
            padding: 4px 4px;
            vertical-align: top;
            text-align: center;
            font-size: 10px;
          }

          th {
            background: #f3f4f6;
            font-size: 10px;
            font-weight: 700;
          }

          .text-left {
            text-align: left;
          }

          .item-name {
            font-weight: 700;
          }

          .item-meta {
            font-size: 10px;
            color: #6b7280;
            margin-top: 2px;
          }

          .bottom-grid {
            display: grid;
            grid-template-columns: minmax(0, 1.45fr) 120px 220px;
          }

          .bank-box,
          .qr-box,
          .amount-box {
            min-height: 140px;
            padding: 6px 8px;
          }

          .qr-box,
          .amount-box {
            border-left: 1px solid #111827;
          }

          .bank-line {
            margin-top: 4px;
            font-size: 10px;
          }

          .qr-frame {
            margin: 8px auto 0;
            height: 104px;
            width: 104px;
            border: 1px solid #111827;
            overflow: hidden;
            background: #ffffff;
          }

          .qr-frame img {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .amount-table td {
            font-size: 11px;
            padding: 5px 6px;
          }

          .amount-table .label-cell {
            text-align: left;
            font-weight: 700;
          }

          .terms-box {
            border-top: 1px solid #111827;
            padding: 6px 8px;
          }

          .terms-box ol {
            margin: 4px 0 0 16px;
            padding: 0;
          }

          .terms-box li {
            margin-bottom: 3px;
          }

          .signature-row {
            display: grid;
            grid-template-columns: 1fr 220px;
            border-top: 1px solid #111827;
          }

          .signature-left,
          .signature-right {
            min-height: 92px;
            padding: 6px 8px;
          }

          .signature-right {
            border-left: 1px solid #111827;
            text-align: center;
            font-weight: 700;
          }

          .stamp {
            margin: 6px auto 6px;
            width: 82px;
            height: 82px;
            border: 2px solid #4456a6;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #4456a6;
            font-size: 12px;
            font-weight: 800;
          }

          .muted {
            color: #4b5563;
          }

          .small {
            font-size: 10px;
          }
        </style>
      </head>
      <body>
        <div class="invoice">
          <div class="center" style="padding: 8px 12px 6px;">
            <div class="title">${escapeHtml(COMPANY_PROFILE.companyName)}</div>
            <div class="subtitle">${escapeHtml(COMPANY_PROFILE.address)}</div>
            <div class="subtitle">${escapeHtml(COMPANY_PROFILE.contactLine)}</div>
            <div class="subtitle">${escapeHtml(COMPANY_PROFILE.regdAddress)}</div>
          </div>

          <table class="top-meta">
            <tr>
              <td>GSTIN : ${escapeHtml(COMPANY_PROFILE.gstin)}</td>
              <td>REGISTERED STATE : ${escapeHtml(COMPANY_PROFILE.registeredState)}</td>
              <td>CIN NO : ${escapeHtml(COMPANY_PROFILE.cin)}</td>
              <td>PAN NO : ${escapeHtml(COMPANY_PROFILE.pan)}</td>
            </tr>
          </table>

          <div class="section party-grid">
            <div class="panel">
              <div class="panel-title">Customer :</div>
              <div class="buyer-name">${escapeHtml(buyerName)}</div>
              <div class="small">Address : ${escapeHtml(buyerAddress)}</div>
              <div class="small">Mobile No. : +91 ${escapeHtml(phoneNumber || '')}</div>
              <div class="small">GSTIN : ${escapeHtml(buyerGstin)}</div>
              <div class="small">STATE : ${escapeHtml(buyerState)}</div>
              <div class="small">DL.NO. : ${escapeHtml(drugLicense || '')}</div>
              <div class="small">PAN No. : ${escapeHtml(panNumber || '')}</div>
            </div>
            <div class="panel">
              <div class="panel-title">Delivery To :</div>
              <div class="buyer-name">${escapeHtml(buyerName)}</div>
              <div class="small">Address : ${escapeHtml(buyerAddress)}</div>
              <div class="small">Mobile No. : +91 ${escapeHtml(phoneNumber || '')}</div>
              <div class="small">GSTIN : ${escapeHtml(buyerGstin)}</div>
              <div class="small">Bill Type : ${escapeHtml(invoiceTypeLabel)}</div>
            </div>
          </div>

          <table class="compact-grid">
            <tr>
              <td>Transport : ${escapeHtml(deliveryMethod || 'Self Pickup')}</td>
              <td>Total Cases : To be confirmed</td>
              <td>Order Ref. : ${escapeHtml(invoiceNumber)}</td>
              <td>Order Date : ${escapeHtml(invoiceDateText)}</td>
            </tr>
            <tr>
              <td>LR.No. :</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Dispatch To : ${escapeHtml(city || 'NA')}</td>
              <td></td>
              <td>Insurance No. :</td>
              <td>Chq. No. :</td>
            </tr>
            <tr>
              <td>LR.Date :</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Weight : To be confirmed</td>
              <td></td>
              <td>Payment status : Not recorded</td>
              <td></td>
            </tr>
          </table>

          <div class="section">
            <table>
              <thead>
                <tr>
                  <th>Sr</th>
                  <th>Description of Goods</th>
                  <th>Packing</th>
                  <th>HSN</th>
                  <th>GST</th>
                  <th>Batch No.</th>
                  <th>Exp. Dt</th>
                  <th>MRP</th>
                  <th>Net Rate</th>
                  <th>S. Dis. %</th>
                  <th>Rate</th>
                  <th>QTY.</th>
                  <th>Basic Amt.</th>
                </tr>
              </thead>
              <tbody>
                ${itemRows}
              </tbody>
            </table>
          </div>

          <div class="section bottom-grid">
            <div class="bank-box">
              <div class="small">Pricing, tax and payment details are subject to final confirmation by the distribution team.</div>
            </div>

            <div class="qr-box center">
              <div style="font-weight: 700; color: #3743a5;">ORDER SUMMARY</div>
              <div class="small">Not a tax invoice</div>
            </div>

            <div class="amount-box" style="padding: 0;">
              <table class="amount-table">
                <tbody>
                  <tr>
                    <td class="label-cell">GROSS SUBTOTAL</td>
                    <td>${formatAmount(roundedGrossSubtotal)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell">ITEM DISCOUNT</td>
                    <td>${formatAmount(roundedItemDiscountTotal)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell">AFTER ITEM DISC.</td>
                    <td>${formatAmount(roundedSubtotalAfterItemDiscount)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell">BILL DISCOUNT</td>
                    <td>${formatAmount(discount)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell">Subtotal</td>
                    <td>${formatAmount(roundedTaxableAmount)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell">Tax (final invoice)</td>
                    <td>—</td>
                  </tr>
                  <tr>
                    <td class="label-cell">Total</td>
                    <td>${formatAmount(total)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell">Rounding</td>
                    <td>${formatAmount(roundOff)}</td>
                  </tr>
                  <tr>
                    <td class="label-cell"><strong>Estimated Order Value</strong></td>
                    <td><strong>${formatAmount(total)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="terms-box">
            <div class="small"><strong>Rs. ${escapeHtml(grandTotalWords)}</strong></div>
            <div class="small" style="margin-top: 4px;"><strong>Terms :</strong></div>
            <div class="small">This document confirms the order request. The final invoice will be provided after fulfilment.</div>
            <div class="small" style="margin-top: 4px;">For Any Queries Please Contact Mobile No.: ${escapeHtml(COMPANY_PROFILE.supportPhone)}</div>
          </div>

          
        </div>
      </body>
    </html>
  `;
};


export { buildPrintableHtml };
