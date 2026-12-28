export type PaymentMode =
  | "Bank"
  | "Cash"
  | "Cheque"
  | "Credit Card"
  | "Debit Card"
  | "E-Transfer"
  | "Gift Card"
  | "Store Account";

export interface SaleLineItem {
  id: string;
  itemName: string;
  company: string;
  tag: string;
  trackingNumber: string;
  quantity: number;
  rate: number;
  discountPct: number;
  gstPct: number;
}

export interface SaleRecord {
  id: string;
  invoiceNo: string;
  date: string;
  mobile: string;
  customerName: string;
  email: string;
  paymentMode: PaymentMode;
  receiver: string;
  items: SaleLineItem[];
  totalQuantity: number;
  subTotal: number;
  taxTotal: number;
  total: number;
}

export interface MasterItem {
  id: string;
  code: string;
  name: string;
  category: string;
  company: string;
  rate: number;
  gstPct: number;
  stock: number;
}

export interface MasterCustomer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  balance: number;
}

export interface MasterSimple {
  id: string;
  name: string;
  code?: string;
  details?: string;
  rateOrPct?: string;
  status: "Active" | "Inactive";
}

export interface TransactionRecord {
  id: string;
  voucherNo: string;
  date: string;
  type: "Expenses" | "Expenses 2" | "Purchase" | "Store Account Receive";
  partyOrHead: string;
  paymentMode: PaymentMode;
  amount: number;
  notes: string;
}

export const PAYMENT_MODES: PaymentMode[] = [
  "Bank",
  "Cash",
  "Cheque",
  "Credit Card",
  "Debit Card",
  "E-Transfer",
  "Gift Card",
  "Store Account",
];

export const INITIAL_COMPANIES: MasterSimple[] = [
  { id: "c6", code: "BOX", name: "BOX", details: "Packaging Box", status: "Active" },
  { id: "c7", code: "BWR", name: "BUBBLE WRAP", details: "Protective Packaging", status: "Active" },
  { id: "c8", code: "CAN", name: "Canpar", details: "Canpar Courier", status: "Active" },
  { id: "c9", code: "DHL", name: "DHL", details: "DHL International", status: "Active" },
  { id: "c10", code: "FDX", name: "FedEx Express - Ground", details: "FedEx Express & Ground", status: "Active" },
  { id: "c12", code: "LOO", name: "Loomis", details: "Loomis Express", status: "Active" },
  { id: "c13", code: "PNS", name: "Pack & Ship", details: "In-house Pack & Ship", status: "Active" },
  { id: "c14", code: "PUR", name: "Purolator Express - Ground", details: "Purolator Express & Ground", status: "Active" },
  { id: "c3", code: "UPS", name: "UPS", details: "Standard & Express", status: "Active" },
  { id: "c5", code: "CP", name: "Canada Post", details: "Xpresspost & Regular", status: "Active" },
];

export const INITIAL_CUSTOMERS: MasterCustomer[] = [
  { id: "cu1", name: "Walk-in Customer", mobile: "416-555-0100", email: "walkin@packnship.ca", city: "Toronto", balance: 0 },
  { id: "cu2", name: "Apex Logistics Ltd", mobile: "905-555-0142", email: "billing@apexlogistics.ca", city: "Mississauga", balance: 420.5 },
  { id: "cu3", name: "Maple Leaf Imports", mobile: "647-555-0198", email: "accounts@mapleimports.ca", city: "Brampton", balance: 185.0 },
  { id: "cu4", name: "Sarah Jenkins", mobile: "416-555-0177", email: "s.jenkins@email.com", city: "Toronto", balance: 0 },
];

export const INITIAL_ITEMS: MasterItem[] = [
  { id: "i7", code: "BOX-5X5", name: "BOX 5X5X5", category: "Packaging", company: "Canada Post", rate: 4.5, gstPct: 13, stock: 250 },
  { id: "i8", code: "MISC", name: "Miscellaneous Item", category: "Services", company: "Canada Post", rate: 0, gstPct: 13, stock: 999 },
  { id: "i9", code: "SHP-WEST", name: "Shipping (BC,AB,MB,NT,NU,PQ/QC,SK,YK)", category: "Courier", company: "Purolator", rate: 28.0, gstPct: 5, stock: 999 },
  { id: "i10", code: "SHP-INT-NT", name: "Shipping (International - No Tax)", category: "Courier", company: "DHL Express", rate: 65.0, gstPct: 0, stock: 999 },
  { id: "i11", code: "SHP-ATL", name: "Shipping (NS,NB,NFL,PEI)", category: "Courier", company: "Purolator", rate: 30.0, gstPct: 15, stock: 999 },
  { id: "i12", code: "SHP-ON", name: "Shipping (ON,NFLD)", category: "Courier", company: "Purolator", rate: 22.0, gstPct: 13, stock: 999 },
  { id: "i1", code: "SHIP-INT", name: "International Express Parcel", category: "Courier", company: "DHL Express", rate: 65.0, gstPct: 13, stock: 999 },
  { id: "i2", code: "SHIP-DOM", name: "Domestic Ground Parcel", category: "Courier", company: "Purolator", rate: 24.5, gstPct: 13, stock: 999 },
  { id: "i3", code: "BOX-LG", name: "Heavy Duty Shipping Box (L)", category: "Packaging", company: "Canada Post", rate: 8.99, gstPct: 13, stock: 145 },
  { id: "i4", code: "BOX-MD", name: "Standard Shipping Box (M)", category: "Packaging", company: "Canada Post", rate: 5.49, gstPct: 13, stock: 210 },
  { id: "i5", code: "BUBBLE", name: "Bubble Wrap Roll (10m)", category: "Packaging", company: "FedEx", rate: 12.0, gstPct: 13, stock: 58 },
  { id: "i6", code: "MAIL-DOC", name: "Document Courier Envelope", category: "Courier", company: "FedEx", rate: 32.0, gstPct: 13, stock: 340 },
];

export const INITIAL_EXPENSE_HEADS: MasterSimple[] = [
  { id: "eh1", code: "RENT", name: "Store Rent & Lease", details: "Monthly facility lease", status: "Active" },
  { id: "eh2", code: "UTIL", name: "Utilities & Internet", details: "Hydro, water, fiber", status: "Active" },
  { id: "eh3", code: "SUPP", name: "Office & Packing Supplies", details: "Tape, labels, toner", status: "Active" },
  { id: "eh4", code: "FUEL", name: "Local Pickup Fuel", details: "Van fuel & maintenance", status: "Active" },
];

export const INITIAL_CATEGORIES: MasterSimple[] = [
  { id: "cat1", code: "COUR", name: "Courier", details: "Domestic & international shipping", status: "Active" },
  { id: "cat2", code: "PACK", name: "Packaging", details: "Boxes, mailers, bubble wrap", status: "Active" },
  { id: "cat3", code: "SERV", name: "Services", details: "Printing, mailbox rental, notary", status: "Active" },
];

export const INITIAL_SUPPLIERS: MasterSimple[] = [
  { id: "sup1", code: "ULINE", name: "Uline Canada", details: "Packaging & warehouse supplies", status: "Active" },
  { id: "sup2", code: "STAP", name: "Staples Business", details: "Office stationery & labels", status: "Active" },
];

export const INITIAL_TAX_TYPES: MasterSimple[] = [
  { id: "tx-west", code: "WEST", name: "BC,AB,MB,NT,NU,PQ/QC,SK,YK", rateOrPct: "5%", details: "5% GST", status: "Active" },
  { id: "tx-intl", code: "INTL", name: "International - No Tax", rateOrPct: "0%", details: "Zero Rated / Exempt", status: "Active" },
  { id: "tx-atl", code: "ATL", name: "NS,NB,NFL,PEI", rateOrPct: "15%", details: "15% HST", status: "Active" },
  { id: "tx-on-nfld", code: "ON-NL", name: "ON,NFLD", rateOrPct: "13%", details: "13% HST", status: "Active" },
  { id: "tx-on", code: "ON", name: "Ontario (ON)", rateOrPct: "13%", details: "13% HST", status: "Active" },
  { id: "tx-ab", code: "AB", name: "Alberta (AB)", rateOrPct: "5%", details: "5% GST", status: "Active" },
  { id: "tx-bc", code: "BC", name: "British Columbia (BC)", rateOrPct: "12%", details: "5% GST + 7% PST", status: "Active" },
  { id: "tx-mb", code: "MB", name: "Manitoba (MB)", rateOrPct: "12%", details: "5% GST + 7% RST", status: "Active" },
  { id: "tx-nb", code: "NB", name: "New Brunswick (NB)", rateOrPct: "15%", details: "15% HST", status: "Active" },
  { id: "tx-nl", code: "NL", name: "Newfoundland & Labrador (NL)", rateOrPct: "15%", details: "15% HST", status: "Active" },
  { id: "tx-ns", code: "NS", name: "Nova Scotia (NS)", rateOrPct: "15%", details: "15% HST", status: "Active" },
  { id: "tx-nt", code: "NT", name: "Northwest Territories (NT)", rateOrPct: "5%", details: "5% GST", status: "Active" },
  { id: "tx-nu", code: "NU", name: "Nunavut (NU)", rateOrPct: "5%", details: "5% GST", status: "Active" },
  { id: "tx-pe", code: "PE", name: "Prince Edward Island (PE)", rateOrPct: "15%", details: "15% HST", status: "Active" },
  { id: "tx-qc", code: "QC", name: "Quebec (QC)", rateOrPct: "14.975%", details: "5% GST + 9.975% QST", status: "Active" },
  { id: "tx-sk", code: "SK", name: "Saskatchewan (SK)", rateOrPct: "11%", details: "5% GST + 6% PST", status: "Active" },
  { id: "tx-yt", code: "YT", name: "Yukon (YT)", rateOrPct: "5%", details: "5% GST", status: "Active" },
  { id: "tx-ex", code: "EXEMPT", name: "Zero Rated / Exempt", rateOrPct: "0%", details: "International freight exempt", status: "Active" },
];

export const INITIAL_SALES: SaleRecord[] = [
  {
    id: "s1",
    invoiceNo: "INV-2026-1041",
    date: "2026-12-14",
    mobile: "905-555-0142",
    customerName: "Apex Logistics Ltd",
    email: "billing@apexlogistics.ca",
    paymentMode: "Credit Card",
    receiver: "John Miller (London, UK)",
    items: [
      {
        id: "sl1",
        itemName: "International Express Parcel",
        company: "DHL Express",
        tag: "Priority",
        trackingNumber: "DHL-884920112",
        quantity: 2,
        rate: 65.0,
        discountPct: 5,
        gstPct: 13,
      },
      {
        id: "sl2",
        itemName: "Heavy Duty Shipping Box (L)",
        company: "Canada Post",
        tag: "Box",
        trackingNumber: "PKG-001",
        quantity: 2,
        rate: 8.99,
        discountPct: 0,
        gstPct: 13,
      },
    ],
    totalQuantity: 4,
    subTotal: 141.48,
    taxTotal: 18.39,
    total: 159.87,
  },
  {
    id: "s2",
    invoiceNo: "INV-2026-1040",
    date: "2026-12-13",
    mobile: "416-555-0177",
    customerName: "Sarah Jenkins",
    email: "s.jenkins@email.com",
    paymentMode: "E-Transfer",
    receiver: "David Jenkins (Vancouver, BC)",
    items: [
      {
        id: "sl3",
        itemName: "Domestic Ground Parcel",
        company: "Purolator",
        tag: "Ground",
        trackingNumber: "PUR-55201944",
        quantity: 1,
        rate: 24.5,
        discountPct: 0,
        gstPct: 13,
      },
    ],
    totalQuantity: 1,
    subTotal: 24.5,
    taxTotal: 3.19,
    total: 27.69,
  },
  {
    id: "s3",
    invoiceNo: "INV-2026-1039",
    date: "2026-12-12",
    mobile: "647-555-0198",
    customerName: "Maple Leaf Imports",
    email: "accounts@mapleimports.ca",
    paymentMode: "Store Account",
    receiver: "Customs Broker Desk",
    items: [
      {
        id: "sl4",
        itemName: "Document Courier Envelope",
        company: "FedEx",
        tag: "Docs",
        trackingNumber: "FDX-771029384",
        quantity: 3,
        rate: 32.0,
        discountPct: 0,
        gstPct: 13,
      },
    ],
    totalQuantity: 3,
    subTotal: 96.0,
    taxTotal: 12.48,
    total: 108.48,
  },
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: "t1",
    voucherNo: "EXP-2026-301",
    date: "2026-12-14",
    type: "Expenses",
    partyOrHead: "Office & Packing Supplies",
    paymentMode: "Debit Card",
    amount: 148.5,
    notes: "Thermal shipping labels and packing tape",
  },
  {
    id: "t2",
    voucherNo: "PUR-2026-118",
    date: "2026-12-12",
    type: "Purchase",
    partyOrHead: "Uline Canada",
    paymentMode: "Bank",
    amount: 640.0,
    notes: "Restocked 100x Large & Medium shipping boxes",
  },
  {
    id: "t3",
    voucherNo: "REC-2026-089",
    date: "2026-12-11",
    type: "Store Account Receive",
    partyOrHead: "Apex Logistics Ltd",
    paymentMode: "E-Transfer",
    amount: 350.0,
    notes: "Partial payment against November statement",
  },
];
