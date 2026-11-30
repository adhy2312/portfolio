/**
 * ════════════════════════════════════════════════════════════════════
 *  BETA CHANNEL CANONICAL DATA STORE
 *  100% Authentic verified projects, trajectory, photography & agents
 * ════════════════════════════════════════════════════════════════════
 */

export const CREATOR_PROFILE = {
  name: 'Adhithya Mohan S',
  handle: 'adhy2312',
  title: 'Systems Engineer, Full-Stack Architect & Creative Technologist',
  tagline: 'An engineer who builds. A creator who observes. A builder who scales.',
  location: 'Trivandrum, Kerala, India',
  email: 'adhithyamohan2312@gmail.com',
  github: 'https://github.com/adhy2312',
  linkedin: 'https://www.linkedin.com/in/adhithya-mohan-s',
  instagram: 'https://www.instagram.com/zoomout_frames',
  stats: [
    { value: '300+', label: 'Members Led in ISTE' },
    { value: '10', label: 'Specialist AI Agents' },
    { value: '60+', label: 'System Competencies' },
    { value: '100%', label: 'Zero-Template Craft' }
  ]
};

export const IDENTITIES = [
  {
    number: '01',
    role: 'THE ENGINEER',
    title: 'Hardware, DSP & Embedded Systems',
    description:
      'Designing physical and algorithmic computing from the silicon up. Specialized in STM32 ARM microcontrollers, KiCad 8 PCB design, GNU Radio SDR, MATLAB Simulink/Simscape dynamic modeling, and digital signal processing.',
    tags: ['STM32 ARM', 'KiCad 8', 'GNU Radio SDR', 'DSP & RF', 'Simulink', 'Simscape'],
    color: '#06b6d4'
  },
  {
    number: '02',
    role: 'THE CREATOR',
    title: 'Photography & Visual Storytelling',
    description:
      'Observing human emotion and architectural textures through a lens. Directing campus media coverage as Media Secretary of the MBCET Senate, Lead Photographer at FRAMES, and lead designer for institutional workshops and publications.',
    tags: ['Street & Portrait Photography', 'Visual Hierarchy', 'Editorial Direction', 'Lightroom', 'Figma'],
    color: '#f59e0b'
  },
  {
    number: '03',
    role: 'THE BUILDER',
    title: 'Cognitive Software & Full-Stack Systems',
    description:
      'Constructing resilient distributed applications and sovereign intelligence engines. Creator of Mini-Adhy — an autonomous 10-agent cognitive monolith featuring real-time SSE streaming, W3C OpenTelemetry tracing, and rate-limited failover.',
    tags: ['React 19', 'Fastify Monolith', 'Next.js', 'W3C OpenTelemetry', 'Supabase', 'Serverless'],
    color: '#E65100'
  }
];

export const ENGINEERING_PROJECTS = [
  {
    id: 'mini-adhy-ai',
    number: '01',
    status: 'LIVE COGNITIVE MONOLITH',
    title: 'Mini-Adhy AI Cognitive System',
    tagline: 'Autonomous 10-Agent Monolith & Live Multimodal Companion',
    overview:
      'A sovereign dual-domain personal intelligence system. Coordinates a collective of 10 specialized agent roles (JARVIS, ULTRON, FRIDAY, EDITH, JOCASTA, etc.) through a fault-tolerant LLM failover cascade with real SSE streaming, W3C tracing, and cryptographic memory governance.',
    problem:
      'Standard LLM wrappers suffer from single-provider rate outages, cold latency spikes, hallucinatory memory mutation, and zero observability.',
    approach:
      'Engineered a Fastify TypeScript backend with a multi-provider gateway cascading through Gemini 3.8 Flash, Groq LPU (Llama 3.3 70B), and Hugging Face router, with local in-memory W3C distributed tracing and zero-hash client authentication.',
    technologies: ['Fastify', 'TypeScript', 'Gemini API', 'Groq LPU', 'Supabase', 'OpenTelemetry', 'React 19'],
    liveUrl: 'https://adhy.tech',
    githubUrl: 'https://github.com/adhy2312/portfolio',
    featured: true
  },
  {
    id: 'iste-mbcet-portal',
    number: '02',
    status: 'PRODUCTION DEPLOYED',
    title: 'ISTE MBCET Enterprise Portal',
    tagline: 'Apex Student Chapter Digital Hub & Membership Engine',
    overview:
      'A full-scale organizational portal serving 300+ engineering members. Powers membership onboarding, state technical convention registrations, event publishing, and an interactive internship launchpad.',
    problem:
      'Disjointed manual Google Forms and fragmented spreadsheets resulted in dropped registrations and chaotic communications during high-volume college events.',
    approach:
      'Designed an editorial web portal combining Next.js with Sanity headless CMS and Supabase PostgreSQL. Integrated GSAP micro-interactions and atomic role-based access for the executive committee.',
    technologies: ['Next.js', 'Sanity CMS', 'Supabase', 'GSAP', 'TailwindCSS'],
    liveUrl: 'https://istembcet-web.vercel.app/',
    githubUrl: 'https://github.com/adhy2312/ISTE-WEBSITE',
    featured: true
  },
  {
    id: 'odoo-kicad-sync',
    number: '03',
    status: 'HARDWARE WORKFLOW PIPELINE',
    title: 'Odoo - KiCad BOM Synchronization Daemon',
    tagline: 'Automated Electronics Manufacturing & ERP Bridge',
    overview:
      'A specialized Python integration pipeline that extracts component Bill of Materials (BOM) from KiCad schematic files and synchronizes them directly into an Odoo ERP inventory ledger.',
    problem:
      'Manual entry of electronic components (resistors, ICs, microcontrollers) from CAD tools into enterprise inventory is error-prone and causes critical supply chain delays.',
    approach:
      'Developed an automated parser using Python and Odoo XML-RPC APIs. Detects component value changes, validates footprint schemas, and creates purchase requisitions automatically on schematic export.',
    technologies: ['Python', 'KiCad 8', 'Odoo ERP', 'XML-RPC', 'PostgreSQL'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/Odoo-KiCad-Sync',
    featured: true
  },
  {
    id: 'smart-lighting-esp32',
    number: '04',
    status: 'EMBEDDED HARDWARE PROTOTYPE',
    title: 'Lumina Studio IoT Intelligent Lighting',
    tagline: 'Closed-Loop Environmental PWM Luminescence Engine',
    overview:
      'An ESP32-powered adaptive illumination controller designed for photographic workbenches. Dynamically monitors ambient lux levels and adjusts PWM drive signals in real time for flicker-free lighting.',
    problem:
      'Variable ambient light in hardware testing labs alters camera sensor exposure and creates eye fatigue during multi-hour soldering and inspection sessions.',
    approach:
      'Architected closed-loop PID control firmware in Embedded C/C++ running on ESP32 Dual Core. Integrated calibrated LDR light sensors, Bluetooth Low Energy parameters, and high-frequency PWM switching.',
    technologies: ['ESP32', 'Embedded C++', 'FreeRTOS', 'KiCad', 'PWM Sensors'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/lumina-studio',
    featured: true
  }
];

export const HOW_A_PROJECT_RUNS = [
  {
    number: '01',
    step: 'UNDERSTAND',
    headline: 'Ask first.',
    text: 'Deconstruct the problem down to thermodynamic and information-theoretic first principles. Identify the constraints, irreversible decisions, and edge failure modes before designing anything.'
  },
  {
    number: '02',
    step: 'DESIGN',
    headline: 'Draw it.',
    text: 'Architect bespoke visual hierarchy, circuit schematics, and UI systems. No generic pre-bought templates. Every typeface, component variant, and grid axis earns its right to exist.'
  },
  {
    number: '03',
    step: 'ENGINEER',
    headline: 'Build it.',
    text: 'Implement robust, type-safe, zero-bloat code. Keep security boundaries air-tight, ensure rate limits fail closed, and test real-world performance on constrained mobile hardware.'
  },
  {
    number: '04',
    step: 'EVOLVE',
    headline: 'Look after it.',
    text: 'Monitor distributed telemetry, inspect user interactions, audit latency, and continuously refine. A finished project is not abandoned; it is an enduring living system.'
  }
];

export const VERIFIED_EXPERIENCE = [
  {
    organization: 'MBCET Senate',
    role: 'Media Secretary',
    period: 'Oct 2026 – Present',
    type: 'Apex Governance',
    description:
      'Nominated and elected to the apex student governance body. Leads official institutional communications, campus press coverage, digital visual strategy, and represents student media at the highest administrative level.'
  },
  {
    organization: 'Finance Club MBCET',
    role: 'Co-Founder & Director of External Affairs',
    period: 'Oct 2026 – Present',
    type: 'Leadership & Industry',
    description:
      'Co-founded the Finance Club at MBCET. Builds industry corporate partnerships, spearheads financial literacy workshops, and forges institutional connections between student engineers and fintech ecosystems.'
  },
  {
    organization: 'ISTE SC MBCET',
    role: 'Chairperson & Former PR Head',
    period: 'Aug 2025 – Oct 2026',
    type: 'Technical Leadership',
    description:
      'Served as Chairperson directing 300+ student members. Spearheaded state-level technical conventions, hackathons, and governed the deployment of the official chapter web portal.'
  },
  {
    organization: 'FRAMES MBCET',
    role: 'Lead Photographer & Creative Curator',
    period: 'Aug 2025 – Present',
    type: 'Creative Direction',
    description:
      'Directs photography squads, conducts visual storytelling workshops, and curates high-resolution photographic documentation of major cultural and academic events.'
  },
  {
    organization: 'Socius Innovative Global Brains',
    role: 'Electronics & AI Engineering Intern',
    period: 'Jun 2026 – Jul 2026',
    type: 'Industry Internship',
    description:
      'Conducted technical research in AI-powered electronics manufacturing, automated quality verification, and embedded sensor integration.'
  }
];

export const CREATIVE_WORKS = [
  {
    id: 'frame-01',
    title: 'Urban Monolith & Shadow Geometry',
    category: 'Architecture / Street',
    camera: 'Leica M11',
    lens: '35mm Summicron-M f/2',
    specs: '1/1000s • f/2.8 • ISO 100',
    caption: 'High-contrast shadow geometry dissecting urban architectural planes at golden hour.',
    aspect: 'tall'
  },
  {
    id: 'frame-02',
    title: 'The Solitary Artisan',
    category: 'Documentary Portrait',
    camera: 'Canon EOS R',
    lens: '85mm f/1.4L USM',
    specs: '1/320s • f/1.4 • ISO 200',
    caption: 'Environmental portrait exploring human focus and deliberate manual craftsmanship in Kerala.',
    aspect: 'wide'
  },
  {
    id: 'frame-03',
    title: 'Night Street & Rain Diffusion',
    category: 'Atmospheric Street',
    camera: 'Leica M11',
    lens: '50mm Noctilux-M f/0.95',
    specs: '1/125s • f/1.2 • ISO 800',
    caption: 'Monsoon reflections and neon light diffusion across rain-slicked asphalt in Trivandrum.',
    aspect: 'square'
  },
  {
    id: 'frame-04',
    title: 'IEEE Workshop Visual Identity',
    category: 'Graphic Design & Typography',
    camera: 'Digital Vector',
    lens: 'Figma & Illustrator',
    specs: 'Grid-Locked Vector Canvas',
    caption: 'Brutal Swiss typographical event poster balancing mathematical grid lines and contrast.',
    aspect: 'tall'
  }
];
