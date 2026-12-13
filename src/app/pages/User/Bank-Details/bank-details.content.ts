export interface BankDetails {
  bank: string;
  name: string;
  account: string;
  ifsc: string;
  type?: string;
  micr?: string;
  branch?: string;
  address?: string;
}

export interface BankContact {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
}

export interface BankSection {
  title: string;
  description: string;
  image?: string;
  bankDetails?: BankDetails;
  notes?: string;
  contact?: BankContact;
}

export const BANK_PAGE_CONTENT = {
  pageTitle: 'Bank Details',

  heading: 'Contributions & Bank Information',

  subheading:
    'Details to support the preservation of dharmic traditions and sacred temple activities.',

  detailsHeading: 'Bank Details',

  instructionsHeading: 'Instructions & Contact',

  instructions: {
    moneyOrders: 'Money Orders are also accepted.',
    cheque: 'Cheque or DD in favour of:',
    beneficiary: 'SRI DASARATHY TRUST',
    address: [
      '4/345, Sannadhi Street,',
      'Singaperumal Koil,',
      'Chengalpattu District,',
      'Tamil Nadu – 603 204'
    ]
  }
};

export const BANK_TABS: BankSection[] = [

  // ================= SRI DASARATHY TRUST =================
  {
    title: 'Sri Dasarathy Trust - CUB',

    description:
      'All funds in this account will be used by Sri Dasarathy Trust.',

    image: '/images/mudaliandan/bank-2.png',

    bankDetails: {
      bank: 'City Union Bank',
      name: 'SRI DASARATHY TRUST',
      account: '510909010019290',
      ifsc: 'CIUB0000271',
      type: 'Current',
      branch: 'Singaperumal Koil, Kanchipuram District',
      address: 'Singaperumal Koil, Kanchipuram District'
    },

    notes:
      '💡 Money orders, Cheque, or Cash accepted. International transfers not accepted.',

    contact: {
      name: 'Sri Lakshmi Narasimhan Swami',
      phone: '89252 56626',
      email: 'acharya@mudaliandan.com',
      message: 'Please contact for receipt and further details.'
    }
  },

  // ================= ACHARYA SAMBHAVANAI =================
  {
    title: 'Acharya Sambhavanai - CUB',

    description:
      "The money received in this Account will be used only for our Varthamana Acharyan. If any Sishya or Abhimani didn't get an opportunity to get blessings from Acharyan but would like to offer Acharya Sambavanai, contributions can be made directly to our Varthamana Acharyan.",

    image: '/images/mudaliandan/bank3.png',

    bankDetails: {
      bank: 'City Union Bank',
      name: 'Bhakthiipraven',
      account: '500101010444648',
      ifsc: 'CIUB0000271',
      type: 'Savings Account',
      branch: 'Singaperumal Koil',
      address: 'Singaperumal Koil, Tamil Nadu 603204'
    },

    notes:
      '💡 This account can be used for RTGS & NEFT transactions'
  }

];