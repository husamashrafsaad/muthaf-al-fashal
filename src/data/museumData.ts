export interface Exhibit {
  id: string;
  wingId: string;
  title: string;
  subtitle: string;
  year: string;
  medium: string;
  artist: string;
  status: string;
  causeOfDeath: string;
  squandered: {
    funds: string;
    hours: string;
    dau: string;
    lifespan: string;
    coffeeCups: string;
  };
  curatorCritique: string;
  historicalPrecedent: string;
  crimeSceneLabel: string;
  crimeSceneSnippet: string;
  visualType: 'cloud-loop' | 'todo-k8s' | 'smart-toaster' | 'pet-blockchain' | 'ai-wrapper' | 'friday-deploy' | 'island-uber' | 'neural-fork';
  accentColor: string;
  initialTributes: number;
}

export interface Wing {
  id: string;
  name: string;
  latinMotto: string;
  description: string;
  accent: string;
  roomNumber: string;
}

export const WINGS: Wing[] = [
  {
    id: 'ai-wrappers',
    name: 'The Wing of Premature Artificial Intelligence',
    latinMotto: 'Omnis Caelo Wrapper Est',
    description: 'A tribute to multi-million dollar pitch decks built on 14 lines of OpenAI prompt orchestration and unwarranted hubris.',
    accent: '#38bdf8',
    roomNumber: 'Gallery I',
  },
  {
    id: 'side-projects',
    name: 'The Rotunda of Over-Engineered Side Projects',
    latinMotto: 'Kubernetes Pro Nihilo',
    description: 'Honoring straightforward CRUD applications elevated to 24 multi-region microservices, Event Sourcing, and zero active users.',
    accent: '#fbbf24',
    roomNumber: 'Gallery II',
  },
  {
    id: 'hardware-iot',
    name: 'The Salon of Hardware & IoT Follies',
    latinMotto: 'Ferrum Sine Ratio',
    description: 'Celebrating everyday household objects tragically cursed with Wi-Fi chips, companion subscriptions, and mandatory Bluetooth pairing.',
    accent: '#f87171',
    roomNumber: 'Gallery III',
  },
  {
    id: 'startups',
    name: 'The Crypt of Vanished Startups',
    latinMotto: 'Ars Longa, Runway Brevis',
    description: 'Preserving the memory of venture-backed dreams that evaporated before the Series A coffee was even cold.',
    accent: '#a855f7',
    roomNumber: 'Gallery IV',
  },
  {
    id: 'heroic-hacks',
    name: 'The Vault of Heroic Hacks & Friday Deploys',
    latinMotto: 'In Productionem Confidimus',
    description: 'Monuments to the fearless souls who ran unvetted SQL updates at 4:58 PM right before a three-day holiday weekend.',
    accent: '#34d399',
    roomNumber: 'Gallery V',
  },
];

export const EXHIBITS: Exhibit[] = [
  {
    id: 'infinite-cloud-loop',
    wingId: 'heroic-hacks',
    title: 'The $12,410 Infinite Cloud Loop',
    subtitle: 'A study in exponential billable invocation and recursive optimism',
    year: '2024',
    medium: 'AWS Lambda, SQS Dead-Letter Denial & CloudWatch Tears',
    artist: 'Lead Architect (Status: Currently Out of Office)',
    status: 'Catastrophic Masterpiece',
    causeOfDeath: 'A serverless function that listened to an S3 bucket, wrote to the same S3 bucket, and was blessed with unlimited auto-scaling.',
    squandered: {
      funds: '$12,410.88',
      hours: '340 engineering hours',
      dau: '0 (48.2M bot invocations)',
      lifespan: '4 hours, 12 minutes',
      coffeeCups: '42 cold espressos',
    },
    curatorCritique: 'Observe the sublime upward trajectory of the cost curve. Where pedestrian minds observe an unmitigated disaster, the true connoisseur perceives an ecstasy of raw throughput. For 252 fleeting minutes, this single student of architecture commanded more computational firepower than NASA did to reach the Moon.',
    historicalPrecedent: 'Direct heir to Prometheus stealing fire from the gods, except Prometheus did not get billed per gigabyte-second.',
    crimeSceneLabel: 'Autopsy of the CloudWatch Graph',
    crimeSceneSnippet: 'ERROR: Rate limit exceeded. Spawning 10,000 additional worker instances to process the backlog of error reports.',
    visualType: 'cloud-loop',
    accentColor: '#f97316',
    initialTributes: 412,
  },
  {
    id: 'k8s-todo-app',
    wingId: 'side-projects',
    title: 'The Distributed High-Availability Todo List',
    subtitle: 'Enterprise-grade task management for remembering to buy oat milk',
    year: '2023',
    medium: 'Rust, Apache Kafka, Istio Service Mesh, and 8 EKS Nodes',
    artist: 'Anonymous Full-Stack Perfectionist',
    status: 'Masterpiece of Over-Engineering',
    causeOfDeath: 'The creator spent 9 months setting up multi-cluster failover and forgot to ever implement the "Edit Task" button.',
    squandered: {
      funds: '$3,850 in cloud clusters',
      hours: '620 weekends',
      dau: '1 (creator running curl)',
      lifespan: '270 days without a single completed task',
      coffeeCups: '318 pour-overs',
    },
    curatorCritique: 'A breathtaking monument to avoidance. The artist did not want to clean their apartment or do their laundry, so they erected a monument of event-driven distributed consensus capable of handling 200,000 transactions per second for a grocery list of four items.',
    historicalPrecedent: 'The Great Wall of China, had it been built solely to guard an empty pickle jar.',
    crimeSceneLabel: 'Artifact: architecture-v3-final-FINAL.png',
    crimeSceneSnippet: 'helm install todo-backend --set replicaCount=18 --set redis.cluster.enabled=true --set kafka.partitions=64',
    visualType: 'todo-k8s',
    accentColor: '#eab308',
    initialTributes: 689,
  },
  {
    id: 'bluetooth-toaster',
    wingId: 'hardware-iot',
    title: 'The Smart Crust: OTA Subscription Toaster',
    subtitle: 'Golden-brown carbohydrate crisping with obligatory firmware updates',
    year: '2022',
    medium: 'Anodized Aluminum, ESP32, and Mandatory 2.4GHz Wi-Fi',
    artist: 'Former Silicon Valley Hardware Visionary',
    status: 'Hardware Relic',
    causeOfDeath: 'Refused to toast sourdough until user accepted updated Terms of Service via a crashing Flutter app on iOS 16.',
    squandered: {
      funds: '$1.4M Kickstarter Capital',
      hours: '2.5 years of tooling iterations',
      dau: '0 (98% bricked during daylight savings)',
      lifespan: '14 days post-shipment',
      coffeeCups: '850 cold brews',
    },
    curatorCritique: 'The audacity here is transcendent. Why simply enjoy warm toast when you can instead experience the existential dread of a device refusing heating-element activation because its SSL root certificates expired at 7:00 AM on a Monday morning?',
    historicalPrecedent: 'Pandora opening the forbidden box, only to find a 403 Forbidden payload.',
    crimeSceneLabel: 'Firmware Log Error 0x88F',
    crimeSceneSnippet: 'CRITICAL: Toasting suspended. Unable to sync bread browning preference with AWS us-east-1.',
    visualType: 'smart-toaster',
    accentColor: '#ef4444',
    initialTributes: 523,
  },
  {
    id: 'ai-prompt-wrapper-unicorn',
    wingId: 'ai-wrappers',
    title: 'Synthetica: The $50M Prompt Wrapper',
    subtitle: 'An artisanal wrapper around gpt-3.5-turbo with a gradient background',
    year: '2024',
    medium: 'Next.js 13, Stripe Checkout, and 1 System Prompt',
    artist: 'Two 22-Year-Old Ex-Consultants',
    status: 'Glorious Folly',
    causeOfDeath: 'OpenAI released the exact same capability as a free native checkbox 48 hours after their Seed round closed.',
    squandered: {
      funds: '$2.2M Seed Round (mostly spent on Miami billboards)',
      hours: '3 weeks of coding, 9 months of tweeting',
      dau: '12 free-tier trial churns',
      lifespan: '48 hours of enterprise relevance',
      coffeeCups: '210 oat milk cortados',
    },
    curatorCritique: 'The curation team admires the pristine economy of effort. 43 lines of TypeScript calling completions API, enveloped in a $12,000 custom web design featuring glowing purple glassmorphism. It captured the exact zeitgeist of modern technological hysteria.',
    historicalPrecedent: 'The Dutch Tulip Mania, but executed at 120 tokens per second.',
    crimeSceneLabel: 'Pitch Deck Slide 14: Moat',
    crimeSceneSnippet: '“Our moat is proprietary prompt engineering: We told the AI to think step-by-step and sound friendly.”',
    visualType: 'ai-wrapper',
    accentColor: '#38bdf8',
    initialTributes: 978,
  },
  {
    id: 'uber-for-private-islands',
    wingId: 'startups',
    title: 'Atoll: The On-Demand Archipelago',
    subtitle: 'Disrupting private island timeshares with blockchain tokenization',
    year: '2023',
    medium: 'Pitch Deck, Figma Prototyping, and Unshakable Confidence',
    artist: 'Founders Guild of South Beach',
    status: 'Sublime Misfire',
    causeOfDeath: 'Discovered that ultra-wealthy private island owners do not actually want strangers renting their cabanas for 45 minutes.',
    squandered: {
      funds: '$850k Angel Capital',
      hours: '18 months of yacht networking',
      dau: '0 (aside from the co-founders’ girlfriends)',
      lifespan: 'Duration of Miami Tech Week',
      coffeeCups: '400 espresso martinis',
    },
    curatorCritique: 'Notice how cleanly the hypothesis untethers from reality. A platform predicated entirely on the idea that fractional billionaire amenities could be booked with the casual ease of ordering late-night mozzarella sticks. Pure poetry of delusion.',
    historicalPrecedent: 'The legendary sunken city of Atlantis, but with an annual recurring subscription model.',
    crimeSceneLabel: 'Board Meeting Minutes (Excerpt)',
    crimeSceneSnippet: '“Q2 Key Metric: We have successfully secured a verbal maybe from a guy who once rented a jet ski in the Bahamas.”',
    visualType: 'island-uber',
    accentColor: '#c084fc',
    initialTributes: 341,
  },
  {
    id: 'friday-prod-drop',
    wingId: 'heroic-hacks',
    title: 'The Great Drop of 4:59 PM',
    subtitle: 'Wherein a single unindexed WHERE clause met the primary customer database',
    year: '2023',
    medium: 'psql cli, terminal courage, and zero transaction boundaries',
    artist: 'Junior Engineer with Sudo Access',
    status: 'Sacred Blunder',
    causeOfDeath: 'DELETE FROM users; followed by a cold, 10-second silence as the terminal printed DELETE 2,841,920.',
    squandered: {
      funds: '$88,000 in SLA penalties',
      hours: '72 consecutive hours of point-in-time recovery',
      dau: '0 for the entire holiday weekend',
      lifespan: 'Instantaneous',
      coffeeCups: '120 Red Bulls',
    },
    curatorCritique: 'The minimalist composition is breathtaking. With just eighteen characters, the artist erased four years of human transactional commerce. No baroque flourish, no warning dialog—just pure, uncompromising action.',
    historicalPrecedent: 'The Library of Alexandria, reenacted in PostgreSQL 14.',
    crimeSceneLabel: 'Terminal History Line 1842',
    crimeSceneSnippet: 'psql production_db -c "DELETE FROM users WHERE test_user = true;" -- oops forgot the WHERE clause in bash history recall',
    visualType: 'friday-deploy',
    accentColor: '#10b981',
    initialTributes: 1240,
  },
  {
    id: 'doge-pet-feeder',
    wingId: 'hardware-iot',
    title: 'BarkChain: Proof-of-Kibble Dispenser',
    subtitle: 'A pet feeder that only dispensed dry food when your canine verified a Solana transaction',
    year: '2022',
    medium: '3D Printed PLA, Stepper Motor, Raspberry Pi & Phantom Wallet',
    artist: 'DeFi Hobbyist & Very Hungry Golden Retriever',
    status: 'Heroic Misfire',
    causeOfDeath: 'During the 2022 crypto winter gas spike, feeding the dog cost $42 in network fees per biscuit.',
    squandered: {
      funds: '$14,200 in hardware revisions',
      hours: '400 hours of smart contract testing',
      dau: '1 very confused dog',
      lifespan: 'Until the dog chewed through the Ethernet cable',
      coffeeCups: '190 energy drinks',
    },
    curatorCritique: 'The synthesis of biological hunger and decentralized ledger consensus is nothing short of visionary. To watch a canine stare blankly at a blinking LED waiting for 32 validator confirmations before receiving breakfast is modern art in its purest form.',
    historicalPrecedent: 'Pavlov’s dog, had Pavlov insisted on quadratic funding and web3 governance.',
    crimeSceneLabel: 'Smart Contract Error Log',
    crimeSceneSnippet: 'TxReverted: Insufficient gas to dispense 30 grams of Purina Pro Plan.',
    visualType: 'pet-blockchain',
    accentColor: '#f59e0b',
    initialTributes: 604,
  },
  {
    id: 'neural-fork',
    wingId: 'ai-wrappers',
    title: 'The Sentiment-Aware Cutlery',
    subtitle: 'Vibrating forks that analyzed your chew velocity with local fine-tuned LLMs',
    year: '2024',
    medium: 'Stainless Steel, Accelerometers, Bluetooth LE, and PyTorch',
    artist: 'Bio-Hacking Collective of Zurich',
    status: 'Noble Catastrophe',
    causeOfDeath: 'The fork was strictly hand-wash only; an investor’s butler put it in the dishwasher, causing it to short-circuit and spark violently during dessert.',
    squandered: {
      funds: '$650k Pre-Seed Grant',
      hours: '14 months of dining room dataset labeling',
      dau: '8 (all co-founders and their immediate cousins)',
      lifespan: 'One dinner party',
      coffeeCups: '310 matcha lattes',
    },
    curatorCritique: 'Why consume carbohydrates without real-time linguistic sentiment analysis of each bite? A courageous exploration into whether utensils ought to judge your life choices.',
    historicalPrecedent: 'The French Court of Versailles introducing the 12-course etiquette protocol.',
    crimeSceneLabel: 'Post-Dishwasher Diagnostic',
    crimeSceneSnippet: 'ERROR: Water ingress detected in utensil motherboard. Fork is currently hallucinating roast chicken.',
    visualType: 'neural-fork',
    accentColor: '#06b6d4',
    initialTributes: 489,
  },
];
