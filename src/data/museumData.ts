export interface TimelineEvent {
  time: string;
  event: string;
  detail: string;
}

export interface Exhibit {
  id: string;
  number: string;
  wingId: string;
  wingTitle: string;
  title: string;
  subtitle: string;
  year: string;
  image: string;
  canvasPos: { x: number; y: number };
  metrics: {
    capital: string;
    duration: string;
    scale: string;
    outcome: string;
  };
  vision: {
    thesis: string;
    architecture: string;
    ambition: string;
  };
  collapse: {
    pointOfFailure: string;
    timeline: TimelineEvent[];
  };
  postMortem: {
    whatRemains: string;
    lesson: string;
    artifactTitle: string;
    artifactLog: string;
  };
  initialRespects: number;
}

export interface Wing {
  id: string;
  code: string;
  title: string;
  description: string;
}

export const WINGS: Wing[] = [
  {
    id: 'incidents',
    code: '01',
    title: 'Irreversible Operations',
    description: 'Automated loops and single commands that outpaced human intervention.',
  },
  {
    id: 'systems',
    code: '02',
    title: 'Monumental Infrastructure',
    description: 'Distributed architectures engineered far beyond the scale of their problem.',
  },
  {
    id: 'hardware',
    code: '03',
    title: 'Tethered Apparatus',
    description: 'Physical machines rendered inert by remote software dependencies.',
  },
  {
    id: 'automata',
    code: '04',
    title: 'Fragile Abstractions',
    description: 'Products built atop shifting foundations they did not control.',
  },
  {
    id: 'ventures',
    code: '05',
    title: 'Miscalculated Markets',
    description: 'Flawless execution applied to hypotheses with zero human demand.',
  },
];

export const EXHIBITS: Exhibit[] = [
  {
    id: 'recursive-meridian',
    number: '01',
    wingId: 'incidents',
    wingTitle: 'Irreversible Operations',
    title: 'The Recursive Billing Meridian',
    subtitle: 'An archival worker that wrote its own receipt into the bucket it watched',
    year: '2024',
    image: '/exhibits/cloud-loop.png',
    canvasPos: { x: 18, y: 24 },
    metrics: {
      capital: '$12,410.88',
      duration: '04h 12m',
      scale: '48.2M Invocations',
      outcome: 'Root IAM Revocation',
    },
    vision: {
      thesis:
        'Designed as a hands-off compliance pipeline: every document uploaded to the primary storage bucket would trigger an ephemeral worker to verify checksums and write a signed JSON audit receipt.',
      architecture:
        'Event-driven serverless functions with unthrottled concurrency, listening to wildcard object-creation events (`s3:ObjectCreated:*`) without suffix filtering.',
      ambition:
        'Zero-maintenance auditability capable of scaling elastically from ten documents a day to ten million.',
    },
    collapse: {
      pointOfFailure:
        'The audit receipt was written back into the root of the same watched bucket, triggering a new verification worker for every receipt generated.',
      timeline: [
        {
          time: '23:42 UTC',
          event: 'Seed Upload',
          detail: 'A single 14KB PDF test invoice is uploaded before the engineer closes their laptop.',
        },
        {
          time: '00:15 UTC',
          event: 'Exponential Cascade',
          detail: 'Each retry and audit log spawns two child invocations; concurrency hits region ceiling of 3,000 parallel workers.',
        },
        {
          time: '02:30 UTC',
          event: 'Telemetry Saturation',
          detail: 'Billing alerts fail to deliver because the notification queue shares the saturated account quota.',
        },
        {
          time: '03:54 UTC',
          event: 'Manual Severance',
          detail: 'Bucket policy is forcibly deleted from a mobile terminal after 48,290,112 empty receipts are written.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'A single frozen billing CSV totaling $12,410.88 and a 19-line Terraform rule enforcing separate source and destination buckets.',
      lesson:
        'Infinite elasticity without a hard circuit breaker converts minor logic omissions into financial accelerations.',
      artifactTitle: 's3-event-notification.json (Line 14)',
      artifactLog: `{
  "LambdaFunctionConfigurations": [{
    "Events": ["s3:ObjectCreated:*"],
    "Filter": { "Key": { "FilterRules": [] } },
    "DestinationBucket": "arn:aws:s3:::prod-ingest-vault" // SAME AS SOURCE
  }]
}`,
    },
    initialRespects: 342,
  },
  {
    id: 'ziggurat-for-one',
    number: '02',
    wingId: 'systems',
    wingTitle: 'Monumental Infrastructure',
    title: 'Cathedral for a Single Checklist',
    subtitle: 'Multi-region Kubernetes consensus cluster built for personal daily errands',
    year: '2023',
    image: '/exhibits/k8s-todo.png',
    canvasPos: { x: 52, y: 18 },
    metrics: {
      capital: '$3,850.00',
      duration: '38 Weeks',
      scale: '24 Microservices',
      outcome: '1 Unchecked Item',
    },
    vision: {
      thesis:
        'Existing personal task managers felt insufficiently resilient against regional cloud outages. The project aimed to build a personal errand tracker with five-nines availability and cryptographic event sourcing.',
      architecture:
        'Rust gRPC services deployed across three Kubernetes clusters with Apache Kafka event streaming, Istio mutual TLS, and distributed Raft consensus.',
      ambition:
        'Sub-millisecond task synchronization capable of surviving the simultaneous loss of two availability zones.',
    },
    collapse: {
      pointOfFailure:
        'Nine months were spent perfecting automated cross-region failover and observability dashboards; the frontend checkbox toggle was never implemented.',
      timeline: [
        {
          time: 'Month 01',
          event: 'The First Errand',
          detail: 'Project begins after a mobile notes app takes four seconds to sync a grocery list.',
        },
        {
          time: 'Month 04',
          event: 'Service Mesh Migration',
          detail: 'Monolith is split into 14 microservices to isolate task creation from tag assignment.',
        },
        {
          time: 'Month 07',
          event: 'Chaos Engineering',
          detail: 'Automated chaos monkeys are introduced to randomly terminate pods during simulated grocery trips.',
        },
        {
          time: 'Month 09',
          event: 'Quiet Abandonment',
          detail: 'Monthly cluster invoice reaches $430 while the sole database record remains a curl test payload.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'Forty-two Grafana dashboards monitoring zero user traffic and a single hardcoded database row reading "Buy oat milk".',
      lesson:
        'Infrastructure complexity is often a refuge from the vulnerability of shipping a finished product.',
      artifactTitle: 'kubectl get pods -n errand-mesh',
      artifactLog: `NAME                                  READY   STATUS    RESTARTS   AGE
errand-consensus-raft-0               2/2     Running   0          274d
errand-kafka-broker-us-east-1         2/2     Running   0          274d
errand-mutation-ingestor-7f98b        2/2     Running   0          274d
errand-ui-frontend                    0/1     Pending   0          274d`,
    },
    initialRespects: 519,
  },
  {
    id: 'tethered-hearth',
    number: '03',
    wingId: 'hardware',
    wingTitle: 'Tethered Apparatus',
    title: 'The Tethered Heating Element',
    subtitle: 'Countertop toaster rendered permanently cold by an expired SSL certificate',
    year: '2022',
    image: '/exhibits/smart-toaster.png',
    canvasPos: { x: 82, y: 27 },
    metrics: {
      capital: '$1,420,000',
      duration: '30 Months',
      scale: '4,200 Units Shipped',
      outcome: 'Bricked via TLS',
    },
    vision: {
      thesis:
        'A precision kitchen instrument that used computer vision and cloud-updated thermal profiles to toast artisan bread to exact moisture specifications.',
      architecture:
        'Custom anodized aluminum chassis housing dual infrared arrays, an embedded Linux module, and mandatory TLS handshake verification before coil ignition.',
      ambition:
        'To replace a century-old bimetallic strip with subscription-grade cloud thermal telemetry.',
    },
    collapse: {
      pointOfFailure:
        'The toaster firmware pinned a root SSL certificate with a hardcoded two-year validity window and required a successful cloud ping before energizing the nichrome heating wire.',
      timeline: [
        {
          time: 'Q1 2021',
          event: 'Crowdfunding Triumph',
          detail: 'Raises $1.42M from 6,100 backers promised "algorithmic Maillard perfection."',
        },
        {
          time: 'Q3 2022',
          event: 'First Batch Delivery',
          detail: 'Units ship after four supply-chain delays; initial firmware requires 400MB day-one patch.',
        },
        {
          time: 'Nov 14, 07:00',
          event: 'Certificate Expiry',
          detail: 'The pinned intermediate TLS certificate expires; OTA updater cannot connect to download a new cert.',
        },
        {
          time: 'Nov 15',
          event: 'Total Silence',
          detail: 'All 4,200 units refuse to engage heating coils, displaying Handshake Error 0x88F on their glass faceplates.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'Four thousand two hundred brushed-aluminum paperweights and an open-source hardware jumper guide for bypassing the motherboard.',
      lesson:
        'A physical tool that requires permission from a distant server to perform basic thermodynamics does not belong to its owner.',
      artifactTitle: 'thermal_controller.c (Line 218)',
      artifactLog: `if (tls_verify_cloud_profile(&session) != TLS_OK) {
  log_err("ERR_0x88F: Cloud telemetry unreachable. Aborting coil relay.");
  relay_set_state(COIL_PRIMARY, STATE_LOCKED_COLD);
  return -EPERM;
}`,
    },
    initialRespects: 428,
  },
  {
    id: 'thin-veneer',
    number: '04',
    wingId: 'automata',
    wingTitle: 'Fragile Abstractions',
    title: 'The Gilded Wrapper',
    subtitle: 'Nine months of bespoke interface design around a single upstream prompt',
    year: '2024',
    image: '/exhibits/thin-veneer.png',
    canvasPos: { x: 28, y: 56 },
    metrics: {
      capital: '$420,000',
      duration: '09 Months',
      scale: '43 Lines of Logic',
      outcome: 'Native Feature Toggle',
    },
    vision: {
      thesis:
        'An executive document synthesizer that transformed raw meeting transcripts into structured board memos with a single click.',
      architecture:
        'A meticulously art-directed web application wrapping a single third-party completion endpoint with a three-sentence system instruction.',
      ambition:
        'To capture enterprise workflow budgets through superior typography and onboarding polish.',
    },
    collapse: {
      pointOfFailure:
        'Forty-eight hours after the company finalized its seed financing, the upstream model provider released the exact same document synthesis feature natively for free.',
      timeline: [
        {
          time: 'Jan 2024',
          event: 'The Prototype',
          detail: 'Core API forwarding script is written in an afternoon; the next 36 weeks are spent refining animations.',
        },
        {
          time: 'Aug 2024',
          event: 'Seed Closing',
          detail: '$420,000 raised on the strength of a cinematic product launch video.',
        },
        {
          time: 'Oct 14, 10:00',
          event: 'Upstream Keynote',
          detail: 'At minute 18 of a livestreamed developer keynote, the foundation provider unveils native one-click board memos.',
        },
        {
          time: 'Oct 16',
          event: 'Mass Cancellation',
          detail: 'Trial conversion drops to 0.0%; remaining capital is returned to investors minus legal fees.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'A masterclass in CSS cubic-bezier transitions and a 43-line API route handler.',
      lesson:
        'When your entire technical moat fits inside a JSON string parameter, you are renting a feature roadmapped by your supplier.',
      artifactTitle: 'api/synthesize/route.ts',
      artifactLog: `const response = await upstream.chat.completions.create({
  model: "foundation-latest",
  messages: [
    { role: "system", content: "Format these notes as a clean board memo." },
    { role: "user", content: rawTranscript }
  ]
});`,
    },
    initialRespects: 615,
  },
  {
    id: 'fractional-archipelago',
    number: '05',
    wingId: 'ventures',
    wingTitle: 'Miscalculated Markets',
    title: 'The Fractional Archipelago',
    subtitle: 'On-demand hourly booking engine for private maritime estates',
    year: '2023',
    image: '/exhibits/archipelago.png',
    canvasPos: { x: 68, y: 54 },
    metrics: {
      capital: '$850,000',
      duration: '18 Months',
      scale: '0 Completed Bookings',
      outcome: 'Dissolved in Q4',
    },
    vision: {
      thesis:
        'Private islands sit unoccupied for 85% of the calendar year. The platform proposed unlocking idle ultra-luxury real estate through instant, ride-share-style hourly reservations.',
      architecture:
        'Real-time maritime routing engine, automated helipad slot scheduler, and smart-contract escrow for fractional afternoon stays.',
      ambition:
        'To make booking a private cay for ninety minutes as frictionless as hailing a town car.',
    },
    collapse: {
      pointOfFailure:
        'Individuals who purchase private islands do so specifically to prevent strangers from arriving on their dock for ninety-minute increments.',
      timeline: [
        {
          time: 'Q1 2022',
          event: 'Inception',
          detail: 'Conceived on a ferry; pitch deck models a $14B addressable market of "underutilized atolls."',
        },
        {
          time: 'Q3 2022',
          event: 'Platform Build',
          detail: 'Custom bathymetric map renderer and dynamic surge-pricing engine completed.',
        },
        {
          time: 'Q1 2023',
          event: 'Supply Outreach',
          detail: 'Out of 140 island proprietors contacted, 139 do not reply and 1 sends a cease-and-desist.',
        },
        {
          time: 'Q3 2023',
          event: 'Final Ledger',
          detail: 'Company winds down with zero supply-side listings and zero completed voyages.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'An extraordinarily accurate WebGL tide simulator and 400 embossed brass membership cards.',
      lesson:
        'Not every idle asset is an inefficient market waiting to be liquidated; sometimes scarcity is the entire product.',
      artifactTitle: 'supply_acquisition_report_q3.txt',
      artifactLog: `PROPRIETOR OUTREACH SUMMARY (2023)
Total Estates Contacted:       140
Onboarding Calls Completed:      0
Active Island Listings:          0
Primary Objection:             "That is why I bought an island."`,
    },
    initialRespects: 289,
  },
  {
    id: 'tabula-rasa-1659',
    number: '06',
    wingId: 'incidents',
    wingTitle: 'Irreversible Operations',
    title: 'Tabula Rasa at 16:59',
    subtitle: 'Eighteen characters entered into a live production console without a WHERE clause',
    year: '2023',
    image: '/exhibits/tabula-rasa.png',
    canvasPos: { x: 22, y: 80 },
    metrics: {
      capital: '$88,000 SLA',
      duration: '0.04 Seconds',
      scale: '2,841,920 Rows',
      outcome: '72h Cold Restore',
    },
    vision: {
      thesis:
        'A routine Friday afternoon cleanup intended to purgetwelve staging test accounts before a scheduled holiday code freeze.',
      architecture:
        'Direct superuser SSH tunnel into the primary relational database node, shared terminal history buffer, and autocommit enabled by default.',
      ambition:
        'A clean customer table before 5:00 PM.',
    },
    collapse: {
      pointOfFailure:
        'A multi-line SQL paste truncated at the newline before the `WHERE` clause, immediately executing an unqualified table deletion across the primary ledger.',
      timeline: [
        {
          time: '16:58:10',
          event: 'Tunnel Opened',
          detail: 'Engineer connects to primary database instance to remove 12 synthetic QA rows.',
        },
        {
          time: '16:59:02',
          event: 'Clipboard Truncation',
          detail: 'First line (`DELETE FROM accounts;`) executes before the second line (`WHERE is_test = true`) is pasted.',
        },
        {
          time: '16:59:02.04',
          event: 'Instantaneous Void',
          detail: 'Console returns `DELETE 2841920` in 40 milliseconds; WAL replication propagates deletion to read replicas.',
        },
        {
          time: '17:04:00',
          event: 'Backup Discovery',
          detail: 'Team discovers automated nightly snapshots had been silently failing for 19 days due to disk quota.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'A 72-hour forensic reconstruction script that stitched records back together from Stripe webhooks and Nginx access logs.',
      lesson:
        'An untested backup is a comforting fiction; direct production shell access on a Friday afternoon is a liturgical test of fate.',
      artifactTitle: '.psql_history (Lines 841–843)',
      artifactLog: `SELECT count(*) FROM accounts WHERE is_test = true;
DELETE FROM accounts;
\\q`,
    },
    initialRespects: 784,
  },
  {
    id: 'consensus-hopper',
    number: '07',
    wingId: 'hardware',
    wingTitle: 'Tethered Apparatus',
    title: 'The Consensus Ration Hopper',
    subtitle: 'Automated pet feeder gated by distributed cryptographic finality',
    year: '2022',
    image: '/exhibits/consensus-hopper.png',
    canvasPos: { x: 50, y: 78 },
    metrics: {
      capital: '$14,200',
      duration: '11 Months',
      scale: '32 Confirmations',
      outcome: 'Cable Chewed Through',
    },
    vision: {
      thesis:
        'An exploration of autonomous physical-world smart contracts: a mechanized ration dispenser that released dry kibble only after an on-chain transaction reached finality.',
      architecture:
        'CNC-machined brass hopper, NEMA-17 stepper auger, Raspberry Pi RPC listener, and an automated wallet signing routine.',
      ambition:
        'To prove that decentralized consensus could govern everyday domestic hardware.',
    },
    collapse: {
      pointOfFailure:
        'During a network congestion spike, transaction gas fees rose to $42 per meal while block confirmation latency left a very hungry retriever staring at a blinking status LED for forty minutes.',
      timeline: [
        {
          time: 'Month 02',
          event: 'Mechanical Assembly',
          detail: 'Brass auger calibrated to dispense 35g of dry food per verified block hash.',
        },
        {
          time: 'Month 06',
          event: 'Mainnet Cutover',
          detail: 'Feeder migrated from local testnet to public mainnet for "authentic trustlessness."',
        },
        {
          time: 'Month 09',
          event: 'NFT Mint Congestion',
          detail: 'Unrelated network congestion spikes priority fees to $42.10 for a $0.30 portion of kibble.',
        },
        {
          time: 'Month 11',
          event: 'Hardware Override',
          detail: 'The retriever tips the chassis over and chews through the Category-6 Ethernet cord.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'A gleaming brass hopper now operated by a manual wooden pull-pin.',
      lesson:
        'Biological hunger operates on a synchronous clock that does not respect mempool congestion.',
      artifactTitle: 'dispenser_daemon.log',
      artifactLog: `[07:00:01] INFO  Breakfast trigger initiated (35g ration)
[07:14:22] WARN  Tx 0x9fa2...881b pending in mempool (gas price too low)
[07:38:50] ERROR RPC timeout waiting for 32 confirmations
[07:39:12] CRIT  Accelerometer alert: chassis tilt > 85 deg (physical breach)`,
    },
    initialRespects: 391,
  },
  {
    id: 'telemetry-fork',
    number: '08',
    wingId: 'automata',
    wingTitle: 'Fragile Abstractions',
    title: 'Telemetry of the Table',
    subtitle: 'Sensor-laden dining utensil that did not survive its first dishwasher cycle',
    year: '2024',
    image: '/exhibits/telemetry-fork.png',
    canvasPos: { x: 80, y: 76 },
    metrics: {
      capital: '$650,000',
      duration: '14 Months',
      scale: '9-Axis IMU + BLE',
      outcome: 'Short-Circuited',
    },
    vision: {
      thesis:
        'A biometric dining instrument engineered to measure bite velocity, wrist angle, and dining cadence in real time using embedded inertial sensors.',
      architecture:
        'Hollowed surgical stainless-steel handle containing a 9-axis accelerometer, Bluetooth Low Energy transceiver, haptic motor, and lithium micro-cell.',
      ambition:
        'To bring continuous quantitative telemetry to the dinner table.',
    },
    collapse: {
      pointOfFailure:
        'Despite fourteen months of machine-learning training on fork trajectories, the resin seal expanded at 65°C inside a standard domestic dishwasher, flooding the PCB during its first investor dinner.',
      timeline: [
        {
          time: 'Month 03',
          event: 'Dataset Collection',
          detail: 'Founders record 18,000 hours of annotated fork-to-mouth trajectories.',
        },
        {
          time: 'Month 10',
          event: 'Miniaturization',
          detail: 'Custom rigid-flex PCB squeezed into a 9mm stainless-steel handle cavity.',
        },
        {
          time: 'Month 14, 20:30',
          event: 'The Investor Dinner',
          detail: 'Eight prototype forks perform flawlessly through the first two courses.',
        },
        {
          time: 'Month 14, 22:15',
          event: 'The Rinse Cycle',
          detail: 'Catering staff load all eight prototypes into a commercial high-temp dishwasher; thermal expansion cracks every seal.',
        },
      ],
    },
    postMortem: {
      whatRemains:
        'A 140GB labeled dataset of human chewing cadence and eight fused stainless-steel forks.',
      lesson:
        'Any object shaped like a fork will eventually be treated like a fork.',
      artifactTitle: 'ble_telemetry_stream.log',
      artifactLog: `22:14:02 [FORK_03] pitch=+14.2° roll=-3.1° class="PASTA_TWIRL" (conf=0.98)
22:16:40 [FORK_03] temp=68.4°C humidity=100% class="UNKNOWN_VORTEX"
22:16:44 [FORK_03] BATT_SHORT_CIRCUIT_FAULT // SIGNAL LOST`,
    },
    initialRespects: 312,
  },
];
