/* Axiom demo seed data — thermo-fluidics wedge */
window.AXIOM_SEED = {
  meta: { version: 3, seededAt: null },
  currentRole: "buyer",

  demo: {
    buyerOrgId: "b1",
    providerId: "pr1",
    curatorName: "Dr. James Okafor"
  },

  buyerOrgs: [
    {
      id: "b1", name: "Meridian Thermal Systems", orgType: "Venture-backed hardware company",
      sector: "Climate tech", country: "United Kingdom", employees: "35–60", devStage: "Prototype",
      contactName: "Elena Marsh", contactTitle: "Chief Technology Officer",
      verified: true, procurementSupport: false, usedExternalRnD: true
    },
    {
      id: "b2", name: "NovaBrew Dispense", orgType: "Consumer-product company",
      sector: "Food, beverage & dispensing", country: "Ireland", employees: "150–300", devStage: "Transfer to manufacture",
      contactName: "Priya Nair", contactTitle: "Head of R&D",
      verified: true, procurementSupport: true, usedExternalRnD: true
    },
    {
      id: "b3", name: "Cryova Medical", orgType: "Medical-device company",
      sector: "Medical devices", country: "Germany", employees: "60–120", devStage: "Verification",
      contactName: "Daniel Roth", contactTitle: "VP Engineering",
      verified: true, procurementSupport: true, usedExternalRnD: false
    }
  ],

  providers: [
    {
      id: "pr1", name: "Fluidic Insight Labs", orgType: "Specialist R&D consultancy",
      hq: "Cambridge, United Kingdom", geographies: ["UK", "EU", "North America"],
      teamSize: "18 specialists", contact: "Dr. Sofia Lindqvist, Technical Director",
      positioning: "We diagnose flow systems that misbehave — instability, priming, air management and multiphase transport in devices that must work every time.",
      unusuallyGoodAt: "Systems that pass every component test yet fail as an assembly — we recognise trapped-gas and instability signatures before the client can describe them.",
      archetypes: ["Cannot prime or vent reliably", "Flow becomes unstable", "Performance varies between units"],
      domains: ["Multiphase flow", "Fluid delivery", "Thermo-fluidics"],
      sectors: ["Medical devices", "Climate tech", "Industrial equipment"],
      stages: ["Prototype", "Verification", "Scale-up", "Field failure"],
      engagementSize: "£20k–£150k", engagementDuration: "4–16 weeks",
      availability: "Capacity from mid-August", availabilityLevel: "soon",
      lab: "Flow-visualisation lab, high-speed imaging, in-house rapid prototyping",
      regulatory: "ISO 13485 project experience",
      conflicts: ["Cannot serve direct competitors of an active drug-delivery client (disclosed to curators)"],
      evidence: [
        { type: "case", label: "3 anonymised case studies reviewed" },
        { type: "patent", label: "2 granted patents in microdosing" },
        { type: "repeat", label: "70% repeat-client revenue" },
        { type: "ref", label: "Reference checked (pilot)" }
      ],
      trust: ["Identity verified", "Organisation verified", "Evidence reviewed", "Reference checked"],
      curatorNote: "Exceptionally strong on 'it works on the bench, fails in the field' problems. Ask them about their trapped-gas diagnostic protocol.",
      status: "approved"
    },
    {
      id: "pr2", name: "Kelvin & Co Engineering", orgType: "Engineering development firm",
      hq: "Munich, Germany", geographies: ["EU", "UK"],
      teamSize: "40 engineers", contact: "Markus Vogel, Managing Director",
      positioning: "Thermal architecture and liquid cooling for power-dense electronics — from first heat-map to validated cold plate.",
      unusuallyGoodAt: "Deciding *where the heat should go* before anyone designs hardware — architecture-level thermal budgeting.",
      archetypes: ["Thermal hotspot limits performance", "Cooling architecture is uncertain", "Pressure drop is too high"],
      domains: ["Thermal management", "Heat transfer", "Thermo-fluidics"],
      sectors: ["Semiconductors & electronics", "Climate tech", "Industrial equipment"],
      stages: ["Concept", "Prototype", "Verification"],
      engagementSize: "£40k–£300k", engagementDuration: "6–24 weeks",
      availability: "Available now", availabilityLevel: "now",
      lab: "Thermal test chambers, PIV, cold-plate rigs",
      regulatory: "Automotive (IATF) programme experience",
      conflicts: ["Active EV battery-cooling client — potential overlap flagged for competing battery programmes"],
      evidence: [
        { type: "case", label: "5 anonymised case studies reviewed" },
        { type: "pub", label: "Published in Applied Thermal Engineering" },
        { type: "repeat", label: "Repeat-client evidence" }
      ],
      trust: ["Identity verified", "Organisation verified", "Evidence reviewed"],
      curatorNote: "The strongest pure liquid-cooling bench in our network. Less hands-on with two-phase edge cases than Fluidic Insight.",
      status: "approved"
    },
    {
      id: "pr3", name: "Vortexa Applied Research", orgType: "University-linked commercial team",
      hq: "Bristol, United Kingdom", geographies: ["UK", "EU"],
      teamSize: "12 researchers", contact: "Prof. Hana Szabo, Director",
      positioning: "Sprays, aerosols, foams and interfaces — measurement-led answers to product behaviours no CFD package predicts.",
      unusuallyGoodAt: "Products whose behaviour depends on the interface: foam collapse, droplet size drift, surfactant ageing.",
      archetypes: ["Product and consumable interact unpredictably", "Performance varies between units", "System drifts over time"],
      domains: ["Aerosols", "Multiphase flow", "Heat & mass transfer"],
      sectors: ["Food, beverage & dispensing", "Consumer products", "Medical devices"],
      stages: ["Feasibility", "Prototype", "Transfer to manufacture"],
      engagementSize: "£15k–£90k", engagementDuration: "3–12 weeks",
      availability: "Capacity from September", availabilityLevel: "later",
      lab: "Laser diffraction, high-speed spray imaging, rheology suite",
      regulatory: "Food-contact materials experience",
      conflicts: [],
      evidence: [
        { type: "pub", label: "14 peer-reviewed publications" },
        { type: "case", label: "2 anonymised case studies reviewed" },
        { type: "ref", label: "Reference checked (pilot)" }
      ],
      trust: ["Identity verified", "Organisation verified", "Evidence reviewed", "Reference checked"],
      curatorNote: "Best interfacial-science instrumentation in the wedge. Academic pace on reporting — set milestones early.",
      status: "approved"
    },
    {
      id: "pr4", name: "Phaseline Dynamics", orgType: "Specialist R&D consultancy",
      hq: "Rotterdam, Netherlands", geographies: ["EU", "UK", "Middle East"],
      teamSize: "22 specialists", contact: "Ilse van Doorn, Principal",
      positioning: "Phase change, refrigerants and working-fluid transitions — we move systems onto new fluids without losing performance.",
      unusuallyGoodAt: "Low-GWP refrigerant transitions where the datasheet says it should work and the prototype says otherwise.",
      archetypes: ["Works at bench scale but not production scale", "System drifts over time", "Thermal hotspot limits performance"],
      domains: ["Thermo-fluidics", "Heat transfer", "Process engineering"],
      sectors: ["Climate tech", "Industrial equipment", "Semiconductors & electronics"],
      stages: ["Feasibility", "Scale-up", "Next-generation redesign"],
      engagementSize: "£30k–£250k", engagementDuration: "8–30 weeks",
      availability: "Available now", availabilityLevel: "now",
      lab: "Two-phase test loops to 150 bar, calorimetry",
      regulatory: "PED / ATEX experience",
      conflicts: [],
      evidence: [
        { type: "case", label: "4 anonymised case studies reviewed" },
        { type: "patent", label: "1 granted patent" },
        { type: "repeat", label: "Repeat-client evidence" }
      ],
      trust: ["Identity verified", "Organisation verified", "Evidence reviewed"],
      curatorNote: "Go-to for anything involving a refrigerant swap or two-phase scale-up. Currently engaged with Cryova Medical (match in progress).",
      status: "approved"
    },
    {
      id: "pr5", name: "Dr. Amara Chen", orgType: "Independent technical expert",
      hq: "Boston, United States", geographies: ["North America", "Remote worldwide"],
      teamSize: "Independent", contact: "Dr. Amara Chen",
      positioning: "Twenty years in heat and mass transfer scale-up — from pilot plant to production without nasty surprises.",
      unusuallyGoodAt: "Spotting which bench-scale result will *not* survive scale-up, in the first afternoon.",
      archetypes: ["Works at bench scale but not production scale", "Thermal hotspot limits performance", "Existing sensors cannot infer internal state"],
      domains: ["Heat & mass transfer", "Process engineering", "Sensors & estimation"],
      sectors: ["Climate tech", "Industrial equipment", "Food, beverage & dispensing"],
      stages: ["Feasibility", "Scale-up", "Transfer to manufacture"],
      engagementSize: "£5k–£40k", engagementDuration: "1–8 weeks",
      availability: "Limited — 1 day/week", availabilityLevel: "limited",
      lab: "Advisory only — partners with client labs",
      regulatory: "FDA process-validation experience",
      conflicts: [],
      evidence: [
        { type: "pub", label: "31 publications, h-index 24" },
        { type: "ref", label: "Reference checked (pilot)" },
        { type: "repeat", label: "Repeat-client evidence" }
      ],
      trust: ["Identity verified", "Evidence reviewed", "Reference checked"],
      curatorNote: "Ideal for expert consultation or an independent review before committing to a big programme. Not a build partner.",
      status: "approved"
    },
    {
      id: "pr6", name: "Mikros Flow Systems", orgType: "Small technical product-development company",
      hq: "Zurich, Switzerland", geographies: ["EU", "UK"],
      teamSize: "9 engineers", contact: "Luca Brenner, Founder",
      positioning: "Microfluidic dosing and dispensing modules — precision liquid handling from concept to pilot production.",
      unusuallyGoodAt: "Sub-microlitre dosing accuracy in cost-constrained consumable formats.",
      archetypes: ["Cannot prime or vent reliably", "Product and consumable interact unpredictably"],
      domains: ["Fluid delivery", "Multiphase flow"],
      sectors: ["Medical devices", "Consumer products"],
      stages: ["Concept", "Prototype", "Verification"],
      engagementSize: "£25k–£120k", engagementDuration: "6–20 weeks",
      availability: "Available now", availabilityLevel: "now",
      lab: "Class 7 cleanroom assembly, dosing metrology rigs",
      regulatory: "ISO 13485 certified",
      conflicts: [],
      evidence: [
        { type: "case", label: "2 case studies submitted — under review" },
        { type: "cert", label: "ISO 13485 certificate provided" }
      ],
      trust: ["Identity verified"],
      curatorNote: "",
      status: "pending"
    }
  ],

  problems: [
    {
      id: "p1", buyerOrgId: "b1",
      title: "Cold-plate cooling loop loses prime after thermal cycling",
      symptom: "After 30–50 thermal cycles our pump intermittently runs dry for 2–8 seconds on cold start. Bench units never show it; field units do.",
      outcome: "A cooling loop that self-primes reliably across the full ambient range, with a validated explanation of the failure mechanism.",
      why: "Blocking our first commercial deployment. Two pilot customers have paused rollout until we can show root cause and fix.",
      stage: "Field failure",
      evidenceAvailable: "Cycle-test logs from 14 field units, pump telemetry, 2 returned units available for teardown.",
      tried: "Swapped pump supplier, added a check valve, raised reservoir height. Each reduced frequency but none eliminated it.",
      domains: ["Multiphase flow", "Thermo-fluidics", "Fluid delivery"],
      unknowns: "Where the gas is coming from — permeation, outgassing, cavitation or trapped volume. No internal visibility into the loop.",
      urgency: "High — decision needed this quarter",
      budgetBand: "£30k–£80k",
      engagementType: "Diagnostic sprint",
      geo: "UK/EU preferred; remote analysis acceptable",
      regulatory: "None at this stage",
      confidentiality: 3,
      status: "shortlist_sent",
      sectorPublic: "Climate tech", orgTypePublic: "Venture-backed hardware company",
      tags: { domain: ["Multiphase flow", "Thermo-fluidics", "Fluid delivery"], archetype: ["Cannot prime or vent reliably", "Works at bench scale but not production scale"], stage: "Field failure", engagement: "Diagnostic sprint" },
      curatorNote: "Classic trapped-gas / priming archetype with good telemetry evidence. Buyer is technically strong and decision-ready.",
      createdAt: "2026-06-24"
    },
    {
      id: "p2", buyerOrgId: "b1",
      title: "Battery pack hotspot limits fast-charge envelope",
      symptom: "One corner cell group runs 9–12°C hotter than the pack mean during fast charge, forcing early derating.",
      outcome: "A cooling architecture (or modification) that holds cell-to-cell spread under 5°C at 2C charge.",
      why: "Fast-charge time is our headline spec against two funded competitors.",
      stage: "Prototype",
      evidenceAvailable: "Thermal imaging of 3 pack builds, CFD model (uncalibrated), cell datasheets.",
      tried: "Thicker interface material, re-routed coolant channels in one prototype. Marginal gains.",
      domains: ["Thermal management", "Heat transfer"],
      unknowns: "Whether the constraint is architecture or a manufacturing variance in interface contact.",
      urgency: "Medium — next design freeze in 4 months",
      budgetBand: "£50k–£150k",
      engagementType: "Architecture development",
      geo: "UK/EU",
      regulatory: "Transport certification later; none for this phase",
      confidentiality: 2,
      status: "in_review",
      sectorPublic: "Climate tech", orgTypePublic: "Venture-backed hardware company",
      tags: { domain: [], archetype: [], stage: "", engagement: "" },
      curatorNote: "",
      createdAt: "2026-07-08"
    },
    {
      id: "p3", buyerOrgId: "b2",
      title: "Foam quality varies unit-to-unit on identical dispense hardware",
      symptom: "Nominally identical dispense units produce visibly different foam texture; variance grows with consumable age.",
      outcome: "Identify the dominant variance driver and a control strategy that holds foam quality within spec.",
      why: "Brand-critical: foam texture is the product's signature attribute.",
      stage: "Transfer to manufacture",
      evidenceAvailable: "Panel scoring data across 40 units, consumable batch records.",
      tried: "Tightened nozzle tolerances, single-sourced the consumable. Variance persists.",
      domains: ["Multiphase flow", "Aerosols"],
      unknowns: "Whether the driver is hardware tolerance, consumable chemistry ageing, or an interaction.",
      urgency: "High",
      budgetBand: "£20k–£60k",
      engagementType: "Experimental investigation",
      geo: "UK/Ireland preferred",
      regulatory: "Food-contact",
      confidentiality: 3,
      status: "matched",
      sectorPublic: "Food, beverage & dispensing", orgTypePublic: "Consumer-product company",
      tags: { domain: ["Multiphase flow", "Aerosols"], archetype: ["Product and consumable interact unpredictably", "Performance varies between units"], stage: "Transfer to manufacture", engagement: "Experimental investigation" },
      curatorNote: "Strong interfacial-science signature. Buyer has excellent panel data — a measurement-led provider will move fast.",
      createdAt: "2026-06-02"
    },
    {
      id: "p4", buyerOrgId: "b3",
      title: "Refrigerant transition degrades cryo-console cooling capacity",
      symptom: "Moving to a low-GWP refrigerant cut effective cooling capacity ~18% versus the datasheet prediction.",
      outcome: "Recover capacity within the existing console envelope on the new working fluid.",
      why: "Regulatory deadline forces the transition; current performance fails clinical spec.",
      stage: "Verification",
      evidenceAvailable: "Full test-bench data on both fluids, heat-exchanger drawings.",
      tried: "Charge optimisation, expansion-valve retune.",
      domains: ["Thermo-fluidics", "Heat transfer"],
      unknowns: "Whether the shortfall is heat-exchanger design or system-level charge migration.",
      urgency: "High",
      budgetBand: "£40k–£100k",
      engagementType: "Diagnostic sprint",
      geo: "EU",
      regulatory: "Medical device — ISO 13485 environment",
      confidentiality: 4,
      status: "closed",
      sectorPublic: "Medical devices", orgTypePublic: "Medical-device company",
      tags: { domain: ["Thermo-fluidics", "Heat transfer"], archetype: ["System drifts over time", "Works at bench scale but not production scale"], stage: "Verification", engagement: "Diagnostic sprint" },
      curatorNote: "Textbook working-fluid transition problem.",
      createdAt: "2026-04-20"
    },
    {
      id: "p5", buyerOrgId: "b2",
      title: "Peristaltic dosing accuracy drifts over cassette life",
      symptom: "Dose volume drifts +6% over the first 200 cycles of each consumable cassette, then stabilises.",
      outcome: "Either a cassette/tube change that removes the drift, or a compensation model accurate to ±1%.",
      why: "Drift forces a wasteful run-in routine that customers notice.",
      stage: "Verification",
      evidenceAvailable: "Gravimetric dosing data across 300 cassettes, tube material specs.",
      tried: "Alternative tube durometers, pre-conditioning cassettes at the factory.",
      domains: ["Fluid delivery"],
      unknowns: "Mechanism — tube relaxation, wetting change, or roller interaction.",
      urgency: "Medium",
      budgetBand: "£15k–£50k",
      engagementType: "Modelling",
      geo: "UK/EU; remote fine",
      regulatory: "Food-contact",
      confidentiality: 2,
      status: "approved",
      sectorPublic: "Food, beverage & dispensing", orgTypePublic: "Consumer-product company",
      tags: { domain: ["Fluid delivery"], archetype: ["System drifts over time", "Performance varies between units"], stage: "Verification", engagement: "Modelling" },
      curatorNote: "Well-evidenced drift problem; suits a modelling-led provider with dosing experience. Needs a shortlist.",
      createdAt: "2026-07-06"
    }
  ],

  shortlists: [
    {
      id: "s1", problemId: "p1", status: "sent", sentAt: "2026-07-06",
      providerIds: ["pr1", "pr2", "pr5"],
      rationale: {
        pr1: { score: 92, reasons: ["Archetype match: cannot prime or vent reliably", "Flow-visualisation lab suits a diagnostic sprint", "Field-failure stage experience", "Budget and duration fit"], missing: ["Confirm capacity for an August start"], conflicts: [] },
        pr2: { score: 74, reasons: ["Strong liquid-cooling loop expertise", "EU coverage, available now", "Cold-plate rigs in-house"], missing: ["Less two-phase diagnostic evidence"], conflicts: ["Serves an EV battery-cooling client — cleared: no direct overlap with this buyer"] },
        pr5: { score: 68, reasons: ["Independent review option at low cost", "Deep scale-up judgement on gas-evolution mechanisms"], missing: ["Advisory only — no lab work"], conflicts: [] }
      },
      buyerResponses: {},
      providerResponses: {}
    },
    {
      id: "s2", problemId: "p3", status: "sent", sentAt: "2026-06-10",
      providerIds: ["pr3", "pr1"],
      rationale: {
        pr3: { score: 95, reasons: ["Interfacial-science instrumentation matches foam problem exactly", "Consumable-interaction archetype", "Food-contact experience"], missing: [], conflicts: [] },
        pr1: { score: 66, reasons: ["Multiphase diagnostic capability", "Unit-to-unit variance experience"], missing: ["Limited foam/surfactant instrumentation"], conflicts: [] }
      },
      buyerResponses: { pr3: "interested", pr1: "pass" },
      providerResponses: { pr3: { resp: "interested", note: "Foam ageing signature matches two prior programmes. First question: does variance correlate with consumable batch or unit serial?" } }
    },
    {
      id: "s3", problemId: "p4", status: "sent", sentAt: "2026-05-01",
      providerIds: ["pr4"],
      rationale: {
        pr4: { score: 96, reasons: ["Working-fluid transition specialist", "Two-phase test loops in-house", "PED experience"], missing: [], conflicts: [] }
      },
      buyerResponses: { pr4: "interested" },
      providerResponses: { pr4: { resp: "interested", note: "The 18% shortfall pattern suggests charge migration rather than HX design. We can test that hypothesis quickly." } }
    }
  ],

  matches: [
    {
      id: "m1", problemId: "p3", providerId: "pr3", status: "active",
      createdAt: "2026-06-14",
      ndaAccepted: { buyer: true, provider: true },
      identityRevealed: true,
      callScheduled: "2026-07-15 14:00 (video)",
      outcome: null
    },
    {
      id: "m2", problemId: "p4", providerId: "pr4", status: "closed",
      createdAt: "2026-05-06",
      ndaAccepted: { buyer: true, provider: true },
      identityRevealed: true,
      callScheduled: "2026-05-12 10:00 (video)",
      outcome: {
        introCall: true, nda: true, diagnosticProposed: true, diagnosticStarted: true,
        programmeProposed: false, programmeStarted: false, noProgress: false,
        reason: "", valueBand: "£25k–£50k", buyerSat: 5, providerSat: 4,
        curatorAssessment: "Excellent fit; diagnostic confirmed charge-migration hypothesis in week 2.",
        repeat: false, referral: true
      }
    }
  ],

  messages: [
    { id: "msg1", matchId: "m1", from: "curator", text: "Introducing NovaBrew Dispense and Vortexa Applied Research. You both flagged the batch-vs-serial correlation question — a good place to start. I've attached the standard mutual NDA record to this match.", ts: "2026-06-14 09:12", mediated: false },
    { id: "msg2", matchId: "m1", from: "provider", text: "Thanks James. Priya — before the call, could you share whether panel scores were blinded to unit serial? That changes how we treat the variance data.", ts: "2026-06-14 11:40", mediated: false },
    { id: "msg3", matchId: "m1", from: "buyer", text: "They were blinded, yes. I'll bring the full scoring protocol on the call. Looking forward to it.", ts: "2026-06-15 08:05", mediated: false }
  ],

  auditLog: [
    { ts: "2026-06-14 09:10", event: "Identity disclosed", detail: "p3 ↔ Vortexa Applied Research — mutual match m1, Level 3 conditions met, curator approved" },
    { ts: "2026-06-14 09:08", event: "NDA accepted", detail: "Match m1 — both parties accepted the standard mutual NDA" },
    { ts: "2026-05-06 15:22", event: "Identity disclosed", detail: "p4 ↔ Phaseline Dynamics — mutual match m2, Level 4 conditions met after NDA" }
  ],

  taxonomy: {
    domains: ["Thermo-fluidics", "Heat transfer", "Multiphase flow", "Fluid delivery", "Aerosols", "Thermal management", "Process engineering", "Sensors & estimation", "Heat & mass transfer"],
    archetypes: [
      "Works at bench scale but not production scale",
      "Performance varies between units",
      "System drifts over time",
      "Cannot prime or vent reliably",
      "Thermal hotspot limits performance",
      "Cooling architecture is uncertain",
      "Pressure drop is too high",
      "Flow becomes unstable",
      "Product and consumable interact unpredictably",
      "Existing sensors cannot infer internal state"
    ],
    stages: ["Research", "Feasibility", "Concept", "Prototype", "Verification", "Scale-up", "Transfer to manufacture", "Field failure", "Next-generation redesign"],
    engagements: ["Expert consultation", "Diagnostic sprint", "Modelling", "Experimental investigation", "Architecture development", "Prototype development", "Full product development", "Technical due diligence", "Independent review"]
  }
};
