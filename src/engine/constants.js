export const TYPES = Object.freeze({ CIN: 'CIN', LLPIN: 'LLPIN', UNKNOWN: 'UNKNOWN' });

export const MIN_INCORPORATION_YEAR = 1850;

export const LISTING_STATUS = Object.freeze({ L: 'Listed', U: 'Unlisted' });

// Used for labels only. A code missing here raises a warning, not an error,
// because these lists may be incomplete.
export const STATE_CODES = Object.freeze({
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CT: 'Chhattisgarh', CG: 'Chhattisgarh',
  DD: 'Daman and Diu', DL: 'Delhi', DN: 'Dadra and Nagar Haveli', GA: 'Goa',
  GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand',
  JK: 'Jammu and Kashmir', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh',
  LD: 'Lakshadweep', MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur',
  MP: 'Madhya Pradesh', MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha', OD: 'Odisha',
  PB: 'Punjab', PY: 'Puducherry', RJ: 'Rajasthan', SK: 'Sikkim', TG: 'Telangana',
  TS: 'Telangana', TN: 'Tamil Nadu', TR: 'Tripura', UP: 'Uttar Pradesh',
  UR: 'Uttarakhand', UK: 'Uttarakhand', UT: 'Uttarakhand', WB: 'West Bengal',
});

export const COMPANY_CLASSES = Object.freeze({
  PLC: 'Public Limited Company',
  PTC: 'Private Limited Company',
  OPC: 'One Person Company',
  NPL: 'Not-for-profit Company',
  GOI: 'Government of India Company',
  SGC: 'State Government Company',
  FLC: 'Financial Lease Company (Public)',
  FTC: 'Subsidiary of a Foreign Company (Private)',
  GAP: 'General Association (Public)',
  GAT: 'General Association (Private)',
  ULL: 'Unlimited Company (Public)',
  ULT: 'Unlimited Company (Private)',
});
