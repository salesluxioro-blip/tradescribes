/* ==========================================================================
   TRADESCRIBES — CENTRAL EDITABLE SITE CONFIGURATION
   Edit all proof stats, testimonials, founder info, demo media, pricing,
   tracking IDs, and trade landing pages from this single file.
   ========================================================================== */
window.TRADESCRIBES_CONFIG = {
  brand: {
    name: "TradeScribes",
    tagline: "Voice invoicing for plumbers, electricians, HVAC and contractors.",
    domain: "https://www.tradescribes.com",
    email: "hello@tradescribes.com",
    companyName: "TradeScribes",
    // TODO: Add your real city & province (e.g. "Surrey, BC" or "Toronto, ON").
    // When blank, the footer shows "Canada" instead.
    cityProvince: "",
    country: "Canada",
    lastLegalUpdate: "December 18, 2026"
  },

  /* 1. VERIFIED PROOF NUMBERS
     IMPORTANT: Leave any metric as null until you have real, verifiable data.
     Nothing renders on the live site for null values — zero fabricated stats. */
  proof: {
    rating: null,          // TODO: e.g. 4.9 (only when verified on Google/App Store)
    reviewCount: null,     // TODO: e.g. 28 (real review count)
    reviewSourceUrl: null, // TODO: link to your real Google Business Profile reviews
    contractorCount: null, // TODO: e.g. 120 (real active accounts)
    quotesSent: null,      // TODO: e.g. 1450 (real documents generated)
    payoutSpeedup: null,   // TODO: e.g. "2x faster" (only if measured)
    quoteWinLift: null     // TODO: e.g. "+20%" (only if measured)
  },

  /* 2. REAL CONTRACTOR TESTIMONIALS
     Leave this array empty [] until you have real customer quotes.
     When empty, both the testimonials section and the above-pricing proof strip stay hidden.
     Uncomment and replace the 3 TODO templates below once you collect real feedback. */
  testimonials: [
    /*
    // TODO 1: Replace with real customer testimonial
    {
      photo: "/images/testimonial-1.webp", // optional
      fullName: "First Last",
      businessName: "Company Name",
      city: "City, Province/State",
      trade: "Plumbing",
      quote: "Real quote in the customer's own words.",
      mediaUrl: "" // optional YouTube/Loom/MP4/MP3 link
    },
    // TODO 2: Replace with real customer testimonial
    {
      photo: "/images/testimonial-2.webp",
      fullName: "First Last",
      businessName: "Company Name",
      city: "City, Province/State",
      trade: "Electrical",
      quote: "Real quote in the customer's own words.",
      mediaUrl: ""
    },
    // TODO 3: Replace with real customer testimonial
    {
      photo: "/images/testimonial-3.webp",
      fullName: "First Last",
      businessName: "Company Name",
      city: "City, Province/State",
      trade: "HVAC",
      quote: "Real quote in the customer's own words.",
      mediaUrl: ""
    }
    */
  ],

  /* 3. FOUNDER SECTION
     Any blank field (photo, phone, whatsapp, city) hides gracefully. */
  founder: {
    // TODO: Add your real name, city/province, photo path, and direct WhatsApp/phone.
    name: "",
    role: "Founder, TradeScribes",
    city: "",
    photo: "", // TODO: e.g. "/images/founder.webp"
    headline: "Built by a Canadian founder for hands-on trade pros.",
    story:
      "TradeScribes started with one simple goal: help skilled plumbers, electricians, HVAC technicians, roofers, and general contractors spend their evenings with family instead of typing quotes and chasing invoices at 10 PM. Join our early contractor program—every message comes straight to my inbox.",
    email: "hello@tradescribes.com",
    phone: "",    // TODO: e.g. "+1 (604) 555-0199"
    whatsapp: ""  // TODO: e.g. "https://wa.me/16045550199"
  },

  /* 4. REAL PRODUCT DEMO VIDEO (MP4, YouTube, or Loom URL)
     If url is empty "", a clean "Watch demo" placeholder card renders instead of broken UI. */
  demoVideo: {
    url: "/media/tradescribes-demo.mp4", // TODO: Or paste a YouTube / Loom embed URL
    poster: "/images/demo-poster.webp",
    duration: "0:52",
    title: "Watch TradeScribes turn a voice note into a sent invoice in under a minute",
    caption: "Recorded inside the live TradeScribes app—no fake animations."
  },

  /* 5. "SEE THE REAL APP" SCREENSHOT CAROUSEL
     Set to [] to hide the section cleanly. */
  appScreenshots: [
    {
      src: "/images/app-voice-quote.webp",
      alt: "TradeScribes live Voice-to-Invoice builder turning spoken notes into line items",
      title: "Speak or type the job",
      caption: "AI turns rough job notes into itemized labor, materials, and taxes."
    },
    {
      src: "/images/app-invoice-preview.webp",
      alt: "TradeScribes branded PDF invoice preview with Stripe payment option",
      title: "Review, edit & send",
      caption: "Check every quantity and dollar amount before sending via Email, SMS, or PDF."
    },
    {
      src: "/images/app-dashboard.webp",
      alt: "TradeScribes live invoice and client CRM tracker",
      title: "Track quotes & payments",
      caption: "Keep every client, quote, contract, and invoice status organized in one place."
    }
  ],

  /* 6. PRICING & TRIAL OFFER (DO NOT MODIFY LIVE STRIPE PRICE IDs OR VALUES) */
  pricing: {
    trialDays: 7,
    // Email-only 7-day free trial: NO credit card required upfront; card required after Day 7 via Stripe.
    cardRequired: false,
    cardNoteRequired: "Card required, cancel anytime",
    cardNoteNoCard: "No credit card required · Card only needed after 7 days",
    trialStartEndpoint: "/stripe/trial/start",
    promoCode: "LAUNCH30",
    discountPercent: 30,
    annualSavePercent: 20,
    moneyBackDays: 30,
    apiBase: "https://tradescribes-backend-production.up.railway.app/api",
    currencies: {
      USD: { code: "USD", symbol: "$" },
      CAD: { code: "CAD", symbol: "$" },
      GBP: { code: "GBP", symbol: "£" }
    },
    plans: {
      starter: {
        id: "starter",
        name: "Starter",
        fullName: "Starter Plan",
        desc: "Solo contractors getting started with mobile quoting and invoicing.",
        popular: false,
        listMonthly: 7.14,
        monthly: 5.0,
        listAnnual: 5.0,
        annual: 4.0,
        stripeUrl: "https://buy.stripe.com/aFa14n4WTczMauq1Sg8N201?prefilled_promo_code=LAUNCH30",
        features: [
          "10 AI documents / month",
          "Quotes, invoices, emails & contracts",
          "Voice input + GST/HST & US sales tax",
          "Google review replies & Basic CRM"
        ]
      },
      professional: {
        id: "professional",
        name: "Professional",
        fullName: "Professional Plan",
        desc: "Active contractors sending quotes, invoices, and contracts weekly.",
        popular: true,
        listMonthly: 14.29,
        monthly: 10.0,
        listAnnual: 10.0,
        annual: 8.0,
        stripeUrl: "https://buy.stripe.com/8x2cN5ext0R4gSOcwU8N202?prefilled_promo_code=LAUNCH30",
        features: [
          "Unlimited AI voice quotes & invoices",
          "Unlimited CRM clients & job history",
          "E-sign contracts & Stripe payment links",
          "SMS, WhatsApp, Email, PDF & priority support"
        ]
      },
      business: {
        id: "business",
        name: "Business / Team",
        fullName: "Business / Team Plan",
        desc: "Growing trade companies managing multiple trucks and crews.",
        popular: false,
        listMonthly: 35.71,
        monthly: 25.0,
        listAnnual: 25.0,
        annual: 20.0,
        stripeUrl: "https://buy.stripe.com/8x214n3SP1V89qm40o8N203?prefilled_promo_code=LAUNCH30",
        features: [
          "Everything in Professional",
          "Up to 5 team members & field techs",
          "Shared CRM & crew dispatch calendar",
          "Dedicated onboarding assistance"
        ]
      }
    }
  },

  /* 7. COMPETITOR COMPARISON TABLE
     TODO: Verify current competitor pricing and feature availability before publishing. */
  comparison: {
    disclaimer:
      "Comparison reflects publicly listed starter plans and typical workflows as of late 2026. Verify current competitor pricing directly on their websites.",
    rows: [
      {
        feature: "Voice-to-Invoice from Truck",
        tradescribes: "Built-in (speak parts, labor & tax)",
        paper: "Manual typing / handwriting",
        typical: "Usually manual form entry"
      },
      {
        feature: "Time to Send First Quote",
        tradescribes: "Under 60 seconds after speaking",
        paper: "15–30 minutes at night",
        typical: "5–10 minutes per estimate"
      },
      {
        feature: "Starting Price (with LAUNCH30)",
        tradescribes: "$5/mo Starter · $10/mo Pro",
        paper: "Free (costs hours/week)",
        typical: "Often $29–$69+/mo"
      },
      {
        feature: "Setup Time",
        tradescribes: "Under 5 minutes in any browser",
        paper: "Custom templates needed",
        typical: "Hours of onboarding & setup"
      },
      {
        feature: "Contracts & Mobile E-Sign",
        tradescribes: "Included on all plans",
        paper: "Print, scan, or separate tool",
        typical: "Often higher-tier add-on"
      },
      {
        feature: "Online Stripe Payment Links",
        tradescribes: "One-tap card & Apple Pay",
        paper: "Checks or manual bank transfer",
        typical: "Available (fees vary)"
      }
    ]
  },

  /* 8. SECONDARY LEAD CAPTURE FORM */
  leadCapture: {
    endpoint: "https://tradescribes-backend-production.up.railway.app/api/leads",
    heading: "Not ready for a trial yet?",
    subheading: "Get a free trade invoice template and a 60-second demo link sent straight to your inbox or phone.",
    buttonLabel: "Send My Free Template & Demo"
  },

  /* 9. TRACKING & COOKIE CONSENT */
  tracking: {
    // TODO: Verify your Meta Pixel ID in Meta Events Manager.
    metaPixelId: "2448286918930644",
    showConsentBanner: true
  },

  /* 9B. FLOATING TOOLS BACKGROUND (Hero & Demo Video sections only)
     Set enabled: false to turn the entire floating background effect off. */
  floatingTools: {
    enabled: true
  },

  /* 10. TRADE-SPECIFIC LANDING PAGE CONFIGS (/plumbers, /electricians, /hvac, /roofers, /contractors) */
  trades: {
    plumbers: {
      slug: "plumbers",
      label: "Plumbers & Heating Pros",
      metaTitle: "Voice Invoicing for Plumbers | TradeScribes",
      metaDescription: "Turn a 20-second truck voice note into an itemized plumbing quote, contract, and Stripe invoice with GST/HST or US sales tax. 7-day free trial.",
      h1: "Voice Invoicing for Plumbers. Send the Quote Before Leaving the Driveway.",
      subheadline: "Speak the water heater swap, copper fittings, and labor hours from your service van—TradeScribes builds a clean itemized PDF invoice and Stripe payment link.",
      image: "/images/trade-plumber-720w.webp",
      image420: "/images/trade-plumber-420w.webp",
      imageAlt: "Plumbing contractor kneeling beside service van with copper pipes and pipe wrench",
      presetKey: "plumbing",
      example: {
        jobLabel: "Example Job Note · Plumbing",
        duration: "0:14",
        transcript: "Replaced 50-gallon hot water tank for Mike, 3 hours labor plus copper fittings and shut-off valve. Apply standard tax.",
        docNum: "EX-1042",
        title: "Hot Water Tank Replacement (Example)",
        client: "Mike Henderson (Example Client)",
        items: [
          { n: "50-Gal Commercial Hot Water Tank", s: "Supply & haul-away of old unit", a: 795 },
          { n: "Licensed Plumbing Labor", s: "3.0 hrs × $130.00/hr", a: 390 },
          { n: "Copper Fittings, Valves & Solder", s: "3/4\" ball valve, flex lines, unions", a: 135 }
        ]
      },
      extraFaqs: [
        {
          q: "Does TradeScribes recognize plumbing parts like PEX, ProPress, and sump pumps?",
          a: "Yes. Speak natural trade terms like 3/4-inch ball valves, PEX-A manifolds, wax rings, and tankless flushes—you can always review and edit every line item before sending."
        },
        {
          q: "Can I quote emergency call-out fees and after-hours rates?",
          a: "Yes. Just mention your emergency dispatch fee or overtime rate in your voice note and TradeScribes adds it as its own itemized line."
        }
      ]
    },
    electricians: {
      slug: "electricians",
      label: "Electricians",
      metaTitle: "Voice Invoicing for Electricians | TradeScribes",
      metaDescription: "Itemize 200A panel upgrades, EV chargers, wire, and labor from a 20-second voice note. Send electrical quotes, contracts, and Stripe invoices fast.",
      h1: "Voice Invoicing for Electricians. Itemize Panels, Wire & Labor in Seconds.",
      subheadline: "Stop typing up panel upgrades and service calls at 10 PM. Speak the breakers, copper wire, permit fees, and hours—review and send a clean PDF from the truck.",
      image: "/images/trade-electrician-720w.webp",
      image420: "/images/trade-electrician-420w.webp",
      imageAlt: "Licensed electrician in hard hat inspecting breaker panel with pliers",
      presetKey: "electrical",
      example: {
        jobLabel: "Example Job Note · Electrical",
        duration: "0:16",
        transcript: "Upgraded 200-amp main breaker panel for Sarah Patel, 6 hours master electrician labor plus grounding rod and permit.",
        docNum: "EX-1089",
        title: "200A Main Service Panel Upgrade (Example)",
        client: "Sarah Patel (Example Client)",
        items: [
          { n: "200A Copper Bus Panel & Breakers", s: "40-circuit load center + AFCI/GFCI", a: 1180 },
          { n: "Master Electrician Labor", s: "6.0 hrs × $145.00/hr", a: 870 },
          { n: "Grounding System & Permit", s: "Ground rods, #6 copper, inspection", a: 350 }
        ]
      },
      extraFaqs: [
        {
          q: "Does TradeScribes understand electrical terms like AFCI/GFCI, Romex, and EMT conduit?",
          a: "Yes. Speak your exact materials—breakers, subpanels, EV charger circuits, pot lights, and inspection permits—then review and tweak quantities before sending."
        },
        {
          q: "Can homeowners e-sign a scope-of-work contract before I pull the permit?",
          a: "Yes. Turn any electrical estimate into a clean scope-of-work contract with deposit terms that your client signs on their phone."
        }
      ]
    },
    hvac: {
      slug: "hvac",
      label: "HVAC & Mechanical Techs",
      metaTitle: "Voice Invoicing for HVAC Technicians | TradeScribes",
      metaDescription: "Send AC diagnostics, heat pump quotes, and furnace repair invoices from a 20-second voice note. Built for solo HVAC techs and crews.",
      h1: "Voice Invoicing for HVAC Techs. Quote Condensers & Repairs Right On Site.",
      subheadline: "Speak refrigerant, blower motors, capacitors, and diagnostic hours right beside the unit—send an itemized invoice with a Stripe payment link before you pack up.",
      image: "/images/trade-hvac-720w.webp",
      image420: "/images/trade-hvac-420w.webp",
      imageAlt: "HVAC technician checking outdoor AC condenser with manifold pressure gauges",
      presetKey: "hvac",
      example: {
        jobLabel: "Example Job Note · HVAC",
        duration: "0:12",
        transcript: "Replaced faulty AC capacitor and blower motor for David Brooks, 2.5 hours diagnostic and install plus 2 lbs refrigerant.",
        docNum: "EX-1104",
        title: "AC Blower Motor & Capacitor Repair (Example)",
        client: "David Brooks (Example Client)",
        items: [
          { n: "ECM Blower Motor & Dual Capacitor", s: "OEM replacement parts + mount", a: 540 },
          { n: "HVAC Tech Diagnostic & Install", s: "2.5 hrs × $135.00/hr", a: 337.5 },
          { n: "R-410A Refrigerant Top-Up", s: "2.0 lbs + full pressure test", a: 182.5 }
        ]
      },
      extraFaqs: [
        {
          q: "Does voice capture work when a rooftop unit or compressor is running?",
          a: "Yes, TradeScribes handles normal jobsite and truck-cab noise well, and you always get a quick editable screen to double-check part numbers and prices."
        },
        {
          q: "Can I create seasonal maintenance quotes and multi-option installs?",
          a: "Yes. Speak maintenance visits, coil cleanings, or full furnace/AC replacements and save repeat customers directly inside your built-in CRM."
        }
      ]
    },
    roofers: {
      slug: "roofers",
      label: "Roofing Contractors",
      metaTitle: "Voice Invoicing for Roofers | TradeScribes",
      metaDescription: "Turn roof inspection notes into itemized shingle quotes, tear-off contracts, and Stripe deposit invoices in seconds. 7-day free trial.",
      h1: "Voice Invoicing for Roofers. Quote Shingles, Tear-Offs & Deposits Fast.",
      subheadline: "Finish the roof inspection, speak the squares, underlayment, flashing, and disposal—and hand the homeowner a clear PDF quote and e-sign contract while you're still on site.",
      image: "/images/trade-roofer-720w.webp",
      image420: "/images/trade-roofer-420w.webp",
      imageAlt: "Roofing contractor installing architectural shingles with nail gun",
      presetKey: "roofing",
      example: {
        jobLabel: "Example Job Note · Roofing",
        duration: "0:15",
        transcript: "Architectural shingle roof replacement for Brian Lee, 24 squares tear-off and install, synthetic underlayment, ridge vents, and bin disposal.",
        docNum: "EX-1128",
        title: "Architectural Shingle Roof Replacement (Example)",
        client: "Brian Lee (Example Client)",
        items: [
          { n: "Architectural Shingles & Underlayment", s: "24 squares, ice & water shield, starter strip", a: 4680 },
          { n: "Tear-Off, Flashing & Installation Crew", s: "Full strip, valley flashing, ridge vents", a: 3950 },
          { n: "Dumpster Bin & Magnet Sweep Cleanup", s: "Haul-away and property nail sweep", a: 620 }
        ]
      },
      extraFaqs: [
        {
          q: "Can I collect a material deposit upfront on roofing jobs?",
          a: "Yes. Include your deposit terms on the e-sign contract and send a Stripe payment link so homeowners can pay their deposit by card right from their phone."
        },
        {
          q: "Can I itemize squares, flashing, fascia, and disposal separately?",
          a: "Yes. Speak each scope item naturally and TradeScribes lays them out cleanly with automatic tax calculations."
        }
      ]
    },
    contractors: {
      slug: "contractors",
      label: "General Contractors & Carpenters",
      metaTitle: "Voice Invoicing for General Contractors | TradeScribes",
      metaDescription: "Turn site-walk voice notes into itemized renovation estimates, carpentry invoices, e-sign contracts, and Stripe links. Built for contractors.",
      h1: "Voice Invoicing for Contractors. Turn Site Walks Into Signed Quotes Fast.",
      subheadline: "Walk the renovation, speak framing, lumber, drywall, and crew hours into your phone—and send a clean itemized estimate, scope contract, and deposit link in minutes.",
      image: "/images/trade-general-contractor-720w.webp",
      image420: "/images/trade-general-contractor-420w.webp",
      imageAlt: "General contractor in hard hat holding rolled blueprints on framed residential site",
      presetKey: "contracting",
      example: {
        jobLabel: "Example Job Note · General Contracting",
        duration: "0:17",
        transcript: "Basement framing and drywall package for Karen Diaz, spruce lumber and hardware, 16 hours carpentry crew labor, plus drywall hang and tape.",
        docNum: "EX-1152",
        title: "Basement Framing & Drywall Package (Example)",
        client: "Karen Diaz (Example Client)",
        items: [
          { n: "SPF Framing Lumber, Plates & Fasteners", s: "2x4 studs, pressure-treated sill, nails", a: 1420 },
          { n: "Finish & Framing Carpentry Labor", s: "16.0 hrs × $95.00/hr", a: 1520 },
          { n: "Drywall Supply, Hang & 3-Coat Tape", s: "1/2\" board, corner bead, compound", a: 1860 }
        ]
      },
      extraFaqs: [
        {
          q: "Can I share quotes and job history across my crew?",
          a: "Yes. The Business / Team plan supports up to 5 team members with a shared CRM, document history, and dispatch calendar."
        },
        {
          q: "Can I edit line items after change orders come up mid-project?",
          a: "Yes. Duplicate or edit any quote or invoice in seconds, add your change-order line items, and resend for e-signature."
        }
      ]
    }
  }
};
