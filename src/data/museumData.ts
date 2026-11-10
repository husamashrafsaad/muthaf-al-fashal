export type DecoGeometryType =
  | 'ouroboros-sunburst'
  | 'ziggurat-monolith'
  | 'fractured-pendulum'
  | 'eclipse-prism'
  | 'horizon-meridian'
  | 'tabula-rasa-grid'
  | 'metronome-vault'
  | 'bismuth-lattice';

export interface Wing {
  id: string;
  roman: string;
  code: string;
  name: string;
  subtitle: string;
}

export interface Exhibit {
  id: string;
  catalogNo: string;
  roman: string;
  wingId: string;
  wingName: string;
  title: string;
  subtitle: string;
  year: string;
  reflection: string;
  specs: {
    duration: string;
    expenditure: string;
    outcome: string;
  };
  geometry: DecoGeometryType;
  initialRespects: number;
}

export const WINGS: Wing[] = [
  {
    id: 'automata',
    roman: 'I',
    code: 'WING 01',
    name: 'Automata & Inference',
    subtitle: 'Synthetic reasoning models and premature abstractions.',
  },
  {
    id: 'architecture',
    roman: 'II',
    code: 'WING 02',
    name: 'Monumental Systems',
    subtitle: 'Distributed infrastructures built for audiences of one.',
  },
  {
    id: 'apparatus',
    roman: 'III',
    code: 'WING 03',
    name: 'Physical Apparatus',
    subtitle: 'Domestic objects burdened with network dependencies.',
  },
  {
    id: 'ventures',
    roman: 'IV',
    code: 'WING 04',
    name: 'Short-Lived Ventures',
    subtitle: 'Enterprises that mistook capital for necessity.',
  },
  {
    id: 'operations',
    roman: 'V',
    code: 'WING 05',
    name: 'Irreversible Operations',
    subtitle: 'Single commands that concluded years of quiet labor.',
  },
];

export const EXHIBITS: Exhibit[] = [
  {
    id: 'recursive-meridian',
    catalogNo: 'NO. 01',
    roman: 'I',
    wingId: 'operations',
    wingName: 'Irreversible Operations',
    title: 'The Recursive Billing Meridian',
    subtitle: 'Self-triggering cloud storage listener in an unbounded loop',
    year: '2024',
    reflection:
      'An automated archival worker wrote its own receipt back into the watched bucket it monitored. It operated at peak theoretical concurrency for four hours before anyone woke.',
    specs: {
      duration: '04H 12M',
      expenditure: '$12,410',
      outcome: '48.2M EMPTY FILES',
    },
    geometry: 'ouroboros-sunburst',
    initialRespects: 142,
  },
  {
    id: 'ziggurat-for-one',
    catalogNo: 'NO. 02',
    roman: 'II',
    wingId: 'architecture',
    wingName: 'Monumental Systems',
    title: 'Ziggurat for a Single Checklist',
    subtitle: 'Multi-region consensus cluster for personal daily errands',
    year: '2023',
    reflection:
      'Nine months were devoted to orchestrating zero-downtime failover across three continents. The interface for marking a task complete was never started.',
    specs: {
      duration: '38 WEEKS',
      expenditure: '$3,850',
      outcome: '1 ACTIVE USER',
    },
    geometry: 'ziggurat-monolith',
    initialRespects: 218,
  },
  {
    id: 'tethered-hearth',
    catalogNo: 'NO. 03',
    roman: 'III',
    wingId: 'apparatus',
    wingName: 'Physical Apparatus',
    title: 'The Tethered Heating Element',
    subtitle: 'Countertop appliance dependent on remote certificate authority',
    year: '2022',
    reflection:
      'Designed to calibrate thermal browning via cloud telemetry. When theauthentication server expired in November, the heating coils remained permanently cold.',
    specs: {
      duration: '30 MONTHS',
      expenditure: '$1.40M',
      outcome: 'DECOMMISSIONED',
    },
    geometry: 'fractured-pendulum',
    initialRespects: 184,
  },
  {
    id: 'gilded-preface',
    catalogNo: 'NO. 04',
    roman: 'IV',
    wingId: 'automata',
    wingName: 'Automata & Inference',
    title: 'The Thin Veneer',
    subtitle: 'Bespoke interface wrapping a single upstream system instruction',
    year: '2024',
    reflection:
      'Forty-three lines of request forwarding paired with nine months of typographic refinement. Rendered obsolete on a Tuesday afternoon by a native upstream toggle.',
    specs: {
      duration: '09 MONTHS',
      expenditure: '$420,000',
      outcome: 'SUPERSEDED',
    },
    geometry: 'eclipse-prism',
    initialRespects: 309,
  },
  {
    id: 'archipelago-index',
    catalogNo: 'NO. 05',
    roman: 'V',
    wingId: 'ventures',
    wingName: 'Short-Lived Ventures',
    title: 'The Fractional Archipelago',
    subtitle: 'On-demand reservation ledger for private maritime estates',
    year: '2023',
    reflection:
      'Built on the quiet assumption that owners of remote islands wished to share them by the hour. The booking engine processed zero transactions across eighteen months.',
    specs: {
      duration: '18 MONTHS',
      expenditure: '$850,000',
      outcome: '0 RESERVATIONS',
    },
    geometry: 'horizon-meridian',
    initialRespects: 96,
  },
  {
    id: 'tabula-rasa-1659',
    catalogNo: 'NO. 06',
    roman: 'VI',
    wingId: 'operations',
    wingName: 'Irreversible Operations',
    title: 'Tabula Rasa at 16:59',
    subtitle: 'Unqualified deletion statement executed on primary ledger',
    year: '2023',
    reflection:
      'Eighteen characters entered into a production terminal without a transaction block. Four years of accumulated records vanished in forty milliseconds.',
    specs: {
      duration: '0.04 SEC',
      expenditure: '$88,000',
      outcome: '2.84M ROWS LOST',
    },
    geometry: 'tabula-rasa-grid',
    initialRespects: 412,
  },
  {
    id: 'consensus-pendulum',
    catalogNo: 'NO. 07',
    roman: 'VII',
    wingId: 'apparatus',
    wingName: 'Physical Apparatus',
    title: 'The Consensus Dispenser',
    subtitle: 'Automated ration hopper gated by distributed ledger finality',
    year: '2022',
    reflection:
      'A mechanical stepper motor wired to wait for thirty-two network confirmations before releasing dry grain. Retired when transaction fees exceeded the cost of the meal.',
    specs: {
      duration: '11 MONTHS',
      expenditure: '$14,200',
      outcome: 'UNPLUGGED',
    },
    geometry: 'metronome-vault',
    initialRespects: 163,
  },
  {
    id: 'acoustic-vessel',
    catalogNo: 'NO. 08',
    roman: 'VIII',
    wingId: 'automata',
    wingName: 'Automata & Inference',
    title: 'Telemetry of the Table',
    subtitle: 'Instrumented dining utensil with embedded inertial sensors',
    year: '2024',
    reflection:
      'Engineered to classify dining cadence through miniature accelerometers inside a steel handle. Did not survive its first encounter with warm soapy water.',
    specs: {
      duration: '14 MONTHS',
      expenditure: '$650,000',
      outcome: 'SHORT-CIRCUITED',
    },
    geometry: 'bismuth-lattice',
    initialRespects: 127,
  },
];
