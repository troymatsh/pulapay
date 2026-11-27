(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const DATA_KEY = 'pulaplan.encrypted.v1';
  const DAY = 86400000;
  const CATEGORIES = [
    { id: 'food', label: 'Food', icon: 'food', tone: 'food', essential: true, color: '#d99a5f' },
    { id: 'transport', label: 'Transport', icon: 'bus', tone: 'transport', essential: true, color: '#6f98ad' },
    { id: 'airtime', label: 'Airtime & data', icon: 'phone', tone: 'airtime', essential: true, color: '#9a83b1' },
    { id: 'home', label: 'Home & bills', icon: 'home-cost', tone: 'home', essential: true, color: '#4f8269' },
    { id: 'health', label: 'Health', icon: 'heart', tone: 'health', essential: true, color: '#c47e82' },
    { id: 'education', label: 'Education', icon: 'book', tone: 'education', essential: true, color: '#c0a452' },
    { id: 'debt', label: 'Debt', icon: 'receipt', tone: 'debt', essential: false, color: '#c47c59' },
    { id: 'other', label: 'Other', icon: 'more', tone: 'other', essential: false, color: '#8d978d' }
  ];
  const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(category => [category.id, category]));
  const TOOL_TABS = [
    { id: 'leaks', label: 'Leak finder', icon: 'receipt' },
    { id: 'loan', label: 'Loan cost', icon: 'wallet' },
    { id: 'raise', label: 'Raise splitter', icon: 'spark' },
    { id: 'fees', label: 'Fee checker', icon: 'coins' },
    { id: 'funding', label: 'Funding', icon: 'briefcase' },
    { id: 'converter', label: 'Converter', icon: 'exchange' }
  ];
  const VIEW_TITLES = {
    home: ['YOUR MONEY, AT A GLANCE', 'Today'],
    activity: ['EVERY PULA, ACCOUNTED FOR', 'Activity'],
    buffer: ['A LITTLE CUSHION, STEP BY STEP', 'My buffer'],
    tools: ['PRACTICAL TOOLS, PLAIN LANGUAGE', 'Money tools'],
    learn: ['SHORT LESSONS. USEFUL ACTIONS.', 'Learn']
  };
  const LESSONS = [
    {
      id: 'payday', pillar: 'Start here', title: 'Your six-step payday checklist', summary: 'Give every pula a job before the month gets busy.', time: 3, icon: 'calendar', tone: 'home',
      paragraphs: ['Payday feels like plenty until rent, food, transport and small purchases arrive together. A short checklist helps you decide what happens next instead of wondering where the money went.', 'Start with essentials, then debt payments, then move a small amount to your buffer. What remains is your flexible spending money.'],
      actions: ['Pay rent, food, transport, school fees and other essentials first.', 'Pay your debt instalments.', 'Move your saving amount straight away, even P20.', 'Divide what is left by the days until your next payday.', 'Log your spending and review one leak at month-end.'],
      tool: 'leaks'
    },
    {
      id: 'buffer', pillar: 'Start here', title: 'Start with a P100 buffer', summary: 'A small cash cushion can stop one surprise becoming a loan.', time: 2, icon: 'buffer', tone: 'home',
      paragraphs: ['A buffer is money kept safe and easy to reach for emergencies. It is not an investment. Its job is to stop a broken phone, an unexpected fare or a late payday from pushing you into expensive debt.', 'P100 is a real first target. After that, work towards one week of essentials, then one month. If you use the buffer, refill it before investing.'],
      actions: ['Choose P100 or one week of essentials as your first target.', 'Save P20 to P25 at a time if that is what fits.', 'Keep the money somewhere safe and accessible.', 'Refill the buffer after an emergency.'],
      tool: 'buffer'
    },
    {
      id: 'daily-limit', pillar: 'Keep more', title: 'The daily-limit trick', summary: 'Turn the money you have left into a number you can use today.', time: 2, icon: 'target', tone: 'transport',
      paragraphs: ['A monthly balance can look comfortable even when payday is far away. Dividing what is left by the days until your next payday gives you a simpler daily guide.', 'It is a guide, not a punishment. Some days cost more and some cost less. If you go over today, the limit adjusts tomorrow so you can recover without giving up.'],
      actions: ['Check your daily limit before an unplanned purchase.', 'Log the purchase so tomorrow’s number stays honest.', 'Look for one small change if the limit feels too tight.'],
      tool: 'leaks'
    },
    {
      id: 'airtime', pillar: 'Keep more', title: 'Find your airtime and data leak', summary: 'Track one week of small purchases before changing your plan.', time: 2, icon: 'phone', tone: 'airtime',
      paragraphs: ['Airtime and data are easy to forget because each purchase feels small. A week of tracking shows the real total and helps you compare options without guessing.', 'Check bundle sizes, expiry dates and any automatic renewals with your provider. Keep enough data for important messages, maps and money tasks.'],
      actions: ['Log every airtime or data purchase for seven days.', 'Add up the total in the leak finder.', 'Compare one suitable bundle or lower-data habit with your provider.'],
      tool: 'leaks'
    },
    {
      id: 'loans', pillar: 'Keep more', title: 'Ask for the total cost in Pula', summary: 'A small monthly instalment can still be an expensive loan.', time: 3, icon: 'wallet', tone: 'debt',
      paragraphs: ['The monthly payment is only part of a loan’s cost. Fees, interest and the length of the agreement all change how much you repay in total.', 'Before signing, ask for the total repayment in Pula, every fee, the annual interest rate and what happens if you miss a payment. If you have several debts, understanding the most expensive one first can help you choose where to focus.'],
      actions: ['Enter the lender’s figures in the loan calculator.', 'Compare the total cost with the amount you receive.', 'Ask about early repayment and missed-payment fees.', 'Take the agreement away and read it before signing.'],
      tool: 'loan'
    },
    {
      id: 'motshelo', pillar: 'Keep more', title: 'Questions before joining a motshelo', summary: 'Clear rules protect both the money and the relationships.', time: 2, icon: 'heart', tone: 'food',
      paragraphs: ['Group savings can help people save consistently, but the rules matter as much as the contribution. Everyone should understand how money is held and what happens when life changes.', 'Write the rules down. Decide how records will be kept, who can see them and how disagreements will be handled.'],
      actions: ['Ask who holds the money and where it is kept.', 'Confirm contribution dates, amounts and withdrawal rules.', 'Agree what happens if someone misses a payment or leaves.', 'Keep a simple shared record of every contribution.'],
      tool: null
    },
    {
      id: 'skills', pillar: 'Make more', title: 'Build a skill people pay for', summary: 'Income growth can do more than squeezing every budget.', time: 3, icon: 'briefcase', tone: 'education',
      paragraphs: ['Cutting a leak helps, but increasing income can change your situation more. A useful skill might be tailoring, repairs, hairdressing, phone support or another service people already need.', 'Choose something that fits your interests, startup costs and local demand. Talk to people who do the work and find out what they earn and what mistakes beginners make.'],
      actions: ['List three skills you already have or could learn.', 'Ask five potential customers what problem they would pay to solve.', 'Estimate the training cost and time before committing.'],
      tool: 'raise'
    },
    {
      id: 'side-income', pillar: 'Make more', title: 'Test a side idea with small money', summary: 'Let real customers tell you whether the idea works.', time: 3, icon: 'spark', tone: 'food',
      paragraphs: ['A side income does not need a big loan or lots of stock. Start with a service, a skill or a small batch of something you can make with what you already have.', 'Test demand before spending heavily. Keep basic records of sales and costs so you know whether the idea actually makes money.'],
      actions: ['Choose one small offer with a clear price.', 'Try it with a few real customers.', 'Record every sale, cost and hour of work.', 'Improve the offer before borrowing or expanding.'],
      tool: 'raise'
    },
    {
      id: 'raise', pillar: 'Make more', title: 'Save half of your next raise', summary: 'Use extra income to build a cushion, not just expand spending.', time: 2, icon: 'spark', tone: 'home',
      paragraphs: ['When income rises, everyday spending often rises with it. Deciding the split before the money arrives helps some of the extra money improve your future.', 'Saving half is a useful starting idea, not a rule. If half is not realistic, choose an amount you can keep doing.'],
      actions: ['Enter a raise or extra payment in the splitter.', 'Choose a saving percentage that fits your situation.', 'Move the saving amount as soon as the extra money arrives.'],
      tool: 'raise'
    },
    {
      id: 'funding', pillar: 'Make more', title: 'Check funding before you borrow', summary: 'Verify current rules, dates and repayment terms.', time: 3, icon: 'briefcase', tone: 'education',
      paragraphs: ['Business support can include training, mentoring, grants or loans. The name of a programme does not tell you its current rules, and old application dates may no longer apply.', 'Use official pages and government announcements. Ask whether the support is a grant or a loan, what you must contribute, and what happens if the business does not earn enough.'],
      actions: ['Check the funding finder for current official links.', 'Confirm that applications are open before preparing documents.', 'Understand every repayment condition before accepting.', 'Test your idea with your own small money first where possible.'],
      tool: 'funding'
    },
    {
      id: 'scams', pillar: 'Protect it', title: 'Five warning signs of a money scam', summary: 'Slow down when someone promises fast or guaranteed returns.', time: 3, icon: 'shield', tone: 'debt',
      paragraphs: ['A convincing message, a polished page or a personal recommendation is not proof that an investment is real. Scams often use urgency and trust to stop you checking.', 'You do not need to investigate alone. Pause, verify the provider’s registration and speak to someone you trust before sending money.'],
      actions: ['Be wary of fast or guaranteed returns.', 'Question schemes that require paying to join or recruiting others.', 'Do not let anyone pressure you to decide today.', 'Check that the provider is licensed.', 'Never share your bank PIN or one-time password.'],
      tool: null
    },
    {
      id: 'mobile-safety', pillar: 'Protect it', title: 'Protect your phone and mobile money', summary: 'Your PIN and one-time password are not support information.', time: 2, icon: 'phone', tone: 'airtime',
      paragraphs: ['A real bank, mobile-money provider or support agent should not need your PIN or one-time password to help you. Messages that create fear or urgency are designed to make you act before thinking.', 'If a message asks you to move money, reverse a payment or confirm a code, stop and contact the provider through a number or channel you already trust.'],
      actions: ['Never share a PIN or one-time password.', 'Do not open unexpected links in money messages.', 'Verify unusual requests through the official provider channel.', 'Lock your phone and update its software.'],
      tool: null
    },
    {
      id: 'investing', pillar: 'Grow it', title: 'Investing comes after the basics', summary: 'Understand the trade-off between risk, time and access.', time: 3, icon: 'coins', tone: 'home',
      paragraphs: ['Investing means putting money into something with the hope it grows over time, but its value can fall and access may be limited. That is different from an emergency buffer kept in cash.', 'Build your buffer and understand expensive debt first. Then learn about diversified options, fees and the time you can leave the money invested. No return is guaranteed.'],
      actions: ['Keep emergency money separate from long-term money.', 'Learn how an investment makes or loses value.', 'Check the provider, fees and rules before acting.', 'Avoid money you cannot afford to lose.'],
      tool: 'fees'
    },
    {
      id: 'fees', pillar: 'Grow it', title: 'See what a 5% upfront fee changes', summary: 'Small percentages matter when contributions are small too.', time: 3, icon: 'coins', tone: 'food',
      paragraphs: ['An upfront fee reduces the amount that actually gets invested. An annual fee reduces returns over time. On small monthly contributions, both can make a noticeable difference.', 'The fee checker uses an assumed growth rate to compare two simple scenarios. It is an illustration, not a forecast. Ask providers for their current fee schedule in writing.'],
      actions: ['Enter the monthly amount and years you plan to save.', 'Check the upfront and annual fees.', 'Compare total fees, not just the first-year charge.', 'Verify the assumptions with the provider.'],
      tool: 'fees'
    },
    {
      id: 'inflation', pillar: 'Grow it', title: 'Why cash can lose buying power', summary: 'Money kept for years may need a different job from emergency cash.', time: 2, icon: 'exchange', tone: 'transport',
      paragraphs: ['Inflation means prices generally rise over time. If money sits in an account paying less than inflation, it may buy less in the future even though the number on the statement is unchanged.', 'That does not mean your emergency buffer should be invested. Cash is useful for short-term safety. Money you will not need for years can be considered separately, after you understand the risks.'],
      actions: ['Keep your buffer accessible and safe.', 'Compare account interest with current inflation.', 'Separate short-term needs from long-term goals.', 'Check official figures before making a decision.'],
      tool: null
    },
    {
      id: 'crypto', pillar: 'Grow it', title: 'Crypto: check the licence and the risk', summary: 'High risk is not a reason to skip verification.', time: 3, icon: 'warning', tone: 'debt',
      paragraphs: ['Crypto prices can move sharply and you can lose money. In Botswana, virtual asset service providers are regulated by NBFIRA. Check the current register rather than trusting a social-media recommendation.', 'Only consider money you can afford to lose, and never treat a past gain as proof of future returns.'],
      actions: ['Check the provider on NBFIRA’s official register.', 'Understand all fees before sending money.', 'Keep your passwords and recovery phrase private.', 'Keep crypto to a small, affordable amount.'],
      tool: 'converter'
    }
  ];
  const FUNDING = [
    { name: 'Youth Development Fund', badge: 'Check current status', check: true, text: 'Official guidelines are older, and government reported the fund was being remodelled in October 2026. Check the latest notice before applying.', url: 'https://dailynews.gov.bw/news-detail/93875', link: 'Read the October 2026 update' },
    { name: 'Chema Chema', badge: 'Rules have changed', check: true, text: 'A 2025 government update described loans becoming grants for cooperative businesses. Confirm current CEDA guidelines and eligibility.', url: 'https://dailynews.gov.bw/news-detail/84914', link: 'Read the 2025 update' },
    { name: 'Local Enterprise Authority', badge: 'Training & support', check: false, text: 'LEA supports enterprise development, training and idea shaping. Visit its official website for current programmes and contacts.', url: 'https://www.lea.co.bw/', link: 'Visit LEA' },
    { name: 'CEDA', badge: 'Mentoring & funding', check: false, text: 'CEDA supports citizen-owned businesses. Check its official site for current funding windows, requirements and application guidance.', url: 'https://www.ceda.co.bw/', link: 'Visit CEDA' }
  ];

  let state;
  let writeChain = Promise.resolve();
  let saveTimer;
  let confirmAction = null;
  let installPrompt = null;
  const ui = {
    view: 'home',
    expenseCategory: 'food',
    bufferType: 'save',
    onboardingMode: 'new',
    onboardingStep: 0,
    onboardingDraft: null,
    lessonFilter: 'all',
    profileDraft: null
  };

  function freshState() {
    return {
      version: 1,
      setupComplete: false,
      startedAt: null,
      profile: { income: 0, paydayDay: 25, fixedCosts: [] },
      expenses: [],
      savings: [],
      preferences: {
        bufferLevel: 1,
        reminders: false,
        reminderTime: '09:00',
        lastReminder: null,
        tool: 'leaks',
        activityFilter: 'all'
      }
    };
  }

  function normalizeState(input) {
    const base = freshState();
    if (!input || typeof input !== 'object') return base;
    const profile = input.profile && typeof input.profile === 'object' ? input.profile : {};
    const preferences = input.preferences && typeof input.preferences === 'object' ? input.preferences : {};
    const safeId = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value) ? value : uid();
    const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseDate(value).getTime()) ? value : dateKey();
    const number = (value, fallback = 0) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
    return {
      version: 1,
      setupComplete: Boolean(input.setupComplete),
      startedAt: input.startedAt ? validDate(input.startedAt) : null,
      profile: {
        income: Math.min(number(profile.income), 1000000000),
        paydayDay: Math.min(31, Math.max(1, Math.round(number(profile.paydayDay, 25) || 25))),
        fixedCosts: Array.isArray(profile.fixedCosts) ? profile.fixedCosts.slice(0, 50).map(cost => ({
          id: safeId(cost && cost.id),
          name: String((cost && cost.name) || 'Other').slice(0, 60),
          amount: Math.min(number(cost && cost.amount), 1000000000),
          essential: Boolean(cost && cost.essential),
          category: CATEGORY_MAP[cost && cost.category] ? cost.category : 'home'
        })).filter(cost => cost.amount > 0) : []
      },
      expenses: Array.isArray(input.expenses) ? input.expenses.slice(0, 10000).map(item => ({
        id: safeId(item && item.id),
        amount: Math.min(number(item && item.amount), 1000000000),
        category: CATEGORY_MAP[item && item.category] ? item.category : 'other',
        note: String((item && item.note) || '').slice(0, 80),
        date: validDate(item && item.date),
        createdAt: String((item && item.createdAt) || new Date().toISOString())
      })).filter(item => item.amount > 0) : [],
      savings: Array.isArray(input.savings) ? input.savings.slice(0, 10000).map(item => ({
        id: safeId(item && item.id),
        amount: Math.min(number(item && item.amount), 1000000000),
        type: item && item.type === 'use' ? 'use' : 'save',
        note: String((item && item.note) || '').slice(0, 80),
        date: validDate(item && item.date),
        createdAt: String((item && item.createdAt) || new Date().toISOString())
      })).filter(item => item.amount > 0) : [],
      preferences: {
        bufferLevel: Math.min(5, Math.max(1, Math.round(number(preferences.bufferLevel, 1) || 1))),
        reminders: Boolean(preferences.reminders),
        reminderTime: /^\d{2}:\d{2}$/.test(preferences.reminderTime) ? preferences.reminderTime : '09:00',
        lastReminder: preferences.lastReminder ? validDate(preferences.lastReminder) : null,
        tool: TOOL_TABS.some(tab => tab.id === preferences.tool) ? preferences.tool : 'leaks',
        activityFilter: ['all', 'expense', 'saving'].includes(preferences.activityFilter) ? preferences.activityFilter : 'all'
      }
    };
  }

  const Store = (() => {
    let database;
    let databasePromise;
    function openDatabase() {
      if (!databasePromise) {
        databasePromise = new Promise((resolve, reject) => {
          if (!('indexedDB' in window)) return reject(new Error('Secure storage is unavailable.'));
          const request = indexedDB.open('pulaplan-secure-store', 1);
          request.onupgradeneeded = () => request.result.createObjectStore('keys');
          request.onsuccess = () => {
            database = request.result;
            database.onversionchange = () => {
              database.close();
              database = null;
              databasePromise = null;
            };
            resolve(database);
          };
          request.onerror = () => reject(request.error || new Error('Could not open secure storage.'));
          request.onblocked = () => reject(new Error('Secure storage is blocked by another tab.'));
        });
      }
      return databasePromise;
    }
    async function deviceKey() {
      if (!window.crypto || !window.crypto.subtle) throw new Error('Encryption is unavailable. Open PulaPlan on HTTPS or localhost.');
      const database = await openDatabase();
      return new Promise((resolve, reject) => {
        const transaction = database.transaction('keys', 'readwrite');
        const store = transaction.objectStore('keys');
        const request = store.get('device-key');
        request.onsuccess = () => {
          if (request.result) return resolve(request.result);
          const key = crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
          key.then(generated => {
            store.put(generated, 'device-key');
            resolve(generated);
          }).catch(reject);
        };
        request.onerror = () => reject(request.error);
      });
    }
    function toBase64(buffer) {
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
      return btoa(binary);
    }
    function fromBase64(value) {
      const binary = atob(value);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return bytes;
    }
    return {
      async load() {
        const raw = localStorage.getItem(DATA_KEY);
        if (!raw) return null;
        const payload = JSON.parse(raw);
        const key = await deviceKey();
        const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(payload.iv) }, key, fromBase64(payload.data));
        return JSON.parse(new TextDecoder().decode(decrypted));
      },
      async save(snapshot) {
        const key = await deviceKey();
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(snapshot));
        localStorage.setItem(DATA_KEY, JSON.stringify({ iv: toBase64(iv), data: toBase64(encrypted) }));
      },
      async clear() {
        if (database) {
          database.close();
          database = null;
        }
        databasePromise = null;
        await new Promise((resolve, reject) => {
          const request = indexedDB.deleteDatabase('pulaplan-secure-store');
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error || new Error('Could not remove the encryption key.'));
          request.onblocked = () => reject(new Error('Close other PulaPlan tabs, then try deleting again.'));
        });
        localStorage.removeItem(DATA_KEY);
      }
    };
  })();

  function uid() {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
  function icon(name, className = '') {
    return `<svg${className ? ` class="${className}"` : ''} aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
  }
  function number(value) {
    const result = Number(value);
    return Number.isFinite(result) ? result : 0;
  }
  function money(value, exact = false) {
    const amount = number(value);
    const hasFraction = Math.abs(amount - Math.trunc(amount)) > 0.000001;
    const digits = exact || hasFraction ? 2 : 0;
    return `P ${amount.toLocaleString('en-BW', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  }
  function moneyParts(value) {
    const rounded = Math.round(number(value) * 100) / 100;
    const whole = Math.floor(Math.abs(rounded));
    const fraction = Math.round((Math.abs(rounded) - whole) * 100);
    return { whole: whole.toLocaleString('en-BW'), fraction: String(fraction).padStart(2, '0') };
  }
  function percent(value) {
    return `${Math.round(number(value))}%`;
  }
  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function parseDate(value) {
    const [year, month, day] = String(value).split('-').map(Number);
    return new Date(year, month - 1, day, 12);
  }
  function daysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }
  function paydayFor(year, month, day) {
    return new Date(year, month, Math.min(day, daysInMonth(year, month)), 12);
  }
  function cycleFor(date = new Date(), paydayDay = state?.profile.paydayDay || 25) {
    const start = paydayFor(date.getFullYear(), date.getMonth(), paydayDay);
    if (start > date) {
      start.setMonth(start.getMonth() - 1);
      start.setDate(Math.min(paydayDay, daysInMonth(start.getFullYear(), start.getMonth())));
    }
    const end = paydayFor(start.getFullYear(), start.getMonth() + 1, paydayDay);
    return { start, end, daysLeft: Math.max(1, Math.round((end - date) / DAY)) };
  }
  function cycleKey(date) {
    return dateKey(date);
  }
  function sameDay(first, second) {
    return dateKey(first) === dateKey(second);
  }
  function formatDate(value, options = {}) {
    return parseDate(value).toLocaleDateString('en-BW', options);
  }
  function monthLabel(date) {
    return date.toLocaleDateString('en-BW', { month: 'long', year: 'numeric' });
  }
  function relativeDate(value) {
    const date = parseDate(value);
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const difference = Math.round((date - today) / DAY);
    if (difference === 0) return 'Today';
    if (difference === -1) return 'Yesterday';
    if (difference === 1) return 'Tomorrow';
    return formatDate(value, { day: 'numeric', month: 'short' });
  }
  function cycleExpenses() {
    const cycle = cycleFor();
    return state.expenses.filter(item => {
      const date = parseDate(item.date);
      return date >= cycle.start && date < cycle.end;
    });
  }
  function fixedTotal() {
    return state.profile.fixedCosts.reduce((total, cost) => total + cost.amount, 0);
  }
  function essentialsTotal() {
    return state.profile.fixedCosts.filter(cost => cost.essential).reduce((total, cost) => total + cost.amount, 0);
  }
  function cycleSavings() {
    const cycle = cycleFor();
    return state.savings.filter(item => {
      const date = parseDate(item.date);
      return date >= cycle.start && date < cycle.end;
    });
  }
  function bufferSaved() {
    return Math.max(0, state.savings.reduce((total, item) => total + (item.type === 'use' ? -item.amount : item.amount), 0));
  }
  function bufferLadder() {
    const essentials = essentialsTotal();
    return [
      { level: 1, name: 'First cushion', amount: 100, description: 'A small shock' },
      { level: 2, name: 'One week', amount: Math.max(100, Math.round(essentials / 4)), description: 'Food, fares and airtime' },
      { level: 3, name: 'Two weeks', amount: Math.max(200, Math.round(essentials / 2)), description: 'A short income gap' },
      { level: 4, name: 'One month', amount: Math.max(300, essentials), description: 'One month of essentials' },
      { level: 5, name: 'Three months', amount: Math.max(900, essentials * 3), description: 'A stronger cushion' }
    ];
  }
  function bufferInfo() {
    const ladder = bufferLadder();
    const saved = bufferSaved();
    const level = Math.min(5, Math.max(1, state.preferences.bufferLevel));
    const target = ladder[level - 1];
    return { ladder, saved, level, target, progress: Math.min(100, target.amount ? saved / target.amount * 100 : 0) };
  }
  function savingStreak() {
    const savedPaydays = new Set(state.savings.filter(item => item.type === 'save').map(item => cycleKey(cycleFor(parseDate(item.date)).start)));
    let cursor = cycleFor().start;
    if (!savedPaydays.has(dateKey(cursor))) {
      cursor = paydayFor(cursor.getFullYear(), cursor.getMonth() - 1, state.profile.paydayDay);
    }
    let streak = 0;
    while (savedPaydays.has(dateKey(cursor)) && streak < 1200) {
      streak += 1;
      cursor = paydayFor(cursor.getFullYear(), cursor.getMonth() - 1, state.profile.paydayDay);
    }
    return streak;
  }
  function transactionsForMonth(offset = 0) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + offset;
    const match = value => {
      const date = parseDate(value);
      return date.getFullYear() === year && date.getMonth() === month;
    };
    return [
      ...state.expenses.filter(item => match(item.date)).map(item => ({ ...item, kind: 'expense' })),
      ...state.savings.filter(item => match(item.date)).map(item => ({ ...item, kind: 'saving' }))
    ].sort((first, second) => second.date.localeCompare(first.date) || second.createdAt.localeCompare(first.createdAt));
  }
  function categoryTotals(offset = 0) {
    const totals = Object.fromEntries(CATEGORIES.map(category => [category.id, 0]));
    transactionsForMonth(offset).filter(item => item.kind === 'expense').forEach(item => { totals[item.category] += item.amount; });
    return totals;
  }
  function monthlyPlan() {
    const income = state.profile.income;
    const fixed = fixedTotal();
    const expenses = cycleExpenses().reduce((total, item) => total + item.amount, 0);
    const saved = cycleSavings().filter(item => item.type === 'save').reduce((total, item) => total + item.amount, 0);
    const used = cycleSavings().filter(item => item.type === 'use').reduce((total, item) => total + item.amount, 0);
    const remaining = income - fixed - expenses - saved + used;
    const cycle = cycleFor();
    return { income, fixed, expenses, saved, used, remaining, daysLeft: cycle.daysLeft, dailyLimit: Math.max(0, remaining) / cycle.daysLeft, cycle };
  }

  function persistNow() {
    const snapshot = JSON.stringify(state);
    writeChain = writeChain.catch(() => undefined).then(() => Store.save(snapshot));
    return writeChain;
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistNow().then(updateSyncStatus).catch(showStorageError);
    }, 120);
  }
  function updateSyncStatus() {
    const status = $('#syncStatus');
    if (!status) return;
    status.innerHTML = '<span></span>Saved on device';
  }
  function showStorageError(error) {
    console.error(error);
    showToast('Could not save securely. Keep this tab open and export a backup.', true);
    const status = $('#syncStatus');
    if (status) status.textContent = 'Not saved';
  }

  function render() {
    if (!state) return;
    $$('.view').forEach(view => { view.hidden = view.dataset.view !== ui.view; });
    $$('.nav-item[data-nav]').forEach(item => item.classList.toggle('active', item.dataset.nav === ui.view));
    const [eyebrow, title] = VIEW_TITLES[ui.view];
    $('#pageEyebrow').textContent = eyebrow;
    $('#pageTitle').textContent = title;
    document.title = `${title} · PulaPlan`;
    $('#notificationDot').hidden = !state.preferences.reminders || state.preferences.lastReminder === dateKey();
    if (ui.view === 'home') renderHome();
    if (ui.view === 'activity') renderActivity();
    if (ui.view === 'buffer') renderBuffer();
    if (ui.view === 'tools') renderTools();
    if (ui.view === 'learn') renderLearn();
  }

  function navigate(view) {
    if (!state || !state.setupComplete || !VIEW_TITLES[view]) return;
    ui.view = view;
    history.replaceState(null, '', `#${view}`);
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderHome() {
    const plan = monthlyPlan();
    plan.dailyParts = moneyParts(plan.dailyLimit);
    const buffer = bufferInfo();
    buffer.savedParts = moneyParts(buffer.saved);
    const streak = savingStreak();
    const today = new Date();
    const totals = categoryTotals(0);
    const topCategories = CATEGORIES.map(category => ({ ...category, amount: totals[category.id] })).filter(category => category.amount > 0).sort((a, b) => b.amount - a.amount).slice(0, 3);
    const largest = topCategories[0];
    const expenseCount = plan.expenses > 0 ? cycleExpenses().length : 0;
    const checklist = [
      { done: state.profile.fixedCosts.length > 0, title: 'Know your essentials', text: 'Your fixed costs are in your plan.' },
      { done: expenseCount > 0, title: 'Log what you spend', text: expenseCount ? `${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'} logged this payday.` : 'Add your first expense this payday.' },
      { done: plan.saved > 0, title: 'Move a little to your buffer', text: plan.saved ? `${money(plan.saved)} saved this payday.` : 'Even P20 is a useful start.' },
      { done: plan.remaining >= 0 && expenseCount > 0, title: 'Keep the daily limit in view', text: plan.remaining >= 0 ? 'You are still within your monthly plan.' : 'Review spending to get back on track.' }
    ];
    const over = plan.remaining < 0;
    const quick = ['food', 'transport', 'airtime', 'home'];
    $('#view-home').innerHTML = `
      <div class="welcome-row">
        <div><h2>Make today count.</h2><p>No judgement. Just your next small step.</p></div>
        <span class="date-pill">${icon('calendar')}${today.toLocaleDateString('en-BW', { weekday: 'short', day: 'numeric', month: 'long' })}</span>
      </div>
      <div class="dashboard-grid">
        <article class="card daily-card${over ? ' is-over' : ''}">
          <div class="card-header"><div><h2>Your daily limit</h2><p>A simple guide from today until payday.</p></div><span class="live-pill"><span></span>${over ? 'REVIEW PLAN' : plan.remaining === plan.income - plan.fixed ? 'READY' : 'ON TRACK'}</span></div>
          <div class="daily-amount"><small>P</small>${plan.dailyParts.whole}<span style="font-size:.35em;letter-spacing:0;opacity:.65">.${plan.dailyParts.fraction}</span></div>
          <p class="daily-caption">${over ? `You are <strong>${money(Math.abs(plan.remaining))} over</strong> your plan.` : `<strong>${money(plan.remaining)}</strong> left across <strong>${plan.daysLeft} ${plan.daysLeft === 1 ? 'day' : 'days'}</strong>.`}</p>
          <div class="daily-bottom">
            <div class="daily-stat"><span>Next payday</span><strong>${formatDate(dateKey(plan.cycle.end), { day: 'numeric', month: 'short' })}</strong></div>
            <div class="daily-stat"><span>Flexible spending left</span><strong>${money(Math.max(0, plan.remaining))}</strong></div>
          </div>
        </article>
        <article class="card buffer-summary">
          <div class="card-header"><div><h3>Your buffer</h3><p>${buffer.target.name} target</p></div><button class="text-link" data-nav="buffer">View ladder ${icon('arrow')}</button></div>
          <div class="buffer-visual">
            <div class="progress-ring" style="--progress:${buffer.progress.toFixed(1)}"><div class="progress-ring-content">${icon('buffer')}<strong>${percent(buffer.progress)}</strong><small>of target</small></div></div>
            <div class="buffer-copy"><h3>${money(buffer.saved)}</h3><p>saved so far</p><span class="tiny-label">Next step</span><br><strong>${money(Math.max(0, buffer.target.amount - buffer.saved))}</strong></div>
          </div>
          <button class="button button-primary button-full" data-action="open-buffer" data-type="save">${icon('plus')} Add to my buffer</button>
          <div class="streak-strip" style="margin-top:14px"><span>${icon('flame')}</span><div><strong>${streak ? `${streak}-payday saving streak` : 'Your streak starts small'}</strong><p>${streak ? 'Small, steady steps add up.' : 'Save on your next payday to begin.'}</p></div></div>
        </article>
      </div>
      <div class="section-heading"><div><h2>Log a quick expense</h2><p>Two taps and it is off your mind.</p></div><button class="text-link" data-action="quick-add">All categories ${icon('arrow')}</button></div>
      <div class="quick-grid">
        ${quick.map(id => { const category = CATEGORY_MAP[id]; return `<button class="quick-category" data-action="quick-add" data-category="${id}"><span class="category-icon tone-${category.tone}">${icon(category.icon)}</span><strong>${category.label}</strong><small>Tap to log</small></button>`; }).join('')}
      </div>
      <div class="lower-grid">
        <article class="card">
          <div class="card-header"><div><h3>This payday’s plan</h3><p>Income ${money(plan.income)} · ${plan.daysLeft} days to go</p></div><button class="text-link" data-action="edit-profile">Edit ${icon('edit')}</button></div>
          ${[
            { label: 'Fixed costs', value: plan.fixed, total: plan.income, className: '' },
            { label: 'Logged spending', value: plan.expenses, total: plan.income, className: 'orange' },
            { label: 'Moved to buffer', value: plan.saved, total: plan.income, className: 'blue' }
          ].map(line => `<div class="budget-line"><div class="budget-line-head"><span>${line.label}</span><span>${money(line.value)}</span></div><div class="progress-track"><div class="progress-fill ${line.className}" style="width:${Math.min(100, line.total ? line.value / line.total * 100 : 0).toFixed(1)}%"></div></div></div>`).join('')}
        </article>
        <article class="card insight-card">
          <span class="insight-icon">${icon(largest ? 'search' : 'spark')}</span>
          <h3>${largest ? 'One leak to look at' : 'Let the numbers tell the story'}</h3>
          <p>${largest ? `${largest.label} is your biggest logged category at <strong>${money(largest.amount)}</strong>. ${largest.id === 'airtime' ? 'Track it for a week before changing your plan.' : 'Choose one small change you can keep.'}` : 'Log a few expenses and your biggest spending category will appear here. No perfect month required.'}</p>
          <button class="text-link" data-action="open-tool" data-tool="leaks">Open leak finder ${icon('arrow')}</button>
        </article>
      </div>
      <div class="section-heading"><div><h2>Your payday check-in</h2><p>Four small actions for a steadier month.</p></div></div>
      <article class="card"><div class="checklist">${checklist.map(item => `<div class="check-item${item.done ? ' done' : ''}"><span class="check-icon">${icon('check')}</span><div><strong>${item.title}</strong><p>${item.text}</p></div></div>`).join('')}</div></article>
    `;
  }

  function renderActivity() {
    const now = new Date();
    const offset = number(ui.activityOffset);
    const selectedMonth = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12);
    let transactions = transactionsForMonth(offset);
    const filter = state.preferences.activityFilter;
    if (filter === 'expense') transactions = transactions.filter(item => item.kind === 'expense');
    if (filter === 'saving') transactions = transactions.filter(item => item.kind === 'saving');
    const all = transactionsForMonth(offset);
    const spent = all.filter(item => item.kind === 'expense').reduce((total, item) => total + item.amount, 0);
    const saved = all.filter(item => item.kind === 'saving' && item.type === 'save').reduce((total, item) => total + item.amount, 0);
    const used = all.filter(item => item.kind === 'saving' && item.type === 'use').reduce((total, item) => total + item.amount, 0);
    const expenseCount = all.filter(item => item.kind === 'expense').length;
    const groups = transactions.reduce((result, item) => {
      (result[item.date] ||= []).push(item);
      return result;
    }, {});
    $('#view-activity').innerHTML = `
      <div class="page-intro"><div><span class="eyebrow">THE SMALL THINGS ADD UP</span><h2>Your money story</h2><p>Every expense and buffer move, in one place.</p></div><button class="button button-primary" data-action="quick-add">${icon('plus')} Log expense</button></div>
      <div class="summary-grid"><div class="summary-card"><span>Spent</span><strong>${money(spent)}</strong><small>${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'}</small></div><div class="summary-card"><span>Added to buffer</span><strong>${money(saved)}</strong><small>This month</small></div><div class="summary-card"><span>Buffer used</span><strong>${money(used)}</strong><small>Remember to refill</small></div></div>
      <div class="filter-tabs" aria-label="Filter activity">${[['all', 'All activity'], ['expense', 'Spending'], ['saving', 'Buffer']].map(([id, label]) => `<button class="filter-tab${filter === id ? ' active' : ''}" data-action="activity-filter" data-filter="${id}">${label}</button>`).join('')}</div>
      <div class="month-switcher" style="margin-bottom:14px"><button class="icon-button month-previous" data-action="month-shift" data-direction="-1" aria-label="Previous month">${icon('chevron')}</button><span>${monthLabel(selectedMonth)}</span><button class="icon-button month-next" data-action="month-shift" data-direction="1" aria-label="Next month"${offset >= 0 ? ' disabled' : ''}>${icon('chevron')}</button></div>
      ${transactions.length ? `<div class="transaction-list">${Object.entries(groups).map(([date, items]) => `<div class="transaction-date">${formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>${items.map(item => {
        const category = item.kind === 'expense' ? CATEGORY_MAP[item.category] : { label: item.type === 'use' ? 'Buffer used' : 'Buffer saving', icon: item.type === 'use' ? 'wallet' : 'buffer', tone: item.type === 'use' ? 'debt' : 'home' };
        return `<button class="transaction" data-action="edit-transaction" data-kind="${item.kind}" data-id="${item.id}"><span class="category-icon tone-${category.tone}">${icon(category.icon)}</span><span class="transaction-info"><strong>${escapeHtml(item.note || category.label)}</strong><small>${category.label} · ${relativeDate(item.date)}</small></span><span class="transaction-amount${item.kind === 'saving' && item.type === 'save' ? ' saving' : ''}">${item.kind === 'saving' && item.type === 'save' ? '+' : '−'}${money(item.amount)}</span>${icon('chevron')}</button>`;
      }).join('')}</div>`).join('')}` : `<div class="empty-state"><span class="empty-icon">${icon('receipt')}</span><h3>${all.length ? 'Nothing in this view' : 'A fresh page for this month'}</h3><p>${all.length ? 'Try another filter to see your activity.' : 'Log your first expense. A few honest numbers are more useful than a perfect budget.'}</p><button class="button button-primary" data-action="quick-add">${icon('plus')} Log an expense</button></div>`}
    `;
  }

  function renderBuffer() {
    const buffer = bufferInfo();
    buffer.savedParts = moneyParts(buffer.saved);
    const history = [...state.savings].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
    const essentials = essentialsTotal();
    $('#view-buffer').innerHTML = `
      <div class="page-intro"><div><span class="eyebrow">PROGRESS, NOT PERFECTION</span><h2>Your safety net</h2><p>A buffer is cash for surprises, not money to invest.</p></div><button class="button button-secondary" data-action="edit-profile">${icon('edit')} Edit essentials</button></div>
      <article class="buffer-hero">
        <div><span class="eyebrow">TOTAL BUFFER</span><div class="buffer-total"><small>P</small>${buffer.savedParts.whole}<span style="font-size:.35em;opacity:.65">.${buffer.savedParts.fraction}</span></div><p>${buffer.saved >= buffer.target.amount ? `You reached your ${buffer.target.name.toLowerCase()} target. Choose the next step when you are ready.` : `${money(Math.max(0, buffer.target.amount - buffer.saved))} to go for your ${buffer.target.name.toLowerCase()} target.`}</p><div class="buffer-actions"><button class="button button-light" data-action="open-buffer" data-type="save">${icon('plus')} I saved money</button><button class="button button-secondary" data-action="open-buffer" data-type="use">I used my buffer</button></div></div>
        <div class="buffer-hero-right"><div class="budget-line-head"><span>${buffer.target.name}</span><strong>${money(buffer.target.amount)}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${buffer.progress}%"></div></div><p>${percent(buffer.progress)} complete · based on ${money(essentials)} of monthly essentials you entered.</p></div>
      </article>
      <div class="section-heading"><div><h2>Your buffer ladder</h2><p>Choose the target that feels useful now.</p></div></div>
      <div class="ladder">${buffer.ladder.map(step => `<button class="ladder-step${buffer.level === step.level ? ' selected' : ''}${buffer.saved >= step.amount ? ' complete' : ''}" data-action="select-buffer-level" data-level="${step.level}"><span class="step-number">${buffer.saved >= step.amount ? icon('check') : step.level}</span>${buffer.saved >= step.amount ? icon('check', 'step-check') : ''}<strong>${step.name}</strong><small>${step.description}<br><b>${money(step.amount)}</b></small></button>`).join('')}</div>
      <div class="two-column">
        <article class="card"><div class="card-header"><div><h3>Recent buffer moves</h3><p>Tap an entry to edit it.</p></div></div>${history.length ? `<div class="saving-list">${history.map(item => `<button class="saving-row${item.type === 'use' ? ' use' : ''}" data-action="edit-transaction" data-kind="saving" data-id="${item.id}" style="border:0;background:transparent;text-align:left;width:100%;cursor:pointer"><span class="category-icon tone-${item.type === 'use' ? 'debt' : 'home'}">${icon(item.type === 'use' ? 'wallet' : 'buffer')}</span><div><strong>${escapeHtml(item.note || (item.type === 'use' ? 'Buffer used' : 'Buffer saving'))}</strong><small>${formatDate(item.date, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div><span>${item.type === 'use' ? '−' : '+'}${money(item.amount)}</span></button>`).join('')}</div>` : `<div class="empty-state" style="padding:25px 15px;border:0"><span class="empty-icon">${icon('buffer')}</span><h3>Start with any amount</h3><p>P20 counts. Add your first saving when you are ready.</p></div>`}</article>
        <article class="card insight-card"><span class="insight-icon">${icon('shield')}</span><h3>Why the ladder works</h3><p>Your targets grow with your essential costs instead of a fixed amount that may not fit. A P100 start is useful; one month of essentials is stronger.</p><p>If you use the buffer for an emergency, refill it before you begin investing again.</p></article>
      </div>
    `;
  }

  function renderTools() {
    const tool = TOOL_TABS.some(tab => tab.id === state.preferences.tool) ? state.preferences.tool : 'leaks';
    state.preferences.tool = tool;
    $('#view-tools').innerHTML = `
      <div class="page-intro"><div><span class="eyebrow">UNDERSTAND BEFORE YOU ACT</span><h2>Money tools</h2><p>Simple numbers, clear assumptions and no product recommendations.</p></div></div>
      <div class="tool-tabs" role="tablist" aria-label="Money tools">${TOOL_TABS.map(tab => `<button class="tool-tab${tool === tab.id ? ' active' : ''}" data-action="open-tool" data-tool="${tab.id}" role="tab" aria-selected="${tool === tab.id}">${icon(tab.icon)}${tab.label}</button>`).join('')}</div>
      <div id="toolPanel">${toolMarkup(tool)}</div>
    `;
    if (tool === 'loan') updateLoan();
    if (tool === 'raise') updateRaise();
    if (tool === 'fees') updateFees();
    if (tool === 'converter') updateConverter();
  }

  function toolMarkup(tool) {
    if (tool === 'loan') return `
      <div class="tool-layout"><article class="card calculator-card"><h2>What will this loan really cost?</h2><p>Use the lender’s figures. Ask for the total repayment in Pula before signing.</p><div class="form-grid">
        <label class="field"><span>Loan amount</span><input id="loanPrincipal" type="number" min="1" max="1000000000" step="1" value="1000" inputmode="decimal"></label>
        <label class="field"><span>Repayment period</span><select id="loanMonths"><option value="3">3 months</option><option value="6">6 months</option><option value="12" selected>12 months</option><option value="18">18 months</option><option value="24">24 months</option><option value="36">36 months</option><option value="48">48 months</option><option value="60">60 months</option></select></label>
        <label class="field"><span>Annual interest rate</span><input id="loanRate" type="number" min="0" max="200" step="0.1" value="20" inputmode="decimal"></label>
        <label class="field"><span>Upfront & other fees</span><input id="loanFees" type="number" min="0" max="1000000000" step="1" value="50" inputmode="decimal"></label>
      </div><p style="font-size:10px;margin:20px 0 0">${icon('info')} Assumes a fixed annual rate, equal monthly payments and fees paid upfront. Your lender’s schedule may differ.</p></article><aside class="result-card"><span class="eyebrow">ESTIMATED MONTHLY PAYMENT</span><div class="result-main" id="loanMonthly">—</div><p>for the period you selected</p><div class="result-breakdown"><div class="result-row"><span>Loan received</span><strong id="loanReceived">—</strong></div><div class="result-row"><span>Interest</span><strong id="loanInterest">—</strong></div><div class="result-row"><span>Fees</span><strong id="loanFeeValue">—</strong></div><div class="result-row total"><span>Total repaid</span><strong id="loanTotal">—</strong></div></div><div class="result-note">${icon('info')}<p>Ask the lender for a written repayment schedule and every fee. This calculator is educational, not a quote.</p></div></aside></div>`;
    if (tool === 'raise') return `
      <div class="tool-layout"><article class="card calculator-card"><h2>Give your extra income a plan</h2><p>A raise, bonus or side payment can strengthen your buffer without squeezing your whole budget.</p><div class="form-grid"><label class="field field-full"><span>Extra income</span><input id="raiseAmount" type="number" min="0" max="1000000000" step="1" value="300" inputmode="decimal"></label><label class="field range-field"><span>Suggested saving split <b id="raisePercentLabel">50%</b></span><input id="raisePercent" type="range" min="0" max="100" step="5" value="50"><div class="range-labels"><span>Keep flexible</span><span>Save more</span></div></label></div><div class="split-bar"><span class="split-save" id="splitSaveBar"></span><span class="split-needs" id="splitNeedsBar"></span><span class="split-enjoy" id="splitEnjoyBar"></span></div><div class="split-legend"><span><i style="background:var(--forest)"></i>Save</span><span><i style="background:var(--orange)"></i>Needs</span><span><i style="background:var(--yellow)"></i>Enjoy</span></div><p style="font-size:10px;margin:20px 0 0">The 50/30/20 split is only a starting idea. Your essentials and debt may need more room.</p></article><aside class="result-card"><span class="eyebrow">SUGGESTED SAVING</span><div class="result-main" id="raiseSaving">—</div><p>move this amount when the extra income arrives</p><div class="result-breakdown"><div class="result-row"><span>Needs & bills</span><strong id="raiseNeeds">—</strong></div><div class="result-row"><span>Enjoy & flexible</span><strong id="raiseEnjoy">—</strong></div><div class="result-row total"><span>Total extra income</span><strong id="raiseTotal">—</strong></div></div><div class="result-note">${icon('spark')}<p>Saving half of a raise can be easier than finding more cuts in a tight budget. Choose a split you can keep.</p></div></aside></div>`;
    if (tool === 'fees') return `
      <div class="tool-layout"><article class="card calculator-card"><h2>See what fees change</h2><p>Compare regular saving with and without an upfront fee using the same assumed growth rate.</p><div class="form-grid"><label class="field"><span>Monthly amount</span><input id="feeMonthly" type="number" min="1" max="1000000000" step="1" value="100" inputmode="decimal"></label><label class="field"><span>Years</span><select id="feeYears"><option value="1">1 year</option><option value="3">3 years</option><option value="5">5 years</option><option value="10" selected>10 years</option><option value="15">15 years</option><option value="20">20 years</option><option value="30">30 years</option></select></label><label class="field"><span>Upfront fee on each deposit</span><input id="feeUpfront" type="number" min="0" max="100" step="0.1" value="5" inputmode="decimal"></label><label class="field"><span>Annual management fee</span><input id="feeAnnual" type="number" min="0" max="20" step="0.1" value="1.5" inputmode="decimal"></label><label class="field field-full"><span>Assumed annual growth rate</span><input id="feeReturn" type="number" min="-20" max="50" step="0.1" value="8" inputmode="decimal"></label></div><div class="comparison-row"><div class="comparison-box"><span>Without upfront fee</span><strong id="feeNoFee">—</strong><small>before annual fee</small></div><div class="comparison-box highlight"><span>With upfront & annual fees</span><strong id="feeWithFee">—</strong><small>illustrated balance</small></div></div><p style="font-size:10px;margin:18px 0 0">Assumes the upfront fee is deducted from every monthly deposit and the annual fee reduces the assumed growth rate. Contributions are made monthly.</p></article><aside class="result-card"><span class="eyebrow">ILLUSTRATED FEE IMPACT</span><div class="result-main" id="feeImpact">—</div><p>less in the illustrated ending balance</p><div class="result-breakdown"><div class="result-row"><span>Your deposits, without fee</span><strong id="feeContributions">—</strong></div><div class="result-row"><span>Deposited after upfront fee</span><strong id="feeNetContributions">—</strong></div><div class="result-row total"><span>Growth assumption</span><strong id="feeAssumption">—</strong></div></div><div class="result-note">${icon('warning')}<p>Illustration only, not a forecast or investment recommendation. Returns can be lower or negative. Verify current fees.</p></div></aside></div>`;
    if (tool === 'funding') return `
      <div class="funding-notice">${icon('warning')}<p><strong>Check before you apply.</strong> Programmes, dates and rules change. These links were reviewed on 27 November 2026; always confirm details with the organisation.</p></div><div class="funding-grid">${FUNDING.map(item => `<article class="funding-card"><div class="funding-top"><span class="funding-badge${item.check ? ' check' : ''}">${item.badge}</span>${icon('briefcase')}</div><h3>${item.name}</h3><p>${item.text}</p><a class="text-link" href="${item.url}" target="_blank" rel="noopener noreferrer">${item.link} ${icon('arrow')}</a></article>`).join('')}</div><article class="card insight-card" style="margin-top:16px"><span class="insight-icon">${icon('shield')}</span><h3>Borrow carefully for a business</h3><p>Test demand with your own small money where possible. Ask whether support is a grant or a loan, what you must repay, and what happens if the business earns less than expected.</p></article>`;
    if (tool === 'converter') return `
      <div class="tool-layout"><article class="card calculator-card"><h2>Pula converter</h2><p>No automatic rates, so it works offline and uses no extra data. Enter a current rate from a source you trust.</p><div class="form-grid"><label class="field"><span>Amount in Pula</span><input id="convertAmount" type="number" min="0" max="1000000000" step="0.01" value="100" inputmode="decimal"></label><label class="field"><span>Convert to</span><select id="convertCurrency"><option value="USD">USD — US dollar</option><option value="ZAR">ZAR — South African rand</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — British pound</option><option value="BTC">BTC — Bitcoin</option><option value="ETH">ETH — Ethereum</option></select></label><label class="field field-full"><span>Your rate <small>1 BWP equals how many units?</small></span><input id="convertRate" type="number" min="0" step="any" placeholder="Enter a current rate" inputmode="decimal"></label></div><div class="converter-visual"><div class="currency-box"><span>P</span><small>Pula</small><strong id="convertFromValue">P 100</strong></div>${icon('arrow')}<div class="currency-box"><span id="convertCurrencyCode">$</span><small id="convertCurrencyName">US dollar</small><strong id="convertResult">—</strong></div></div><a id="convertSource" class="button button-secondary button-full" href="https://www.bankofbotswana.bw/" target="_blank" rel="noopener noreferrer">Check official Bank of Botswana rates ${icon('arrow')}</a></article><aside class="result-card"><span class="eyebrow">OFFLINE RATE CHECK</span><div class="result-main" style="font-size:28px">You set the rate.</div><p>PulaPlan does not claim that an entered rate is current.</p><div class="result-breakdown"><div class="result-row"><span>Rate used</span><strong id="convertRateUsed">Not entered</strong></div><div class="result-row"><span>Converted amount</span><strong id="convertResultSummary">—</strong></div></div><div class="result-note">${icon('warning')}<p>Crypto is high risk. In Botswana, check virtual asset providers on the official NBFIRA register before using them.</p><a href="https://www.nbfira.org.bw/list-of-regulated-entities/virtual-assets-service-provider-regulated-entities/" target="_blank" rel="noopener noreferrer" style="color:var(--lime);font-size:10px;font-weight:700">Open NBFIRA register ${icon('arrow')}</a></div></aside></div>`;
    const current = categoryTotals(0);
    const previous = categoryTotals(-1);
    const rows = CATEGORIES.map(category => ({ ...category, amount: current[category.id], previous: previous[category.id] })).filter(item => item.amount > 0 || item.previous > 0).sort((a, b) => b.amount - a.amount);
    const total = rows.reduce((sum, item) => sum + item.amount, 0);
    const previousTotal = rows.reduce((sum, item) => sum + item.previous, 0);
    const largest = rows[0];
    return `<div class="tool-layout"><article class="card chart-card"><div class="card-header"><div><h2>Where your money went</h2><p>${monthLabel(new Date())} · ${money(total)} logged</p></div><span class="funding-badge">${previousTotal ? `${total <= previousTotal ? '↓' : '↑'} ${percent(Math.abs(total - previousTotal) / previousTotal * 100)} vs last month` : 'First month'}</span></div>${rows.length ? `<div class="category-bars">${rows.slice(0, 6).map(item => {
      const change = item.previous ? Math.round((item.amount - item.previous) / item.previous * 100) : null;
      return `<div><div class="category-bar-head"><strong>${item.label}</strong><span><b>${money(item.amount)}</b>${change === null ? '' : ` <span class="change-pill${change > 0 ? ' up' : ''}">${change > 0 ? '+' : ''}${change}%</span>`}</span></div><div class="category-bar"><span style="width:${total ? item.amount / total * 100 : 0}%;background:${item.color}"></span></div></div>`;
    }).join('')}</div>` : `<div class="empty-state" style="border:0;padding:28px 12px"><span class="empty-icon">${icon('receipt')}</span><h3>Your leaks will appear here</h3><p>Log expenses for a few days, then come back to see your biggest categories.</p><button class="button button-primary" data-action="quick-add">${icon('plus')} Log an expense</button></div>`}</article><aside><div class="card insight-card"><span class="insight-icon">${icon('search')}</span><h3>${largest && largest.amount ? 'Your biggest category' : 'Start with one week'}</h3><p>${largest && largest.amount ? `<strong>${largest.label}</strong> is at ${money(largest.amount)}, or ${percent(largest.amount / total * 100)} of your logged spending. ${largest.id === 'airtime' ? 'Try tracking it for seven days before changing bundles.' : largest.id === 'food' ? 'Plan one or two low-cost meals before cutting blindly.' : 'Pick one purchase to review, not your whole life.'}` : 'You do not need a full month of data. Tracking one week can reveal a useful pattern.'}</p><button class="text-link" data-nav="activity">See all activity ${icon('arrow')}</button></div><div class="card" style="margin-top:15px"><h3 style="font-size:15px">A useful month-end question</h3><p style="font-size:11px;margin-bottom:0">What is one leak I can close next month without making life harder?</p></div></aside></div>`;
  }

  function inputValue(id) {
    const element = document.getElementById(id);
    return element ? number(element.value) : 0;
  }
  function updateLoan() {
    const principal = Math.min(1000000000, Math.max(1, inputValue('loanPrincipal')));
    const months = Math.min(60, Math.max(1, inputValue('loanMonths')));
    const annualRate = Math.min(200, Math.max(0, inputValue('loanRate'))) / 100;
    const fees = Math.min(1000000000, Math.max(0, inputValue('loanFees')));
    const rate = annualRate / 12;
    const payment = rate === 0 ? principal / months : principal * rate / (1 - Math.pow(1 + rate, -months));
    const interest = payment * months - principal;
    const total = payment * months + fees;
    $('#loanMonthly').textContent = money(payment, true);
    $('#loanReceived').textContent = money(principal, true);
    $('#loanInterest').textContent = money(interest, true);
    $('#loanFeeValue').textContent = money(fees, true);
    $('#loanTotal').textContent = money(total, true);
  }
  function updateRaise() {
    const amount = Math.min(1000000000, Math.max(0, inputValue('raiseAmount')));
    const slider = $('#raisePercent');
    const savingPercent = Math.min(100, Math.max(0, slider ? number(slider.value) : 50));
    const saving = amount * savingPercent / 100;
    const remaining = amount - saving;
    const needs = remaining * .6;
    const enjoy = remaining * .4;
    $('#raisePercentLabel').textContent = `${savingPercent}%`;
    $('#raiseSaving').textContent = money(saving, true);
    $('#raiseNeeds').textContent = money(needs, true);
    $('#raiseEnjoy').textContent = money(enjoy, true);
    $('#raiseTotal').textContent = money(amount, true);
    $('#splitSaveBar').style.width = `${savingPercent}%`;
    $('#splitNeedsBar').style.width = `${(100 - savingPercent) * .6}%`;
    $('#splitEnjoyBar').style.width = `${(100 - savingPercent) * .4}%`;
  }
  function futureValue(monthly, annualRate, months) {
    const rate = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    if (Math.abs(rate) < 0.0000001) return monthly * months;
    return monthly * ((Math.pow(1 + rate, months) - 1) / rate);
  }
  function updateFees() {
    const monthly = Math.min(1000000000, Math.max(0, inputValue('feeMonthly')));
    const years = Math.min(30, Math.max(1, inputValue('feeYears')));
    const months = years * 12;
    const upfront = Math.min(100, Math.max(0, inputValue('feeUpfront')));
    const annualFee = Math.min(20, Math.max(0, inputValue('feeAnnual')));
    const growth = Math.min(50, Math.max(-20, number($('#feeReturn').value)));
    const netMonthly = monthly * (1 - upfront / 100);
    const noFee = futureValue(monthly, growth, months);
    const withFee = futureValue(netMonthly, growth - annualFee, months);
    $('#feeNoFee').textContent = money(noFee);
    $('#feeWithFee').textContent = money(withFee);
    $('#feeImpact').textContent = money(Math.max(0, noFee - withFee));
    $('#feeContributions').textContent = money(monthly * months);
    $('#feeNetContributions').textContent = money(netMonthly * months);
    $('#feeAssumption').textContent = `${growth}% a year`;
  }
  function updateConverter() {
    const amount = Math.min(1000000000, Math.max(0, inputValue('convertAmount')));
    const currency = $('#convertCurrency').value;
    const rate = Math.max(0, inputValue('convertRate'));
    const converted = rate > 0 ? amount * rate : null;
    const result = Number.isFinite(converted) ? converted : null;
    const names = { USD: 'US dollar', ZAR: 'South African rand', EUR: 'Euro', GBP: 'British pound', BTC: 'Bitcoin', ETH: 'Ethereum' };
    const symbols = { USD: '$', ZAR: 'R', EUR: '€', GBP: '£', BTC: '₿', ETH: 'Ξ' };
    const precision = ['BTC', 'ETH'].includes(currency) ? 8 : 2;
    $('#convertFromValue').textContent = money(amount, true);
    $('#convertCurrencyCode').textContent = symbols[currency];
    $('#convertCurrencyName').textContent = names[currency];
    $('#convertResult').textContent = result === null ? '—' : `${result.toLocaleString('en-BW', { maximumFractionDigits: precision })} ${currency}`;
    $('#convertRateUsed').textContent = rate > 0 ? `1 BWP = ${rate} ${currency}` : 'Not entered';
    $('#convertResultSummary').textContent = result === null ? '—' : `${result.toLocaleString('en-BW', { maximumFractionDigits: precision })} ${currency}`;
    $('#convertSource').href = ['BTC', 'ETH'].includes(currency) ? 'https://www.nbfira.org.bw/list-of-regulated-entities/virtual-assets-service-provider-regulated-entities/' : 'https://www.bankofbotswana.bw/';
    $('#convertSource').innerHTML = `${['BTC', 'ETH'].includes(currency) ? 'Check NBFIRA licensed providers' : 'Check official Bank of Botswana rates'} ${icon('arrow')}`;
  }

  function renderLearn() {
    const filters = ['all', 'Start here', 'Keep more', 'Make more', 'Protect it', 'Grow it'];
    const lessons = ui.lessonFilter === 'all' ? LESSONS : LESSONS.filter(lesson => lesson.pillar === ui.lessonFilter);
    $('#view-learn').innerHTML = `
      <article class="learn-feature"><div><span class="eyebrow">START WITH THE BASICS</span><h2>A small buffer can change how a surprise feels.</h2><p>Learn why P100 is a useful first step, then build a cushion that fits your essentials.</p><button class="button button-light" data-action="open-lesson" data-lesson="buffer">Read the 2-minute lesson ${icon('arrow')}</button></div><div class="feature-art"><span class="art-circle">${icon('buffer')}</span></div></article>
      <div class="filter-tabs" aria-label="Lesson topics">${filters.map(filter => `<button class="filter-tab${ui.lessonFilter === filter ? ' active' : ''}" data-action="lesson-filter" data-filter="${filter}">${filter === 'all' ? 'All lessons' : filter}</button>`).join('')}</div>
      <div class="lesson-grid">${lessons.map(lesson => `<button class="lesson-card" data-action="open-lesson" data-lesson="${lesson.id}"><div class="lesson-top"><span class="category-icon tone-${lesson.tone}">${icon(lesson.icon)}</span><span class="lesson-time">${icon('clock')}${lesson.time} min</span></div><h3>${lesson.title}</h3><p>${lesson.summary}</p><span class="text-link">Read lesson ${icon('arrow')}</span></button>`).join('')}</div>
    `;
  }

  function openLesson(id) {
    const lesson = LESSONS.find(item => item.id === id);
    if (!lesson) return;
    $('#lessonContent').innerHTML = `<div class="lesson-cover"><button class="icon-button" data-action="close-dialog" data-dialog="lessonDialog" aria-label="Close lesson">${icon('close')}</button><span class="eyebrow">${lesson.pillar} · ${lesson.time} MINUTE READ</span><h2 id="lessonTitle">${lesson.title}</h2><p>${lesson.summary}</p></div><div class="lesson-body">${lesson.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}<div class="lesson-action"><span class="eyebrow">TRY THIS</span><h3>One small action</h3><ol>${lesson.actions.map(action => `<li>${action}</li>`).join('')}</ol></div>${lesson.tool ? `<button class="button button-primary button-full" data-action="lesson-tool" data-tool="${lesson.tool}">Try the related tool ${icon('arrow')}</button>` : ''}<div class="lesson-disclaimer" style="margin-top:20px">${icon('info')}<p>Education only, not financial advice. Figures, rules and programmes can change. Check official sources before acting.</p></div></div>`;
    $('#lessonDialog').showModal();
  }

  function renderExpenseCategories() {
    $('#expenseCategories').innerHTML = CATEGORIES.map(category => `<button type="button" class="category-choice${ui.expenseCategory === category.id ? ' active' : ''}" data-action="choose-category" data-category="${category.id}" aria-pressed="${ui.expenseCategory === category.id}"><span class="category-icon tone-${category.tone}">${icon(category.icon)}</span>${category.label}</button>`).join('');
  }
  function openExpense(category = 'food', id = null) {
    const form = $('#expenseForm');
    form.reset();
    $('#expenseError').hidden = true;
    ui.expenseCategory = CATEGORY_MAP[category] ? category : 'food';
    form.elements.id.value = id || '';
    form.elements.date.value = dateKey();
    const item = id ? state.expenses.find(expense => expense.id === id) : null;
    if (item) {
      form.elements.amount.value = item.amount;
      form.elements.date.value = item.date;
      form.elements.note.value = item.note;
      ui.expenseCategory = item.category;
    }
    $('#expenseDialogTitle').textContent = item ? 'Edit expense' : 'Add an expense';
    $('#expenseDelete').hidden = !item;
    $('#expenseDelete').dataset.id = item ? item.id : '';
    $('button[type="submit"]', form).innerHTML = `<span>${item ? 'Update expense' : 'Save expense'}</span>${icon('arrow')}`;
    renderExpenseCategories();
    $('#expenseDialog').showModal();
    setTimeout(() => $('#expenseAmount').focus(), 50);
  }
  async function saveExpense(event) {
    event.preventDefault();
    const form = event.target;
    const amount = number(form.elements.amount.value);
    if (amount <= 0) return showFormError('expense', 'Enter an amount greater than zero.');
    const id = form.elements.id.value;
    const item = {
      id: id || uid(),
      amount: Math.min(amount, 1000000000),
      category: ui.expenseCategory,
      note: form.elements.note.value.trim().slice(0, 80),
      date: form.elements.date.value || dateKey(),
      createdAt: id ? state.expenses.find(expense => expense.id === id).createdAt : new Date().toISOString()
    };
    try {
      if (id) state.expenses = state.expenses.map(expense => expense.id === id ? item : expense);
      else state.expenses.unshift(item);
      await persistNow();
      $('#expenseDialog').close();
      render();
      showToast(id ? 'Expense updated.' : 'Expense logged. Your daily limit is updated.');
    } catch (error) {
      showStorageError(error);
    }
  }
  function showFormError(name, message) {
    const element = $(`#${name}Error`);
    if (!element) return;
    element.textContent = message;
    element.hidden = false;
  }

  function openBuffer(type = 'save', id = null) {
    const form = $('#bufferForm');
    form.reset();
    $('#bufferError').hidden = true;
    ui.bufferType = type === 'use' ? 'use' : 'save';
    form.elements.date.value = dateKey();
    const item = id ? state.savings.find(entry => entry.id === id) : null;
    if (item) {
      ui.bufferType = item.type;
      form.elements.amount.value = item.amount;
      form.elements.date.value = item.date;
      form.elements.note.value = item.note;
    }
    $$('#bufferType button').forEach(button => button.classList.toggle('active', button.dataset.bufferType === ui.bufferType));
    $('#bufferDialogTitle').textContent = item ? 'Edit buffer entry' : ui.bufferType === 'save' ? 'Add to my buffer' : 'Use my buffer';
    $('#bufferDelete').hidden = !item;
    $('#bufferDelete').dataset.id = item ? item.id : '';
    $('button[type="submit"]', form).innerHTML = `<span>${item ? 'Update entry' : ui.bufferType === 'save' ? 'Save to buffer' : 'Record buffer use'}</span>${icon('arrow')}`;
    $('#bufferDialog').showModal();
    setTimeout(() => $('#bufferAmount').focus(), 50);
  }
  async function saveBuffer(event) {
    event.preventDefault();
    const form = event.target;
    const amount = number(form.elements.amount.value);
    const id = form.elements.id.value;
    const original = id ? state.savings.find(entry => entry.id === id) : null;
    const available = bufferSaved() + (original ? (original.type === 'use' ? original.amount : -original.amount) : 0);
    if (amount <= 0) return showFormError('buffer', 'Enter an amount greater than zero.');
    if (ui.bufferType === 'use' && amount > available) return showFormError('buffer', `Your buffer has ${money(available)} available.`);
    const item = {
      id: id || uid(),
      amount: Math.min(amount, 1000000000),
      type: ui.bufferType,
      note: form.elements.note.value.trim().slice(0, 80),
      date: form.elements.date.value || dateKey(),
      createdAt: original ? original.createdAt : new Date().toISOString()
    };
    try {
      if (id) state.savings = state.savings.map(entry => entry.id === id ? item : entry);
      else state.savings.unshift(item);
      if (item.type === 'save') {
        const info = bufferInfo();
        if (info.saved >= info.target.amount && info.level < 5) state.preferences.bufferLevel = info.level + 1;
      }
      await persistNow();
      $('#bufferDialog').close();
      render();
      showToast(item.type === 'save' ? 'Buffer updated. Every small amount counts.' : 'Buffer use recorded. Refill it when you can.');
    } catch (error) {
      showStorageError(error);
    }
  }

  function editTransaction(kind, id) {
    if (kind === 'expense') openExpense('food', id);
    else openBuffer('save', id);
  }
  function deleteTransaction(kind, id) {
    const name = kind === 'expense' ? 'expense' : 'buffer entry';
    closeDialog(kind === 'expense' ? 'expenseDialog' : 'bufferDialog');
    askConfirm(`Delete this ${name}?`, 'This removes the entry from your plan and updates your totals. This cannot be undone.', 'Delete', () => {
      if (kind === 'expense') state.expenses = state.expenses.filter(item => item.id !== id);
      else state.savings = state.savings.filter(item => item.id !== id);
      persistNow().then(() => { render(); showToast('Entry deleted.'); }).catch(showStorageError);
    });
  }

  function openSettings() {
    renderSettings();
    if (!$('#settingsDialog').open) $('#settingsDialog').showModal();
  }
  function renderSettings() {
    const start = state.startedAt ? parseDate(state.startedAt) : new Date();
    const elapsed = Math.floor((new Date() - start) / DAY);
    const trialDays = Math.max(0, 30 - elapsed);
    $('#settingsContent').innerHTML = `
      <div class="settings-section" style="border-top:0;padding-top:0;margin-top:0"><div class="settings-row"><div><strong>${money(state.profile.income)} income</strong><small>Payday on day ${state.profile.paydayDay} · ${state.profile.fixedCosts.length} fixed costs</small></div><button class="button button-secondary button-small" data-action="edit-profile">Edit plan</button></div></div>
      <div class="settings-section"><h3>Your plan</h3><div class="trial-card"><div class="trial-head"><strong>${trialDays ? `${trialDays} days left in your free full-feature month` : 'Your free full-feature month has ended'}</strong><span class="funding-badge">No charge</span></div><p>The buffer meter and basic expense log stay free. Full tools are P25/month when billing launches. This local preview does not take payments.</p><div class="payment-methods"><span class="payment-method">Orange Money</span><span class="payment-method">MyZaka</span><span class="payment-method">P25 / month</span></div><small style="font-size:9px;color:var(--muted)">Recurring mobile-money billing is not connected. You will not be charged.</small></div></div>
      <div class="settings-section" id="reminderSection"><h3>Gentle reminders</h3><div class="settings-row"><div><strong>Payday & check-in nudges</strong><small>Browser notifications while the app is open or running.</small></div><button class="switch${state.preferences.reminders ? ' on' : ''}" data-action="toggle-reminders" role="switch" aria-checked="${state.preferences.reminders}" aria-label="Enable reminders"><span></span></button></div>${state.preferences.reminders ? `<label class="field" style="margin-top:12px"><span>Reminder time</span><input id="reminderTime" type="time" value="${state.preferences.reminderTime}"></label><p style="font-size:9px;margin:9px 0 0">SMS and WhatsApp reminders need a connected service and are not available in this local version.</p>` : ''}</div>
      <div class="settings-section"><h3>Your data</h3><div class="privacy-copy">${icon('shield')}<p><strong>Stored privately on this device.</strong> Your entries are stored with AES-GCM encryption in this browser. There is no account, bank connection, analytics or server copy. Anyone with access to this browser profile may still be able to open the app. Clearing this browser’s site data will erase your entries, so export a backup from time to time.</p></div><div class="settings-buttons" style="margin-top:12px"><button class="button button-secondary" data-action="export-backup">${icon('download')} Export backup</button><button class="button button-secondary" data-action="export-csv">${icon('receipt')} Export CSV</button><button class="button button-secondary" data-action="import-backup">${icon('upload')} Restore backup</button><button class="button button-secondary" data-action="install-app">${icon('download')} Install app</button></div><p style="font-size:9px;margin:10px 0 0">Backups and CSV files are readable copies. Keep them private and store them somewhere safe.</p></div>
      <div class="settings-section"><h3>Language</h3><div class="settings-row"><div><strong>English</strong><small>Setswana translation is planned for a later phase.</small></div><span class="funding-badge">Active</span></div></div>
      <div class="settings-section"><h3>Start over</h3><p>Deleting your data removes your plan, expenses and buffer entries from this browser. Export a backup first if you may need them.</p><button class="danger-link" data-action="delete-all">Delete all my data</button></div>
    `;
  }

  function readProfileEditor() {
    return {
      income: number($('#profileIncome').value),
      paydayDay: number($('#profilePayday').value),
      fixedCosts: $$('.editor-cost-row').map(row => ({
        id: row.dataset.id,
        name: $('.editor-cost-name', row).value.trim(),
        amount: number($('.editor-cost-amount', row).value),
        essential: $('.editor-cost-essential', row).checked,
        category: $('.editor-cost-category', row).value
      }))
    };
  }
  function renderProfileEditor() {
    const draft = ui.profileDraft;
    $('#settingsContent').innerHTML = `<button class="text-link" data-action="show-settings" style="margin-bottom:20px">← Back to settings</button><h2 style="font-size:24px;margin-bottom:8px">Edit your monthly plan</h2><p style="font-size:11px;margin-bottom:22px">Your daily limit and buffer ladder update from these numbers.</p><form id="profileForm"><div class="setup-income"><label class="amount-field"><span>Monthly income</span><div><span>P</span><input id="profileIncome" type="number" min="0.01" max="1000000000" step="0.01" value="${draft.income}" inputmode="decimal" required></div></label><label class="field"><span>Payday day</span><input id="profilePayday" type="number" min="1" max="31" step="1" value="${draft.paydayDay}" required></label></div><div style="display:flex;align-items:center;justify-content:space-between;margin-top:22px"><strong style="font-size:12px">Fixed monthly costs</strong><button type="button" class="text-link" data-action="add-editor-cost">${icon('plus')} Add cost</button></div><div class="cost-list">${draft.fixedCosts.map(cost => `<div class="cost-row editor-cost-row" data-id="${cost.id}"><input class="editor-cost-name" aria-label="Cost name" maxlength="60" value="${escapeHtml(cost.name)}" placeholder="Cost name"><input class="editor-cost-amount" aria-label="Monthly amount" type="number" min="0" step="0.01" inputmode="decimal" value="${cost.amount || ''}" placeholder="P0"><button type="button" class="icon-button" data-action="remove-editor-cost" aria-label="Remove cost">${icon('close')}</button><select class="editor-cost-category" aria-label="Cost category" style="grid-column:1/-1;width:100%;border:0;background:var(--cream);border-radius:8px;padding:6px;font-size:10px">${CATEGORIES.map(category => `<option value="${category.id}"${category.id === cost.category ? ' selected' : ''}>${category.label}</option>`).join('')}</select><label class="cost-essential" style="grid-column:1/-1"><input class="editor-cost-essential" type="checkbox"${cost.essential ? ' checked' : ''}> Count this in my essentials target</label></div>`).join('')}</div><div class="cost-total"><span>Total fixed costs</span><strong id="editorCostTotal">${money(draft.fixedCosts.reduce((sum, cost) => sum + cost.amount, 0))}</strong></div><p class="form-error" id="profileError" hidden></p><button class="button button-primary button-full" type="submit">Save my plan ${icon('check')}</button></form>`;
  }
  function captureProfileDraft() {
    if ($('#profileForm')) ui.profileDraft = normalizeState({ ...state, profile: readProfileEditor() }).profile;
  }
  function editProfile() {
    ui.profileDraft = JSON.parse(JSON.stringify(state.profile));
    if (!$('#settingsDialog').open) $('#settingsDialog').showModal();
    renderProfileEditor();
  }
  async function saveProfile(event) {
    event.preventDefault();
    captureProfileDraft();
    const profile = normalizeState({ ...state, profile: ui.profileDraft }).profile;
    if (profile.income <= 0) return showFormError('profile', 'Enter a monthly income greater than zero.');
    try {
      state.profile = profile;
      state.setupComplete = true;
      await persistNow();
      $('#settingsDialog').close();
      render();
      showToast('Your plan has been updated.');
    } catch (error) {
      showStorageError(error);
    }
  }

  function startOnboarding(mode = 'new') {
    ui.onboardingMode = mode;
    ui.onboardingStep = mode === 'edit' ? 1 : 0;
    ui.onboardingDraft = JSON.parse(JSON.stringify(state.profile));
    if (mode === 'new' && !ui.onboardingDraft.fixedCosts.length) {
      ui.onboardingDraft.fixedCosts = [
        { id: uid(), name: 'Rent or housing', amount: 0, essential: true, category: 'home' },
        { id: uid(), name: 'Food', amount: 0, essential: true, category: 'food' },
        { id: uid(), name: 'Transport', amount: 0, essential: true, category: 'transport' },
        { id: uid(), name: 'Airtime & data', amount: 0, essential: true, category: 'airtime' }
      ];
    }
    ui.onboardingDraft.target = state.preferences.bufferLevel;
    $('#onboarding').hidden = false;
    renderOnboarding();
  }
  function captureOnboarding() {
    if (ui.onboardingStep === 1) {
      ui.onboardingDraft.income = number($('#onboardIncome').value);
      ui.onboardingDraft.paydayDay = number($('#onboardPayday').value);
    }
    if (ui.onboardingStep === 2) {
      ui.onboardingDraft.fixedCosts = $$('.setup-cost-row').map(row => ({
        id: row.dataset.id,
        name: $('.setup-cost-name', row).value.trim(),
        amount: number($('.setup-cost-amount', row).value),
        essential: $('.setup-cost-essential', row).checked,
        category: row.dataset.category
      }));
    }
  }
  function renderOnboarding() {
    const step = ui.onboardingStep;
    const editing = ui.onboardingMode === 'edit';
    const totalSteps = 3;
    $('#onboardingContent').innerHTML = `<div class="onboarding-step" aria-label="Step ${step || 1} of ${totalSteps}">${Array.from({ length: totalSteps }, (_, index) => `<span class="${index < (editing ? step : step + 1) ? 'active' : ''}"></span>`).join('')}</div>${onboardingMarkup(step, editing)}`;
    if (step === 2) updateCostTotal();
  }
  function onboardingMarkup(step, editing) {
    if (step === 0) return `<span class="eyebrow">WELCOME TO PULAPLAN</span><h2>A little clarity goes a long way.</h2><p class="onboarding-intro">Set up your pay in about two minutes. Then log what you spend, see your daily limit and build a buffer at your pace.</p><div class="onboarding-points"><div class="onboarding-point"><span>${icon('wallet')}</span><div><strong>Works at any income</strong><p>Your targets grow with your essential costs.</p></div></div><div class="onboarding-point"><span>${icon('shield')}</span><div><strong>Private and simple</strong><p>No bank login, PIN or account. Data stays in this browser.</p></div></div><div class="onboarding-point"><span>${icon('book')}</span><div><strong>Learn without the jargon</strong><p>Short lessons and practical tools in plain language.</p></div></div></div><div class="onboarding-actions"><button class="button button-primary" data-action="onboarding-next">Set up my money ${icon('arrow')}</button></div><button class="button button-ghost button-full" style="margin-top:9px" data-action="load-example">Explore with an example</button><p class="onboarding-footnote">Education only. Not financial advice. Free core tools stay free.</p>`;
    if (step === 1) return `<span class="eyebrow">STEP 1 · YOUR PAYDAY</span><h2>What comes in, and when?</h2><p class="onboarding-intro">Use your usual monthly take-home amount. An estimate is fine to start.</p><div class="setup-income"><label class="amount-field"><span>Monthly income</span><div><span>P</span><input id="onboardIncome" type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal" value="${ui.onboardingDraft.income || ''}" placeholder="3000" required></div></label><label class="field"><span>Payday day</span><input id="onboardPayday" type="number" min="1" max="31" step="1" value="${ui.onboardingDraft.paydayDay}" required></label></div><div class="onboarding-points"><div class="onboarding-point"><span>${icon('info')}</span><div><strong>No exact payday date?</strong><p>Choose the usual day. We handle shorter months automatically.</p></div></div></div><p class="form-error" id="onboardingError" hidden></p><div class="onboarding-actions">${editing ? '' : '<button class="button button-secondary" data-action="onboarding-step" data-step="0">Back</button>'}<button class="button button-primary" data-action="onboarding-next">Continue ${icon('arrow')}</button></div>`;
    if (step === 2) {
      const costs = ui.onboardingDraft.fixedCosts;
      return `<span class="eyebrow">STEP 2 · YOUR ESSENTIALS</span><h2>What must be paid?</h2><p class="onboarding-intro">Add the costs you expect every month. Mark essentials so your buffer target can fit your life.</p><div class="cost-list">${costs.map(cost => `<div class="cost-row setup-cost-row" data-id="${cost.id}" data-category="${cost.category}"><input class="setup-cost-name" aria-label="Cost name" maxlength="60" value="${escapeHtml(cost.name)}" placeholder="Cost name"><input class="setup-cost-amount" aria-label="Monthly amount" type="number" min="0" step="0.01" inputmode="decimal" value="${cost.amount || ''}" placeholder="P0"><button type="button" class="icon-button" data-action="remove-setup-cost" aria-label="Remove cost">${icon('close')}</button><label class="cost-essential"><input class="setup-cost-essential" type="checkbox"${cost.essential ? ' checked' : ''}> Essential for my buffer target</label></div>`).join('')}</div><button class="text-link" data-action="add-setup-cost">${icon('plus')} Add another cost</button><div class="cost-total"><span>Total fixed costs</span><strong id="setupCostTotal">${money(costs.reduce((sum, cost) => sum + cost.amount, 0))}</strong></div><p class="form-error" id="onboardingError" hidden></p><div class="onboarding-actions"><button class="button button-secondary" data-action="onboarding-step" data-step="1">Back</button><button class="button button-primary" data-action="onboarding-next">Choose my target ${icon('arrow')}</button></div>`;
    }
    const profile = normalizeState({ ...state, profile: ui.onboardingDraft }).profile;
    const essentials = profile.fixedCosts.filter(cost => cost.essential).reduce((sum, cost) => sum + cost.amount, 0);
    const targets = [{ level: 1, name: 'P100 first cushion', amount: 100, text: 'A small, finishable start' }, { level: 2, name: 'One week of essentials', amount: Math.max(100, Math.round(essentials / 4)), text: 'Food, transport and airtime' }, { level: 4, name: 'One month of essentials', amount: Math.max(300, essentials), text: 'A stronger first goal' }];
    return `<span class="eyebrow">STEP 3 · YOUR FIRST TARGET</span><h2>Start where you are.</h2><p class="onboarding-intro">You can change this later. A target you can reach is better than a perfect one you avoid.</p><div class="target-options">${targets.map(target => `<label class="target-option"><input type="radio" name="bufferTarget" value="${target.level}"${ui.onboardingDraft.target === target.level ? ' checked' : ''}><span><strong>${target.name}</strong><small>${target.text}</small></span><span>${money(target.amount)}</span></label>`).join('')}</div><div class="privacy-copy">${icon('shield')}<p>Your data is stored privately on this device. We never ask for your bank password, PIN or one-time password.</p></div><div class="onboarding-actions"><button class="button button-secondary" data-action="onboarding-step" data-step="2">Back</button><button class="button button-primary" data-action="finish-onboarding">${editing ? 'Save changes' : 'Start my plan'} ${icon('check')}</button></div>`;
  }
  function updateCostTotal() {
    const total = $$('.setup-cost-row').reduce((sum, row) => sum + number($('.setup-cost-amount', row).value), 0);
    if ($('#setupCostTotal')) $('#setupCostTotal').textContent = money(total);
  }
  function onboardingNext() {
    captureOnboarding();
    if (ui.onboardingStep === 1) {
      if (ui.onboardingDraft.income <= 0) return showFormError('onboarding', 'Enter a monthly income greater than zero.');
      if (ui.onboardingDraft.paydayDay < 1 || ui.onboardingDraft.paydayDay > 31) return showFormError('onboarding', 'Choose a payday day between 1 and 31.');
    }
    if (ui.onboardingStep === 2 && !ui.onboardingDraft.fixedCosts.length) {
      ui.onboardingDraft.fixedCosts = [{ id: uid(), name: 'Other essentials', amount: 0, essential: true, category: 'home' }];
    }
    ui.onboardingStep = Math.min(3, ui.onboardingStep + 1);
    renderOnboarding();
  }
  async function finishOnboarding() {
    captureOnboarding();
    const profile = normalizeState({ ...state, profile: ui.onboardingDraft }).profile;
    if (profile.income <= 0) {
      ui.onboardingStep = 1;
      renderOnboarding();
      return showFormError('onboarding', 'Enter a monthly income greater than zero.');
    }
    const selected = $('input[name="bufferTarget"]:checked');
    try {
      state.profile = profile;
      state.preferences.bufferLevel = selected ? number(selected.value) : 1;
      state.setupComplete = true;
      state.startedAt = state.startedAt || dateKey();
      await persistNow();
      $('#onboarding').hidden = true;
      ui.view = 'home';
      render();
      showToast(ui.onboardingMode === 'edit' ? 'Your plan is updated.' : 'Your plan is ready. Start with one small step.');
    } catch (error) {
      showStorageError(error);
    }
  }
  function loadExample() {
    const today = new Date();
    const daysAgo = count => { const date = new Date(today); date.setDate(date.getDate() - count); return dateKey(date); };
    state = normalizeState({
      setupComplete: true,
      startedAt: dateKey(),
      profile: {
        income: 3000,
        paydayDay: 25,
        fixedCosts: [
          { id: uid(), name: 'Rent', amount: 800, essential: true, category: 'home' },
          { id: uid(), name: 'Food', amount: 450, essential: true, category: 'food' },
          { id: uid(), name: 'Transport', amount: 180, essential: true, category: 'transport' },
          { id: uid(), name: 'Airtime & data', amount: 100, essential: true, category: 'airtime' }
        ]
      },
      expenses: [
        { id: uid(), amount: 120, category: 'food', note: 'Groceries', date: daysAgo(1), createdAt: new Date().toISOString() },
        { id: uid(), amount: 45, category: 'airtime', note: 'Data bundle', date: daysAgo(2), createdAt: new Date().toISOString() },
        { id: uid(), amount: 60, category: 'transport', note: 'Taxi fares', date: daysAgo(3), createdAt: new Date().toISOString() },
        { id: uid(), amount: 35, category: 'food', note: 'Lunch', date: daysAgo(4), createdAt: new Date().toISOString() }
      ],
      savings: [
        { id: uid(), amount: 100, type: 'save', note: 'First payday saving', date: daysAgo(5), createdAt: new Date().toISOString() },
        { id: uid(), amount: 50, type: 'save', note: 'Little by little', date: daysAgo(1), createdAt: new Date().toISOString() }
      ]
    });
    persistNow().then(() => {
      $('#onboarding').hidden = true;
      ui.view = 'home';
      history.replaceState(null, '', '#home');
      render();
      showToast('Example loaded. Explore, then edit the plan in Settings.');
    }).catch(showStorageError);
  }

  function askConfirm(title, message, label, action) {
    $('#confirmTitle').textContent = title;
    $('#confirmMessage').textContent = message;
    $('#confirmButton').textContent = label;
    confirmAction = action;
    $('#confirmDialog').showModal();
  }
  function showToast(message, error = false) {
    const toast = document.createElement('div');
    toast.className = `toast${error ? ' error' : ''}`;
    toast.innerHTML = `${icon(error ? 'warning' : 'check')}<span>${escapeHtml(message)}</span>`;
    $('#toastRegion').append(toast);
    setTimeout(() => toast.remove(), 4200);
  }
  function closeDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && dialog.open) dialog.close();
  }
  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportBackup() {
    const payload = JSON.stringify({ app: 'PulaPlan', version: 1, exportedAt: new Date().toISOString(), data: state }, null, 2);
    downloadFile(payload, `pulaplan-backup-${dateKey()}.json`, 'application/json');
    showToast('Backup downloaded. Keep it private.');
  }
  function csvSafe(value, guardFormula = true) {
    const text = String(value ?? '');
    const safe = guardFormula && /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  }
  function exportCsv() {
    const rows = [['Date', 'Type', 'Category', 'Note', 'Amount (BWP)']];
    state.expenses.forEach(item => rows.push([item.date, 'Expense', CATEGORY_MAP[item.category].label, item.note, item.amount.toFixed(2)]));
    state.savings.forEach(item => rows.push([item.date, item.type === 'save' ? 'Buffer saving' : 'Buffer used', 'Buffer', item.note, (item.type === 'save' ? item.amount : -item.amount).toFixed(2)]));
    downloadFile(rows.map(row => row.map((value, index) => csvSafe(value, index !== 4)).join(',')).join('\r\n'), `pulaplan-activity-${dateKey()}.csv`, 'text/csv;charset=utf-8');
    showToast('CSV downloaded.');
  }
  async function importBackup(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.app !== 'PulaPlan' || !parsed.data || !Array.isArray(parsed.data.expenses) || !Array.isArray(parsed.data.savings)) throw new Error('Invalid backup');
      const restored = normalizeState(parsed.data);
      askConfirm('Restore this backup?', `This replaces the plan currently on this device with the backup from ${formatDate(dateKey(new Date(parsed.exportedAt)), { day: 'numeric', month: 'long', year: 'numeric' })}. Export your current data first if you need it.`, 'Restore', async () => {
        try {
          state = restored;
          state.setupComplete = state.profile.income > 0;
          await persistNow();
          $('#settingsDialog').close();
          if (!state.setupComplete) startOnboarding('new');
          else { ui.view = 'home'; history.replaceState(null, '', '#home'); render(); }
          showToast('Backup restored.');
        } catch (error) { showStorageError(error); }
      });
    } catch (error) {
      showToast('That file is not a valid PulaPlan backup.', true);
    } finally {
      $('#importFile').value = '';
    }
  }
  async function deleteAll() {
    askConfirm('Delete all your data?', 'This permanently removes your income plan, expenses and buffer entries from this browser. It cannot be undone.', 'Delete everything', async () => {
      try {
        clearTimeout(saveTimer);
        await writeChain.catch(() => undefined);
        await Store.clear();
        state = freshState();
        $('#settingsDialog').close();
        startOnboarding('new');
        showToast('Your local data has been deleted.');
      } catch (error) {
        showStorageError(error);
      }
    });
  }
  async function toggleReminders() {
    if (state.preferences.reminders) {
      state.preferences.reminders = false;
      await persistNow();
      renderSettings();
      render();
      return;
    }
    if (!('Notification' in window)) return showToast('This browser does not support notifications.', true);
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return showToast('Notifications were not enabled. You can change this in browser settings.', true);
    state.preferences.reminders = true;
    await persistNow();
    renderSettings();
    render();
    showToast('Reminders are on. They run while the app is open.');
  }
  async function checkReminder() {
    if (!state.preferences.reminders || !('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date();
    const [hour, minute] = state.preferences.reminderTime.split(':').map(Number);
    if (now.getHours() * 60 + now.getMinutes() < hour * 60 + minute || state.preferences.lastReminder === dateKey()) return;
    const cycle = cycleFor();
    const plan = monthlyPlan();
    let message = 'Take one minute to log what you spent. Small entries make your daily limit more useful.';
    if (sameDay(now, cycle.start)) message = 'Happy payday. Move a little to your buffer before flexible spending begins.';
    else if (cycle.daysLeft <= 7) message = `Payday is in ${cycle.daysLeft} ${cycle.daysLeft === 1 ? 'day' : 'days'}. Your current daily guide is ${money(plan.dailyLimit, true)}.`;
    else if (now.getDate() >= 25) message = 'Month-end check-in: what did you spend, what did you save, and what is one leak to close?';
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification('PulaPlan · your gentle check-in', { body: message, icon: 'icon.svg', badge: 'icon.svg', tag: 'pulaplan-checkin' });
      } else new Notification('PulaPlan · your gentle check-in', { body: message, icon: 'icon.svg' });
      state.preferences.lastReminder = dateKey();
      await persistNow();
      render();
    } catch (error) {
      console.warn('Reminder could not be shown.', error);
    }
  }

  async function installApp() {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (choice.outcome === 'accepted') showToast('PulaPlan is being installed.');
      return;
    }
    showToast('Use your browser menu and choose “Install app” or “Add to Home screen”.');
  }

  document.addEventListener('click', async event => {
    const target = event.target.closest('[data-action], [data-nav]');
    if (!target) return;
    if (target.dataset.nav) {
      event.preventDefault();
      navigate(target.dataset.nav);
      return;
    }
    const action = target.dataset.action;
    if (!action) return;
    if (action === 'quick-add') openExpense(target.dataset.category || 'food');
    if (action === 'choose-category') {
      ui.expenseCategory = target.dataset.category;
      renderExpenseCategories();
    }
    if (action === 'close-dialog') closeDialog(target.dataset.dialog);
    if (action === 'open-buffer') openBuffer(target.dataset.type || 'save');
    if (action === 'edit-transaction') editTransaction(target.dataset.kind, target.dataset.id);
    if (action === 'delete-transaction') deleteTransaction(target.dataset.kind, target.dataset.id);
    if (action === 'select-buffer-level') {
      state.preferences.bufferLevel = number(target.dataset.level);
      await persistNow();
      render();
    }
    if (action === 'open-settings') openSettings();
    if (action === 'open-reminders') {
      openSettings();
      setTimeout(() => $('#reminderSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
    if (action === 'edit-profile') editProfile();
    if (action === 'show-settings') renderSettings();
    if (action === 'add-editor-cost') {
      captureProfileDraft();
      ui.profileDraft.fixedCosts.push({ id: uid(), name: '', amount: 0, essential: true, category: 'home' });
      renderProfileEditor();
    }
    if (action === 'remove-editor-cost') {
      captureProfileDraft();
      ui.profileDraft.fixedCosts = ui.profileDraft.fixedCosts.filter(cost => cost.id !== target.closest('.editor-cost-row').dataset.id);
      renderProfileEditor();
    }
    if (action === 'toggle-reminders') await toggleReminders();
    if (action === 'export-backup') exportBackup();
    if (action === 'export-csv') exportCsv();
    if (action === 'import-backup') $('#importFile').click();
    if (action === 'install-app') await installApp();
    if (action === 'delete-all') await deleteAll();
    if (action === 'open-tool') {
      state.preferences.tool = target.dataset.tool;
      scheduleSave();
      navigate('tools');
    }
    if (action === 'open-lesson') openLesson(target.dataset.lesson);
    if (action === 'lesson-filter') {
      ui.lessonFilter = target.dataset.filter;
      renderLearn();
    }
    if (action === 'lesson-tool') {
      const tool = target.dataset.tool;
      closeDialog('lessonDialog');
      if (VIEW_TITLES[tool]) navigate(tool);
      else {
        state.preferences.tool = tool;
        scheduleSave();
        navigate('tools');
      }
    }
    if (action === 'activity-filter') {
      state.preferences.activityFilter = target.dataset.filter;
      scheduleSave();
      renderActivity();
    }
    if (action === 'month-shift') {
      ui.activityOffset = Math.min(0, number(ui.activityOffset) + number(target.dataset.direction));
      renderActivity();
    }
    if (action === 'onboarding-next') onboardingNext();
    if (action === 'onboarding-step') {
      captureOnboarding();
      ui.onboardingStep = number(target.dataset.step);
      renderOnboarding();
    }
    if (action === 'finish-onboarding') await finishOnboarding();
    if (action === 'load-example') await loadExample();
    if (action === 'add-setup-cost') {
      captureOnboarding();
      ui.onboardingDraft.fixedCosts.push({ id: uid(), name: '', amount: 0, essential: true, category: 'home' });
      renderOnboarding();
    }
    if (action === 'remove-setup-cost') {
      captureOnboarding();
      ui.onboardingDraft.fixedCosts = ui.onboardingDraft.fixedCosts.filter(cost => cost.id !== target.closest('.setup-cost-row').dataset.id);
      renderOnboarding();
    }
  });

  document.addEventListener('input', event => {
    const target = event.target;
    if (target.matches('.setup-cost-amount')) updateCostTotal();
    if (target.matches('.editor-cost-amount, .editor-cost-name, .editor-cost-essential, .editor-cost-category')) {
      captureProfileDraft();
      const total = ui.profileDraft.fixedCosts.reduce((sum, cost) => sum + cost.amount, 0);
      if ($('#editorCostTotal')) $('#editorCostTotal').textContent = money(total);
    }
    if (target.id === 'loanPrincipal' || target.id === 'loanMonths' || target.id === 'loanRate' || target.id === 'loanFees') updateLoan();
    if (target.id === 'raiseAmount' || target.id === 'raisePercent') updateRaise();
    if (['feeMonthly', 'feeYears', 'feeUpfront', 'feeAnnual', 'feeReturn'].includes(target.id)) updateFees();
    if (['convertAmount', 'convertCurrency', 'convertRate'].includes(target.id)) updateConverter();
  });
  document.addEventListener('change', async event => {
    const target = event.target;
    if (target.id === 'loanMonths' || target.id === 'feeYears' || target.id === 'convertCurrency') {
      if (target.id === 'loanMonths') updateLoan();
      if (target.id === 'feeYears') updateFees();
      if (target.id === 'convertCurrency') updateConverter();
    }
    if (target.id === 'reminderTime') {
      state.preferences.reminderTime = target.value;
      await persistNow();
    }
  });
  document.addEventListener('submit', event => {
    const formId = event.target.getAttribute('id');
    if (formId === 'expenseForm') saveExpense(event);
    if (formId === 'bufferForm') saveBuffer(event);
    if (formId === 'profileForm') saveProfile(event);
  });
  $('#confirmButton').addEventListener('click', () => {
    const action = confirmAction;
    confirmAction = null;
    $('#confirmDialog').close();
    if (action) action();
  });
  $('#confirmDialog').addEventListener('close', () => { confirmAction = null; });
  $('#importFile').addEventListener('change', event => importBackup(event.target.files[0]));
  $$('.dialog').forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }));
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener('online', () => { $('#offlineBanner').hidden = true; });
  window.addEventListener('offline', () => { $('#offlineBanner').hidden = false; });
  window.addEventListener('hashchange', () => {
    const view = location.hash.slice(1);
    if (VIEW_TITLES[view] && view !== ui.view) navigate(view);
  });

  async function init() {
    try {
      const saved = await Store.load();
      state = saved ? normalizeState(saved) : freshState();
      $('#loadingScreen').hidden = true;
      $('#app').hidden = false;
      $('#offlineBanner').hidden = navigator.onLine;
      if (state.setupComplete) {
        const initial = location.hash.slice(1);
        ui.view = VIEW_TITLES[initial] ? initial : 'home';
        history.replaceState(null, '', `#${ui.view}`);
        render();
        checkReminder();
        setInterval(checkReminder, 60000);
      } else startOnboarding('new');
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => undefined);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => undefined);
    } catch (error) {
      console.error(error);
      $('#loadingMessage').textContent = 'PulaPlan could not open secure browser storage. Use a recent browser on HTTPS or localhost, and allow site data.';
      $('.loading-screen .brand-mark').style.animation = 'none';
    }
  }

  init();
})();
