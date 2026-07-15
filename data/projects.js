export const projects = {
  bold: {
    index: '01', title: 'BOLD', subtitle: 'A Multi-Branch Retail Operating System', year: '2026', type: 'Full-Stack Engineering · Retail Technology · Desktop & Web',
    repository: 'https://github.com/OsamaIbrhim/bold_system',
    overview: 'An offline-first retail platform connecting point-of-sale, inventory, pricing, customers, reporting, and branch operations within one synchronized system.',
    challenge: 'Retail operations cannot stop when connectivity drops. The system needed to keep sales moving locally while preserving a reliable path back to centralized inventory, reporting, and management.',
    capabilities: ['Multi-branch operations', 'Offline-first point of sale', 'Inventory and stock movement', 'Role-based access', 'Sales and returns', 'Reporting and operational control'],
    stack: ['Next.js', 'NestJS', 'TypeScript', 'Prisma', 'Electron', 'Local-first storage'],
    system: ['POS Client', 'Local Queue', 'Sync Service', 'Backend API', 'Inventory', 'Admin Dashboard'],
    facts: [{label:'ROLE',value:'FULL-STACK'}, {label:'SURFACES',value:'WEB + DESKTOP'}, {label:'CORE',value:'OFFLINE-FIRST'}],
    interfaces: [
      { label:'01 / POINT OF SALE', title:'SELL WITHOUT WAITING', copy:'The transaction surface is designed around speed and local continuity, keeping the essential sale flow available when connectivity is unstable.' },
      { label:'02 / SYNCHRONIZATION', title:'LOCAL FIRST. CENTRAL NEXT.', copy:'Completed sales enter a controlled local queue and reconnect with centralized services when the network is available again.' },
      { label:'03 / OPERATIONS', title:'ONE VIEW ACROSS BRANCHES', copy:'The management surface connects sales, inventory, roles, transfers, and reporting into one operational picture.' }
    ],
    decisions: [
      { title:'Separate the selling surface from central availability', copy:'The POS remains useful during connectivity loss instead of treating the API as a permanent dependency for every cashier action.' },
      { title:'Model synchronization as a product workflow', copy:'Queued operations, reconciliation, and status feedback are visible system concerns rather than hidden implementation details.' },
      { title:'Keep operational roles explicit', copy:'Owner, branch, cashier, and warehouse responsibilities are separated so access follows the real retail structure.' }
    ],
    next: 'nook', theme: 'bold'
  },
  nook: {
    index: '02', title: 'NOOK', subtitle: 'A Full-Stack Commerce Platform', year: '2026', type: 'E-Commerce · Payments · Operations',
    repository: 'https://github.com/OsamaIbrhim/E-Commerce',
    overview: 'A complete commerce platform combining a responsive storefront, secure authentication, inventory control, payments, order management, and an operational admin dashboard.',
    challenge: 'The product needed one consistent flow from product discovery through checkout while keeping inventory, orders, customer sessions, and admin operations in sync.',
    capabilities: ['Storefront and catalog', 'JWT authentication', 'Cart and checkout', 'Stripe payments', 'Verified webhooks', 'Admin operations', 'Order history', 'Cloud image management'],
    stack: ['React', 'TypeScript', 'Redux Toolkit', 'Node.js', 'Express', 'MongoDB', 'Stripe', 'Cloudinary'],
    system: ['Storefront', 'Cart', 'Checkout', 'Payment Provider', 'Webhook', 'Orders', 'Inventory', 'Admin'],
    facts: [{label:'ROLE',value:'FULL-STACK'}, {label:'FLOW',value:'BROWSE → PAID'}, {label:'CORE',value:'COMMERCE OPS'}],
    interfaces: [
      { label:'01 / STOREFRONT', title:'DISCOVERY WITHOUT FRICTION', copy:'The catalog keeps product exploration clear, responsive, and connected to real inventory and category data.' },
      { label:'02 / CHECKOUT', title:'A SECURE PAYMENT HANDOFF', copy:'Checkout moves the order into Stripe while preserving a controlled server-side path for payment confirmation.' },
      { label:'03 / ADMIN', title:'THE CUSTOMER VIEW MEETS OPERATIONS', copy:'Products, media, stock, orders, and fulfillment state are managed from a dedicated operational surface.' }
    ],
    decisions: [
      { title:'Treat payment confirmation as a server event', copy:'Verified webhooks—not the browser return screen—control the final paid state and reduce trust in client-side signals.' },
      { title:'Use rotating refresh sessions', copy:'Short-lived access tokens and protected refresh cookies separate everyday API access from longer session continuity.' },
      { title:'Connect inventory changes to order state', copy:'Commerce operations stay coherent by treating payment, orders, and available stock as one connected flow.' }
    ],
    next: 'network-of-trust', theme: 'nook'
  },
  'network-of-trust': {
    index: '03', title: 'NETWORK OF TRUST', subtitle: 'A Decentralized Academic Verification System', year: '2026', type: 'System Architecture · Full-Stack · Smart Contracts',
    repository: 'https://github.com/OsamaIbrhim/Network-Of-Trust',
    overview: 'A multi-layer academic platform designed to manage identities, certificates, institutional records, and verifiable on-chain operations through interconnected contracts and web services.',
    challenge: 'Academic records pass through many roles and systems. The architecture needed a traceable verification layer while keeping user-facing operations accessible through familiar web interfaces.',
    capabilities: ['Identity management', 'Institution workflows', 'Certificate issuance', 'Record verification', 'Smart-contract integration', 'Backend read APIs', 'Admin dashboard'],
    stack: ['React', 'Vite', 'Node.js', 'Express', 'Solidity', 'Hardhat', 'Web3'],
    system: ['Institution', 'Identity', 'Record', 'Smart Contract', 'API', 'Verifier'],
    facts: [{label:'ROLE',value:'SYSTEM + FULL-STACK'}, {label:'LAYERS',value:'WEB + API + CHAIN'}, {label:'CORE',value:'VERIFICATION'}],
    interfaces: [
      { label:'01 / INSTITUTION', title:'ISSUE FROM AN AUTHORIZED SOURCE', copy:'Institution workflows connect identity, academic context, and certificate creation before a verifiable record is produced.' },
      { label:'02 / RECORD', title:'KEEP PROOF, NOT PRIVATE DATA', copy:'The verification layer works around hashed references and structured records rather than pushing sensitive profile data directly on-chain.' },
      { label:'03 / VERIFIER', title:'TURN COMPLEXITY INTO ONE ANSWER', copy:'The verification surface hides contract and API complexity behind a direct, readable result for an external checker.' }
    ],
    decisions: [
      { title:'Separate user workflows from contract mechanics', copy:'React interfaces and backend read services give each role a familiar product surface while contracts retain the verification rules.' },
      { title:'Keep storage responsibilities split', copy:'Private or changeable data remains off-chain while tamper-resistant references provide an auditable verification path.' },
      { title:'Treat ABI synchronization as part of deployment', copy:'Contract deployment, generated interfaces, and application consumers are connected so the web layers use the correct contract surface.' }
    ],
    next: 'lifeline', theme: 'trust'
  },
  lifeline: {
    index: '04', title: 'LIFELINE', subtitle: 'A Blood Donation Coordination Platform', year: '2025', type: 'Healthcare Platform · MERN · Social Impact',
    repository: 'https://github.com/OsamaIbrhim/Blood-Donation-Platform',
    overview: 'A full-stack platform designed to connect blood donors, requests, and donation coordination through an accessible and responsive digital experience.',
    challenge: 'Urgent requests need a simple path to eligible people. The product centers on reducing friction between the moment a request is created and the moment a suitable donor can respond.',
    capabilities: ['Donor and request flows', 'Authentication', 'Matching-oriented experience', 'Responsive frontend', 'API validation', 'Media handling', 'Real-time-ready communication'],
    stack: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Cloudinary', 'Socket.IO'],
    system: ['Request', 'Eligibility', 'Location', 'Donor', 'Contact', 'Status'],
    facts: [{label:'ROLE',value:'FULL-STACK'}, {label:'FLOW',value:'REQUEST → MATCH'}, {label:'CORE',value:'COORDINATION'}],
    interfaces: [
      { label:'01 / REQUEST', title:'MAKE URGENCY CLEAR', copy:'The request flow prioritizes the information needed to understand blood type, need, location, and current status.' },
      { label:'02 / MATCHING', title:'FIND THE RELEVANT RESPONSE', copy:'Donor context and request data are organized around coordination rather than an open-ended social feed.' },
      { label:'03 / STATUS', title:'KEEP BOTH SIDES INFORMED', copy:'A simple state path—from searching to matched to contacted—makes progress understandable during an urgent process.' }
    ],
    decisions: [
      { title:'Design around the request lifecycle', copy:'The product structure follows the real coordination journey rather than treating donors and requests as unrelated collections.' },
      { title:'Validate before data reaches the workflow', copy:'Route validation and server middleware keep incomplete or unsafe input from becoming part of an urgent request flow.' },
      { title:'Leave room for real-time communication', copy:'Socket.IO and a separated client/server structure prepare the product for status changes and timely coordination.' }
    ],
    next: 'bold', theme: 'lifeline'
  }
};
