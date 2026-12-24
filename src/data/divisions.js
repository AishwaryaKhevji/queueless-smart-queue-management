/**
 * Division configuration for QueueLess – Smart Queue Management System
 * Strictly separates Hospital Queue and Bank Queue data, branding, and services.
 */

export const DIVISIONS = {
  hospital: {
    id: 'hospital',
    label: 'HOSPITAL',
    queueTitle: 'HOSPITAL QUEUE',
    orgName: 'CITY CARE MULTISPECIALITY HOSPITAL',
    shortDesc: 'Get your hospital service token without standing in a long queue.',
    homeCardDesc: 'Get your hospital token.',
    enterButton: 'ENTER HOSPITAL',
    serviceLabel: 'Department',
    prefix: 'H',
    accentColor: '#0284C7', // soft medical blue
    accentDark: '#0369A1',
    accentSoft: '#E0F2FE',
    accentText: '#0369A1',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    buttonClass: 'bg-sky-600 hover:bg-sky-700 text-white',
    softBgClass: 'bg-sky-50',
    borderClass: 'border-sky-200 hover:border-sky-400',
    counterLabelPrefix: 'Hospital Counter',
    services: {
      general_consultation: {
        id: 'general_consultation',
        name: 'General Consultation',
        icon: 'Stethoscope',
        avgServiceTime: 5,
        description: 'Routine checkups, fever, and general physician visits.',
        color: '#0284C7',
        bgTint: '#E0F2FE',
        textColor: '#0369A1',
      },
      dental_department: {
        id: 'dental_department',
        name: 'Dental Department',
        icon: 'Smile',
        avgServiceTime: 10,
        description: 'Toothache, cleaning, checkups, and dental care.',
        color: '#0D9488',
        bgTint: '#CCFBF1',
        textColor: '#0F766E',
      },
      eye_department: {
        id: 'eye_department',
        name: 'Eye Department',
        icon: 'Eye',
        avgServiceTime: 8,
        description: 'Vision testing, eye checkups, and consultation.',
        color: '#2563EB',
        bgTint: '#DBEAFE',
        textColor: '#1D4ED8',
      },
      pharmacy: {
        id: 'pharmacy',
        name: 'Pharmacy',
        icon: 'Pill',
        avgServiceTime: 4,
        description: 'Collect prescribed medicines and health supplies.',
        color: '#16A34A',
        bgTint: '#DCFCE7',
        textColor: '#15803D',
      },
      billing_payment: {
        id: 'billing_payment',
        name: 'Billing and Payment',
        icon: 'Receipt',
        avgServiceTime: 5,
        description: 'Consultation fees, test bills, and payment receipts.',
        color: '#0369A1',
        bgTint: '#E0F2FE',
        textColor: '#075985',
      },
    },
    counters: {
      '1': {
        id: '1',
        name: 'Hospital Counter 01',
        shortName: 'Counter 01',
        status: 'active',
        services: ['general_consultation', 'dental_department', 'eye_department', 'pharmacy', 'billing_payment'],
        currentTokenId: null,
        currentTokenNumber: null,
        servedToday: 0,
      },
      '2': {
        id: '2',
        name: 'Hospital Counter 02',
        shortName: 'Counter 02',
        status: 'active',
        services: ['general_consultation', 'dental_department', 'eye_department', 'pharmacy', 'billing_payment'],
        currentTokenId: null,
        currentTokenNumber: null,
        servedToday: 0,
      },
      '3': {
        id: '3',
        name: 'Hospital Counter 03',
        shortName: 'Counter 03',
        status: 'active',
        services: ['general_consultation', 'dental_department', 'eye_department', 'pharmacy', 'billing_payment'],
        currentTokenId: null,
        currentTokenNumber: null,
        servedToday: 0,
      },
    },
  },

  bank: {
    id: 'bank',
    label: 'BANK',
    queueTitle: 'BANK QUEUE',
    orgName: 'CITY FIRST BANK',
    shortDesc: 'Take a digital token and complete your banking service without standing in a long queue.',
    homeCardDesc: 'Get your banking token.',
    enterButton: 'ENTER BANK',
    serviceLabel: 'Service',
    prefix: 'B',
    accentColor: '#16A34A', // soft trustworthy green
    accentDark: '#15803D',
    accentSoft: '#DCFCE7',
    accentText: '#15803D',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    softBgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200 hover:border-emerald-400',
    counterLabelPrefix: 'Bank Counter',
    services: {
      cash_deposit: {
        id: 'cash_deposit',
        name: 'Cash Deposit',
        icon: 'ArrowDownCircle',
        avgServiceTime: 4,
        description: 'Deposit cash into your savings or current account.',
        color: '#16A34A',
        bgTint: '#DCFCE7',
        textColor: '#15803D',
      },
      cash_withdrawal: {
        id: 'cash_withdrawal',
        name: 'Cash Withdrawal',
        icon: 'ArrowUpCircle',
        avgServiceTime: 4,
        description: 'Withdraw cash from your bank account quickly.',
        color: '#0D9488',
        bgTint: '#CCFBF1',
        textColor: '#0F766E',
      },
      account_enquiry: {
        id: 'account_enquiry',
        name: 'Account Enquiry',
        icon: 'HelpCircle',
        avgServiceTime: 5,
        description: 'Check balance, statements, or general account help.',
        color: '#0284C7',
        bgTint: '#E0F2FE',
        textColor: '#0369A1',
      },
      passbook_update: {
        id: 'passbook_update',
        name: 'Passbook Update',
        icon: 'BookOpen',
        avgServiceTime: 3,
        description: 'Print and update your latest passbook entries.',
        color: '#2563EB',
        bgTint: '#DBEAFE',
        textColor: '#1D4ED8',
      },
      loan_enquiry: {
        id: 'loan_enquiry',
        name: 'Loan Enquiry',
        icon: 'Landmark',
        avgServiceTime: 10,
        description: 'Information about home, education, or personal loans.',
        color: '#0F766E',
        bgTint: '#CCFBF1',
        textColor: '#115E59',
      },
      new_account_opening: {
        id: 'new_account_opening',
        name: 'New Account Opening',
        icon: 'UserPlus',
        avgServiceTime: 12,
        description: 'Open a new savings, salary, or fixed deposit account.',
        color: '#15803D',
        bgTint: '#DCFCE7',
        textColor: '#166534',
      },
    },
    counters: {
      '1': {
        id: '1',
        name: 'Bank Counter 01',
        shortName: 'Counter 01',
        status: 'active',
        services: ['cash_deposit', 'cash_withdrawal', 'account_enquiry', 'passbook_update', 'loan_enquiry', 'new_account_opening'],
        currentTokenId: null,
        currentTokenNumber: null,
        servedToday: 0,
      },
      '2': {
        id: '2',
        name: 'Bank Counter 02',
        shortName: 'Counter 02',
        status: 'active',
        services: ['cash_deposit', 'cash_withdrawal', 'account_enquiry', 'passbook_update', 'loan_enquiry', 'new_account_opening'],
        currentTokenId: null,
        currentTokenNumber: null,
        servedToday: 0,
      },
      '3': {
        id: '3',
        name: 'Bank Counter 03',
        shortName: 'Counter 03',
        status: 'active',
        services: ['cash_deposit', 'cash_withdrawal', 'account_enquiry', 'passbook_update', 'loan_enquiry', 'new_account_opening'],
        currentTokenId: null,
        currentTokenNumber: null,
        servedToday: 0,
      },
    },
  },
};

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildEmptyDivisionState(divisionId) {
  const cfg = DIVISIONS[divisionId];
  return {
    services: JSON.parse(JSON.stringify(cfg.services)),
    tokens: {},
    counters: JSON.parse(JSON.stringify(cfg.counters)),
    meta: {
      date: getTodayKey(),
      lastSeq: 0,
      lastCallEvent: null,
    },
  };
}

export function buildEmptyRootState() {
  return {
    hospital: buildEmptyDivisionState('hospital'),
    bank: buildEmptyDivisionState('bank'),
  };
}

/**
 * Presentation demo data generator — cleanly fills both Hospital & Bank queues
 * when the presenter clicks "Load Demo Data" in the Admin Dashboard.
 */
export function buildDemoDivisionState(divisionId) {
  const cfg = DIVISIONS[divisionId];
  const state = buildEmptyDivisionState(divisionId);
  const now = Date.now();

  if (divisionId === 'hospital') {
    const samples = [
      { num: 'H001', svc: 'general_consultation', status: 'completed', counter: '1', ago: 48, wait: 6 },
      { num: 'H002', svc: 'dental_department', status: 'completed', counter: '2', ago: 42, wait: 10 },
      { num: 'H003', svc: 'pharmacy', status: 'completed', counter: '3', ago: 35, wait: 5 },
      { num: 'H004', svc: 'eye_department', status: 'serving', counter: '1', ago: 22, wait: 8 },
      { num: 'H005', svc: 'general_consultation', status: 'serving', counter: '2', ago: 18, wait: 6 },
      { num: 'H006', svc: 'billing_payment', status: 'waiting', counter: null, ago: 12, wait: null },
      { num: 'H007', svc: 'general_consultation', status: 'waiting', counter: null, ago: 8, wait: null },
      { num: 'H008', svc: 'pharmacy', status: 'waiting', counter: null, ago: 4, wait: null },
      { num: 'H009', svc: 'dental_department', status: 'waiting', counter: null, ago: 2, wait: null },
    ];

    samples.forEach((s, i) => {
      const svc = cfg.services[s.svc];
      const createdAt = now - s.ago * 60000 - i * 1000;
      const calledAt = s.status !== 'waiting' ? createdAt + (s.wait || 5) * 60000 : null;
      const completedAt = s.status === 'completed' ? calledAt + 6 * 60000 : null;
      const id = s.num; // Simple readable token ID (matches H001, H002...)
      state.tokens[id] = {
        id,
        number: s.num,
        division: 'hospital',
        serviceId: s.svc,
        service: svc.name,
        source: i % 2 === 0 ? 'online' : 'reception',
        status: s.status,
        createdAt,
        calledAt,
        completedAt,
        counter: s.counter,
        counterName: s.counter ? `Hospital Counter 0${s.counter}` : null,
        waitMinutes: s.wait,
        recallCount: 0,
      };
      if (s.status === 'serving' && s.counter) {
        state.counters[s.counter].currentTokenId = id;
        state.counters[s.counter].currentTokenNumber = s.num;
      }
      if (s.status === 'completed' && s.counter) {
        state.counters[s.counter].servedToday += 1;
      }
    });

    state.meta.lastSeq = samples.length;
    state.meta.lastCallEvent = {
      tokenId: 'H005',
      tokenNumber: 'H005',
      counterId: '2',
      counterName: 'Hospital Counter 02',
      serviceName: 'General Consultation',
      timestamp: now - 15000,
      type: 'call',
    };
  } else {
    const samples = [
      { num: 'B001', svc: 'cash_deposit', status: 'completed', counter: '1', ago: 50, wait: 4 },
      { num: 'B002', svc: 'passbook_update', status: 'completed', counter: '2', ago: 44, wait: 3 },
      { num: 'B003', svc: 'cash_withdrawal', status: 'completed', counter: '3', ago: 34, wait: 5 },
      { num: 'B004', svc: 'account_enquiry', status: 'serving', counter: '1', ago: 20, wait: 5 },
      { num: 'B005', svc: 'loan_enquiry', status: 'serving', counter: '2', ago: 16, wait: 10 },
      { num: 'B006', svc: 'cash_deposit', status: 'waiting', counter: null, ago: 11, wait: null },
      { num: 'B007', svc: 'new_account_opening', status: 'waiting', counter: null, ago: 7, wait: null },
      { num: 'B008', svc: 'passbook_update', status: 'waiting', counter: null, ago: 3, wait: null },
      { num: 'B009', svc: 'cash_withdrawal', status: 'waiting', counter: null, ago: 1, wait: null },
    ];

    samples.forEach((s, i) => {
      const svc = cfg.services[s.svc];
      const createdAt = now - s.ago * 60000 - i * 1000;
      const calledAt = s.status !== 'waiting' ? createdAt + (s.wait || 4) * 60000 : null;
      const completedAt = s.status === 'completed' ? calledAt + 5 * 60000 : null;
      const id = s.num;
      state.tokens[id] = {
        id,
        number: s.num,
        division: 'bank',
        serviceId: s.svc,
        service: svc.name,
        source: i % 2 === 0 ? 'reception' : 'online',
        status: s.status,
        createdAt,
        calledAt,
        completedAt,
        counter: s.counter,
        counterName: s.counter ? `Bank Counter 0${s.counter}` : null,
        waitMinutes: s.wait,
        recallCount: 0,
      };
      if (s.status === 'serving' && s.counter) {
        state.counters[s.counter].currentTokenId = id;
        state.counters[s.counter].currentTokenNumber = s.num;
      }
      if (s.status === 'completed' && s.counter) {
        state.counters[s.counter].servedToday += 1;
      }
    });

    state.meta.lastSeq = samples.length;
    state.meta.lastCallEvent = {
      tokenId: 'B005',
      tokenNumber: 'B005',
      counterId: '2',
      counterName: 'Bank Counter 02',
      serviceName: 'Loan Enquiry',
      timestamp: now - 15000,
      type: 'call',
    };
  }

  return state;
}

export function buildDemoRootState() {
  return {
    hospital: buildDemoDivisionState('hospital'),
    bank: buildDemoDivisionState('bank'),
  };
}
