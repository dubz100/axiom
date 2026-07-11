/* ============================================================
   Axiom — static demo application
   All data lives in localStorage; seeded from data.js.
   ============================================================ */
(function () {
"use strict";

const KEY = "axiom_db_v3";
let db;

function loadDb() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { db = JSON.parse(raw); return; }
  } catch (e) { /* fall through to seed */ }
  db = JSON.parse(JSON.stringify(window.AXIOM_SEED));
  db.meta.seededAt = new Date().toISOString();
  saveDb();
}
function saveDb() { localStorage.setItem(KEY, JSON.stringify(db)); }
function resetDb() {
  localStorage.removeItem(KEY);
  loadDb();
  toast("Demo data restored to its starting state");
  render();
}

/* ---------- helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const uid = p => p + Math.random().toString(36).slice(2, 8);
const nowTs = () => new Date().toISOString().slice(0, 16).replace("T", " ");
const org = id => db.buyerOrgs.find(o => o.id === id);
const provider = id => db.providers.find(p => p.id === id);
const problem = id => db.problems.find(p => p.id === id);
const shortlistFor = pid => db.shortlists.find(s => s.problemId === pid);
const matchById = id => db.matches.find(m => m.id === id);
const matchFor = (pid, prid) => db.matches.find(m => m.problemId === pid && m.providerId === prid);
const msgsFor = mid => db.messages.filter(m => m.matchId === mid);

const CONF = {
  1: { name: "Level 1 · Anonymous summary", desc: "Only an anonymised problem card is ever shared." },
  2: { name: "Level 2 · Controlled technical brief", desc: "Shortlisted providers see a curated technical brief; identity stays hidden." },
  3: { name: "Level 3 · Identity after mutual interest", desc: "Organisation identity is disclosed only once both sides opt in." },
  4: { name: "Level 4 · Full detail after NDA", desc: "Full detail and identity are released only after a signed NDA." }
};

const STATUS = {
  draft:          { label: "Draft",             cls: "st-draft",     tl: 0 },
  in_review:      { label: "In curator review", cls: "st-review",    tl: 1 },
  approved:       { label: "Approved — matching", cls: "st-approved", tl: 2 },
  shortlist_sent: { label: "Shortlist ready",   cls: "st-shortlist", tl: 3 },
  matched:        { label: "Mutual match",      cls: "st-matched",   tl: 4 },
  closed:         { label: "Outcome recorded",  cls: "st-closed",    tl: 5 }
};
const TL_STEPS = ["Submitted", "Curator review", "Approved", "Shortlist", "Mutual match", "Introduction"];

/* ---------- match scoring (curator-assist) ---------- */
function scoreMatch(prob, prov) {
  let score = 18;
  const reasons = [], missing = [], conflicts = [];
  const dOverlap = (prob.tags.domain || []).filter(d => prov.domains.includes(d));
  score += Math.min(dOverlap.length * 11, 28);
  if (dOverlap.length) reasons.push("Domain overlap: " + dOverlap.join(", "));
  const aOverlap = (prob.tags.archetype || []).filter(a => prov.archetypes.includes(a));
  score += Math.min(aOverlap.length * 14, 28);
  if (aOverlap.length) reasons.push("Archetype match: " + aOverlap.map(a => a.toLowerCase()).join("; "));
  else missing.push("No direct problem-archetype overlap on record");
  if (prov.stages.includes(prob.tags.stage)) { score += 9; reasons.push("Supports the " + prob.tags.stage.toLowerCase() + " stage"); }
  else missing.push("Stage fit (" + (prob.tags.stage || "untagged") + ") unconfirmed");
  if (prov.sectors.includes(prob.sectorPublic)) { score += 7; reasons.push("Sector experience: " + prob.sectorPublic); }
  if (prov.availabilityLevel === "now") { score += 6; reasons.push("Available now"); }
  else if (prov.availabilityLevel === "soon") { score += 3; }
  else missing.push("Confirm capacity (" + prov.availability + ")");
  score += Math.min(prov.evidence.length * 2, 8);
  if (prov.conflicts.length) { score -= 8; prov.conflicts.forEach(c => conflicts.push(c)); }
  score = Math.max(15, Math.min(97, score));
  return { score, reasons, missing, conflicts };
}

/* ---------- toast / modal ---------- */
function toast(text) {
  const wrap = document.getElementById("toasts");
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `<span class="bond-mark" style="width:14px;height:14px"></span> ${esc(text)}`;
  wrap.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .4s"; setTimeout(() => t.remove(), 400); }, 3400);
}
function openModal(html) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="modal-overlay" data-action="close-modal"><div class="modal" data-stop>${html}</div></div>`;
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }

/* ---------- routing ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  return h.split("/").filter(Boolean);
}
function nav(hash) { location.hash = hash; }
window.addEventListener("hashchange", render);

/* ---------- icons ---------- */
const ICON = {
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="12" height="12"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M12 2l8 3v6c0 5-3.5 9.2-8 11-4.5-1.8-8-6-8-11V5l8-3z"/><path d="M9 12l2 2 4-4"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
  hand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-6.5v-1a1.5 1.5 0 0 1 3 0V12m0-5.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 13v-1.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1c-2.5 0-4.2-1-5.7-2.9L3.6 15.6a1.6 1.6 0 0 1 2.4-2.1L8 15.5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" width="13" height="13"><path d="M4 12.5l5 5L20 6.5"/></svg>`
};

/* ---------- shared components ---------- */
function lockBadge(level) {
  return `<span class="lock-badge" title="${esc(CONF[level].desc)}">${ICON.lock} L${level} confidential</span>`;
}
function statusPill(status) {
  const s = STATUS[status];
  return `<span class="status-pill ${s.cls}">${s.label}</span>`;
}
function ring(score, label) {
  return `<div class="ring-wrap"><div class="ring" style="--p:${score}"><b>${score}</b></div><span class="lbl">${esc(label || "Compatibility")}</span></div>`;
}
function chips(list, cls) {
  return `<div class="chips">${(list || []).map(t => `<span class="chip ${cls || ""}">${esc(t)}</span>`).join("")}</div>`;
}
function timeline(status) {
  const idx = STATUS[status].tl;
  return `<div class="timeline">${TL_STEPS.map((s, i) =>
    `<div class="tl-step ${i <= idx ? "done" : ""} ${i === idx ? "now" : ""}">${s}</div>`).join("")}</div>`;
}
function curatorNote(text) {
  if (!text) return "";
  return `<div class="curator-note"><b>Curator note</b>${esc(text)}</div>`;
}
function emptyState(title, sub) {
  return `<div class="empty"><span class="bond-mark"></span><b>${esc(title)}</b>${esc(sub || "")}</div>`;
}

/* Buyer problem card (as seen by providers / on landing) */
function problemCard(p, opts = {}) {
  const o = org(p.buyerOrgId);
  const identity = opts.revealed && o ? `${esc(o.name)}` : `${esc(p.orgTypePublic)}`;
  return `
  <div class="card pcard is-problem">
    <div class="eyebrow-row">
      <span class="mono">${identity} · ${esc(p.sectorPublic)}</span>
      ${lockBadge(p.confidentiality)}
    </div>
    <h3>${esc(p.title)}</h3>
    <p class="quote">“${esc(p.symptom)}”</p>
    ${chips([...(p.tags.domain || []), ...(p.tags.archetype || [])].slice(0, 4), "cold")}
    <div class="meta">
      <div><span>Stage</span>${esc(p.tags.stage || p.stage)}</div>
      <div><span>Engagement</span>${esc(p.tags.engagement || p.engagementType)}</div>
      <div><span>Urgency</span>${esc(p.urgency)}</div>
      <div><span>Budget band</span>${esc(p.budgetBand)}</div>
    </div>
    ${curatorNote(p.curatorNote)}
    ${opts.footer || ""}
  </div>`;
}

/* Provider capability card */
function providerCard(pr, opts = {}) {
  const rat = opts.rationale;
  return `
  <div class="card pcard is-provider">
    <div class="eyebrow-row">
      <span class="mono">${esc(pr.orgType)} · ${esc(pr.hq)}</span>
      ${rat ? ring(rat.score) : ""}
    </div>
    <h3>${esc(pr.name)}</h3>
    <p class="quote">${esc(pr.positioning)}</p>
    ${chips(pr.archetypes.slice(0, 3), "hot")}
    <div class="meta">
      <div><span>Typical scale</span>${esc(pr.engagementSize)}</div>
      <div><span>Duration</span>${esc(pr.engagementDuration)}</div>
      <div><span>Coverage</span>${esc(pr.geographies.join(", "))}</div>
      <div><span>Availability</span>${esc(pr.availability)}</div>
    </div>
    <div class="trust-marks">${pr.trust.map(t => `<span class="tm">${ICON.check} ${esc(t)}</span>`).join("")}</div>
    <ul class="evidence-list">${pr.evidence.map(e => `<li>${esc(e.label)}</li>`).join("")}</ul>
    ${rat && rat.reasons.length ? `<div><span class="mono" style="color:var(--muted)">Why this match</span><ul class="reasons">${rat.reasons.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
    ${rat && rat.conflicts.length ? rat.conflicts.map(c => `<div class="warn">⚠ ${esc(c)}</div>`).join("") : ""}
    ${curatorNote(pr.curatorNote)}
    ${opts.footer || ""}
  </div>`;
}

/* ============================================================
   LANDING PAGE
   ============================================================ */
function viewLanding() {
  const exampleProblem = db.problems.find(p => p.id === "p1");
  const exampleProvider = provider("pr1");
  return `
  <div class="landing">
    <header class="land-nav">
      <span class="brand"><span class="bond-mark"></span>Axiom</span>
      <div class="links">
        <a href="#how">How it works</a>
        <a href="#trust">Trust</a>
        <a href="#faq">FAQ</a>
        <a href="#/buyer" class="btn btn-ghost btn-sm" data-action="enter-demo">Enter demo →</a>
      </div>
    </header>

    <section class="hero">
      <div class="hero-orbs"><div class="orb cool"></div><div class="orb warm"></div></div>
      <div class="eyebrow">Curated R&amp;D matchmaking · Invite-only pilot</div>
      <h1>Where hard problems meet <em>the right minds</em></h1>
      <p class="lede">Axiom introduces organisations with difficult technical problems to the small number of specialist R&amp;D partners genuinely capable of solving them. No open bidding. No cold outreach. Just curated, confidential technical chemistry.</p>
      <div class="cta-row">
        <a class="btn btn-cool" href="#/buyer/new" data-action="enter-buyer">I have a technical problem</a>
        <a class="btn btn-warm" href="#/provider" data-action="enter-provider">I solve technical problems</a>
      </div>
      <div class="hero-note">${ICON.lock} Every introduction is human-reviewed. Your identity is disclosed only when you choose.</div>
    </section>

    <section class="section" id="how">
      <div class="section-head">
        <span class="mono">How curated matching works</span>
        <h2>A shortlist of three, not a marketplace of thousands</h2>
        <p>Every problem and every provider passes through a technically literate curator before anyone is introduced.</p>
      </div>
      <div class="steps">
        <div class="step"><span class="k">Describe</span><h3>Share the symptom, not the secret</h3><p>Describe what you observe and what you need — anonymously, without a perfect specification. A curator helps structure the rest.</p></div>
        <div class="step"><span class="k">Match</span><h3>Receive up to three credible partners</h3><p>Curators combine a technical taxonomy with human judgement to shortlist providers with real evidence in your problem class.</p></div>
        <div class="step"><span class="k">Mutual interest</span><h3>Both sides opt in</h3><p>Providers see an anonymised problem card. You see verified capability profiles. A match happens only when interest is mutual.</p></div>
        <div class="step"><span class="k">First conversation</span><h3>Meet under agreed confidentiality</h3><p>Accept the standard mutual NDA or your own terms, reveal identities, and take a low-risk first call toward a paid diagnostic.</p></div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="mono">What a match looks like</span>
        <h2>Real problems, rare expertise</h2>
        <p>An anonymised buyer problem card alongside a verified provider profile — the two halves of an Axiom introduction.</p>
      </div>
      <div class="land-cards">
        ${problemCard(exampleProblem)}
        ${providerCard(exampleProvider)}
      </div>
    </section>

    <section class="section" id="trust">
      <div class="section-head">
        <span class="mono">Trust &amp; verification</span>
        <h2>Confidential by design, verified by people</h2>
      </div>
      <div class="trust-grid">
        <div class="trust-item"><span class="ico">${ICON.lock}</span><div><h4>Progressive disclosure</h4><p>Four confidentiality levels — from anonymous summary to full detail after NDA. You control every step, and every disclosure is logged.</p></div></div>
        <div class="trust-item"><span class="ico">${ICON.shield}</span><div><h4>Verified participants only</h4><p>Work-email verification for buyers; identity, evidence and reference checks for providers. No anonymous suppliers, ever.</p></div></div>
        <div class="trust-item"><span class="ico">${ICON.eye}</span><div><h4>Human curation</h4><p>A technically literate curator reviews every submission, every profile and every introduction. Nothing is fully automated.</p></div></div>
        <div class="trust-item"><span class="ico">${ICON.hand}</span><div><h4>No open bidding</h4><p>Providers are never ranked by price and never compete in public tenders. Verification signals credibility — it does not guarantee outcomes.</p></div></div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="section-head">
        <span class="mono">Questions, answered</span>
        <h2>Frequently asked</h2>
      </div>
      <div class="faq">
        <details><summary>How much do I have to disclose to get matched?</summary><p>Very little. Matching begins from an anonymised problem card: a symptom, a desired outcome and technical tags. Deeper detail is released only as trust builds — and only with your explicit confirmation.</p></details>
        <details><summary>Who are the providers?</summary><p>Specialist R&amp;D consultancies, engineering development firms, applied research groups, laboratories and independent experts — each verified, evidence-reviewed and admitted by invitation during the pilot.</p></details>
        <details><summary>Is this a bidding platform?</summary><p>No. Axiom deliberately avoids open bidding and price-led ranking. You receive a shortlist of up to three well-matched providers with a written rationale for each.</p></details>
        <details><summary>What does it cost?</summary><p>During the pilot, problem submission is by invitation. Curated matching packages run £1,500–£5,000, with a separately priced facilitated technical triage available. Providers join free by invitation and never pay for ranking.</p></details>
        <details><summary>What happens after a match?</summary><p>Both parties accept confidentiality terms, identities are revealed, and Axiom facilitates an introductory call. Most matches progress toward a paid diagnostic engagement — run through the platform or directly between you.</p></details>
      </div>
    </section>

    <section class="section" style="text-align:center">
      <h2 style="color:#fff;font-size:clamp(1.6rem,3vw,2.3rem);margin-bottom:12px">Serious problems. Rare expertise. Better matches.</h2>
      <p style="color:var(--muted-dark);margin-bottom:28px">The pilot covers thermo-fluidics and complex physical systems. Request an invitation, or explore the working demo.</p>
      <div class="cta-row">
        <a class="btn btn-warm" href="#/buyer" data-action="enter-demo">Explore the demo</a>
        <a class="btn btn-ghost" href="#faq">Request an invitation</a>
      </div>
    </section>

    <footer class="land-footer">
      <span class="brand" style="font-size:1rem"><span class="bond-mark" style="width:18px;height:18px"></span>Axiom</span>
      <span>Invite-only pilot · Thermo-fluidics &amp; complex physical systems · UK &amp; EU</span>
      <span>Privacy notice · Terms of use · Supplier code of conduct</span>
    </footer>
  </div>`;
}

/* ============================================================
   APP SHELL
   ============================================================ */
const PERSONAS = {
  buyer:   () => { const o = org(db.demo.buyerOrgId); return { name: o.contactName, sub: o.contactTitle + " · " + o.name, av: "cool", initials: "EM" }; },
  provider:() => { const p = provider(db.demo.providerId); return { name: p.contact.split(",")[0], sub: p.name, av: "warm", initials: "SL" }; },
  curator: () => ({ name: db.demo.curatorName, sub: "Axiom curator", av: "gold", initials: "JO" })
};

function navCounts() {
  const s1 = shortlistFor("p1");
  const buyerPending = db.shortlists.filter(s => {
    const p = problem(s.problemId);
    return p.buyerOrgId === db.demo.buyerOrgId && s.status === "sent" &&
      s.providerIds.some(pid => !s.buyerResponses[pid]);
  }).length;
  const provPending = db.shortlists.filter(s =>
    s.providerIds.includes(db.demo.providerId) && !s.providerResponses[db.demo.providerId] &&
    problem(s.problemId).status !== "closed").length;
  const curCount =
    db.problems.filter(p => p.status === "in_review").length +
    db.providers.filter(p => p.status === "pending").length +
    db.problems.filter(p => p.status === "approved").length +
    pendingIntroductions().length;
  return { buyer: buyerPending, provider: provPending, curator: curCount };
}

function pendingIntroductions() {
  const out = [];
  db.shortlists.forEach(s => s.providerIds.forEach(pid => {
    const pr = s.providerResponses[pid];
    if (s.buyerResponses[pid] === "interested" && pr && pr.resp === "interested" && !matchFor(s.problemId, pid))
      out.push({ shortlist: s, providerId: pid });
  }));
  return out;
}

function appShell(content, activeNav) {
  const role = db.currentRole;
  const p = PERSONAS[role]();
  const counts = navCounts();
  const navsByRole = {
    buyer: [
      { href: "#/buyer", label: "My problems", badge: counts.buyer },
      { href: "#/buyer/new", label: "Submit a problem" }
    ],
    provider: [
      { href: "#/provider", label: "Opportunities", badge: counts.provider },
      { href: "#/provider/profile", label: "Capability profile" }
    ],
    curator: [
      { href: "#/curator", label: "Curator desk", badge: counts.curator },
      { href: "#/curator/audit", label: "Audit log" }
    ]
  };
  return `
  <div class="app">
    <header class="topbar">
      <a class="brand" href="#/" style="text-decoration:none"><span class="bond-mark"></span>Axiom</a>
      <nav>${navsByRole[role].map(n =>
        `<a href="${n.href}" class="${n.href === activeNav ? "active" : ""}">${n.label}${n.badge ? `<span class="badge-count">${n.badge}</span>` : ""}</a>`).join("")}
      </nav>
      <span class="spacer"></span>
      <div class="role-switch">
        <div class="persona"><span class="avatar ${p.av}">${p.initials}</span><span class="who"><b>${esc(p.name)}</b><span>${esc(p.sub)}</span></span></div>
        <select data-action="switch-role" aria-label="Switch demo role">
          <option value="buyer" ${role === "buyer" ? "selected" : ""}>Buyer view</option>
          <option value="provider" ${role === "provider" ? "selected" : ""}>Provider view</option>
          <option value="curator" ${role === "curator" ? "selected" : ""}>Curator view</option>
        </select>
      </div>
    </header>
    <div class="demo-strip">
      <span><b style="color:#fff">Demo mode</b> — one browser plays all three roles against a shared local dataset.</span>
      <button data-action="demo-guide">How to demo the full loop</button>
      <button data-action="reset-demo">Reset demo data</button>
    </div>
    <main class="main">${content}</main>
  </div>`;
}

/* ============================================================
   BUYER VIEWS
   ============================================================ */
function viewBuyerHome() {
  const myProblems = db.problems.filter(p => p.buyerOrgId === db.demo.buyerOrgId);
  const myMatches = db.matches.filter(m => problem(m.problemId).buyerOrgId === db.demo.buyerOrgId);
  const o = org(db.demo.buyerOrgId);
  return `
  <div class="page-head">
    <div><h1>Your problem profiles</h1>
      <p class="sub">${esc(o.name)} · Identity hidden from providers until you choose to disclose it.</p></div>
    <a class="btn btn-light" href="#/buyer/new">＋ Submit a new problem</a>
  </div>
  ${myProblems.length ? `<div class="grid-2">` + myProblems.map(p => {
    const sl = shortlistFor(p.id);
    const awaiting = sl && sl.status === "sent" && sl.providerIds.some(pid => !sl.buyerResponses[pid]) && p.status === "shortlist_sent";
    return `<div class="card pcard is-problem">
      <div class="eyebrow-row">${statusPill(p.status)}${lockBadge(p.confidentiality)}</div>
      <h3>${esc(p.title)}</h3>
      ${timeline(p.status)}
      ${awaiting ? `<div class="info-box">Your curated shortlist of ${sl.providerIds.length} providers is ready to review.</div>` : ""}
      <div class="action-row">
        <a class="act-btn ${awaiting ? "cool" : ""}" href="#/buyer/problem/${p.id}">${awaiting ? "Review shortlist →" : "Open"}</a>
      </div>
    </div>`;
  }).join("") + `</div>` : emptyState("No problems yet", "Submit your first problem to begin curated matching.")}

  <div class="section-title" style="margin-top:34px">Your matches</div>
  ${myMatches.length ? `<div class="grid-2">` + myMatches.map(m => matchTile(m)).join("") + `</div>`
    : emptyState("No matches yet", "When you and a provider both express interest, a match appears here.")}`;
}

function matchTile(m) {
  const p = problem(m.problemId), pr = provider(m.providerId);
  const o = org(p.buyerOrgId);
  const buyerLabel = m.identityRevealed ? o.name : p.orgTypePublic + " (identity protected)";
  return `<div class="card pcard">
    <div class="eyebrow-row"><span class="mono">Mutual match · ${esc(m.createdAt)}</span>${statusPill(m.status === "closed" ? "closed" : "matched")}</div>
    <h3 style="font-size:1.1rem">${esc(p.title)}</h3>
    <div class="meta">
      <div><span>Provider</span>${esc(pr.name)}</div>
      <div><span>Buyer</span>${esc(buyerLabel)}</div>
    </div>
    <div class="action-row"><a class="act-btn primary" href="#/match/${m.id}">Open match →</a></div>
  </div>`;
}

function viewBuyerProblem(id) {
  const p = problem(id);
  if (!p || p.buyerOrgId !== db.demo.buyerOrgId) return emptyState("Problem not found", "");
  const sl = shortlistFor(id);
  const m = db.matches.find(x => x.problemId === id);
  let shortlistHtml = "";
  if (p.status === "in_review") {
    shortlistHtml = `<div class="card">${emptyState("With your curator", "A curator is structuring your submission into an anonymised problem card. You'll approve it before anything is shared.")}</div>`;
  } else if (sl && (p.status === "shortlist_sent" || p.status === "matched" || p.status === "closed")) {
    shortlistHtml = `<div class="section-title">Your curated shortlist <span class="mono" style="color:var(--muted)">· up to 3 providers, human-approved</span></div>
    <div class="grid-2">` + sl.providerIds.map(pid => {
      const pr = provider(pid);
      const rat = sl.rationale[pid];
      const resp = sl.buyerResponses[pid];
      const provResp = sl.providerResponses[pid];
      const matched = matchFor(id, pid);
      let footer;
      if (matched) {
        footer = `<div class="info-box">Mutual match confirmed — continue in the match room.</div>
          <div class="action-row"><a class="act-btn primary" href="#/match/${matched.id}">Open match →</a></div>`;
      } else if (resp) {
        const lbl = { interested: "You expressed interest", maybe: "Marked maybe", pass: "You passed" }[resp];
        footer = `<div class="info-box">${lbl}.${resp === "interested" ? (provResp && provResp.resp === "interested" ? " The provider is interested too — your curator is preparing the introduction." : " Waiting on the provider and your curator.") : ""}</div>
        <div class="action-row"><button class="act-btn" data-action="buyer-clear" data-problem="${id}" data-provider="${pid}">Change response</button></div>`;
      } else {
        footer = `<div class="action-row">
          <button class="act-btn primary" data-action="buyer-respond" data-problem="${id}" data-provider="${pid}" data-resp="interested">Interested</button>
          <button class="act-btn" data-action="buyer-respond" data-problem="${id}" data-provider="${pid}" data-resp="maybe">Maybe</button>
          <button class="act-btn" data-action="buyer-respond" data-problem="${id}" data-provider="${pid}" data-resp="pass">Pass</button>
          <button class="act-btn" data-action="ask-curator">Ask curator</button>
        </div>`;
      }
      return providerCard(pr, { rationale: rat, footer });
    }).join("") + `</div>`;
  }
  return `
  <a class="back" href="#/buyer">← My problems</a>
  <div class="page-head"><div><h1 style="font-size:1.7rem">${esc(p.title)}</h1>
    <p class="sub">${statusPill(p.status)} &nbsp; ${lockBadge(p.confidentiality)}</p></div>
    ${p.status !== "closed" && p.status !== "matched" ? `<button class="btn btn-outline btn-sm" data-action="withdraw" data-problem="${id}">Withdraw problem</button>` : ""}
  </div>
  <div class="card">${timeline(p.status)}</div>
  <div class="two-col" style="margin-top:18px">
    <div>${shortlistHtml || `<div class="card">${emptyState("Matching in progress", "Your curator is identifying suitable providers.")}</div>`}</div>
    <div class="card">
      <div class="section-title">Anonymised problem card</div>
      <p style="font-size:0.85rem;color:var(--muted);margin-bottom:12px">This is what shortlisted providers see. Your organisation appears only as “${esc(p.orgTypePublic)}”.</p>
      ${problemCard(p)}
    </div>
  </div>`;
}

function viewBuyerNew() {
  const tax = db.taxonomy;
  return `
  <a class="back" href="#/buyer">← My problems</a>
  <div class="page-head"><div><h1>Describe your problem</h1>
    <p class="sub">You don't need a perfect specification — describe what you observe and what you need. A curator will help structure the rest before anything is shared.</p></div></div>
  <form class="card" id="new-problem-form" style="max-width:860px">
    <div class="form-grid">
      <label class="f full"><span>Short problem title</span><input type="text" name="title" required placeholder="e.g. Cooling loop loses prime after thermal cycling"></label>
      <label class="f full"><span>Observable symptom <small>— what actually happens?</small></span><textarea name="symptom" required placeholder="Describe the behaviour you can observe or measure."></textarea></label>
      <label class="f"><span>Desired outcome</span><textarea name="outcome" required></textarea></label>
      <label class="f"><span>Why it matters now</span><textarea name="why" required></textarea></label>
      <label class="f"><span>What you've already tried</span><textarea name="tried"></textarea></label>
      <label class="f"><span>Evidence already available</span><textarea name="evidenceAvailable" placeholder="Test data, telemetry, returned units, imaging…"></textarea></label>
      <label class="f full"><span>Key unknowns</span><textarea name="unknowns"></textarea></label>
      <label class="f full"><span>Suspected technical domains</span>
        <div class="check-grid">${tax.domains.map(d => `<label><input type="checkbox" name="domains" value="${esc(d)}"> ${esc(d)}</label>`).join("")}</div></label>
      <label class="f"><span>Current development stage</span><select name="stage">${tax.stages.map(s => `<option>${s}</option>`).join("")}</select></label>
      <label class="f"><span>Expected engagement type</span><select name="engagementType">${tax.engagements.map(s => `<option>${s}</option>`).join("")}</select></label>
      <label class="f"><span>Urgency</span><select name="urgency"><option>High — decision needed this quarter</option><option>Medium</option><option>Low — exploratory</option></select></label>
      <label class="f"><span>Approximate budget range</span><select name="budgetBand"><option>Under £15k</option><option>£15k–£50k</option><option>£30k–£80k</option><option>£50k–£150k</option><option>£150k+</option><option>Not yet defined</option></select></label>
      <label class="f"><span>Geographic constraints</span><input type="text" name="geo" placeholder="e.g. UK/EU preferred; remote fine"></label>
      <label class="f"><span>Regulatory or quality constraints</span><input type="text" name="regulatory" placeholder="e.g. ISO 13485, food-contact, none"></label>
      <div class="full">
        <span style="display:block;font-size:0.78rem;font-weight:700;margin-bottom:8px">Confidentiality level</span>
        <div class="conf-levels">
          ${[1,2,3,4].map(l => `<label><input type="radio" name="confidentiality" value="${l}" ${l===3?"checked":""}><div><b>${CONF[l].name}</b><p>${CONF[l].desc}</p></div></label>`).join("")}
        </div>
      </div>
    </div>
    <div class="info-box" style="margin:18px 0">${ICON.lock} Optional attachments (images, diagrams, non-confidential data) are disabled in this demo. On the live platform, uploads are scanned, access-controlled and download-restricted.</div>
    <button class="btn btn-cool" type="submit">Submit for curator review</button>
  </form>`;
}

/* ============================================================
   PROVIDER VIEWS
   ============================================================ */
function viewProviderHome() {
  const me = provider(db.demo.providerId);
  const opps = db.shortlists.filter(s => s.providerIds.includes(me.id))
    .map(s => ({ s, p: problem(s.problemId) }))
    .filter(x => x.p.status !== "closed" || x.s.providerResponses[me.id]);
  const myMatches = db.matches.filter(m => m.providerId === me.id);
  return `
  <div class="page-head"><div><h1>Opportunities for ${esc(me.name)}</h1>
    <p class="sub">Anonymised problem cards selected for you by an Axiom curator. Buyers see your response and rationale — never a public ranking.</p></div></div>
  ${opps.length ? `<div class="grid-2">` + opps.map(({ s, p }) => {
    const resp = s.providerResponses[me.id];
    const buyerResp = s.buyerResponses[me.id];
    const matched = matchFor(p.id, me.id);
    let footer;
    if (matched) {
      footer = `<div class="info-box">Mutual match confirmed.</div><div class="action-row"><a class="act-btn primary" href="#/match/${matched.id}">Open match →</a></div>`;
    } else if (resp) {
      const lbl = { interested: "You're interested", possibly: "Marked possibly relevant", not_fit: "Declined — not a fit" }[resp.resp];
      footer = `<div class="info-box">${lbl}.${resp.note ? `<br><em style="font-size:0.8rem">“${esc(resp.note)}”</em>` : ""}${resp.resp === "interested" ? (buyerResp === "interested" ? "<br>The buyer is interested too — the curator is preparing the introduction." : "<br>Waiting on the buyer's response.") : ""}</div>
      <div class="action-row"><button class="act-btn" data-action="provider-clear" data-shortlist="${s.id}">Change response</button></div>`;
    } else {
      footer = `<div class="action-row">
        <button class="act-btn primary" data-action="provider-respond" data-shortlist="${s.id}" data-resp="interested">Interested</button>
        <button class="act-btn" data-action="provider-respond" data-shortlist="${s.id}" data-resp="possibly">Possibly relevant</button>
        <button class="act-btn" data-action="provider-respond" data-shortlist="${s.id}" data-resp="not_fit">Not a fit</button>
      </div>
      <p style="font-size:0.76rem;color:var(--muted)">Declining never carries a reputational penalty.</p>`;
    }
    return problemCard(p, { footer });
  }).join("") + `</div>` : emptyState("No opportunities right now", "Curators send you problems only when they genuinely fit your capability profile.")}

  <div class="section-title" style="margin-top:34px">Your matches</div>
  ${myMatches.length ? `<div class="grid-2">` + myMatches.map(m => matchTile(m)).join("") + `</div>`
    : emptyState("No matches yet", "")}`;
}

function viewProviderProfile() {
  const me = provider(db.demo.providerId);
  return `
  <div class="page-head"><div><h1>Your capability profile</h1>
    <p class="sub">Reviewed and approved by an Axiom curator. This is how buyers see you on a shortlist.</p></div>
    <span class="status-pill st-closed">Approved &amp; live</span></div>
  <div class="two-col">
    <div>${providerCard(me)}</div>
    <div class="card">
      <div class="section-title">Profile details</div>
      <div class="meta" style="display:grid;grid-template-columns:1fr;gap:10px;font-size:0.86rem">
        <div><span class="mono" style="color:var(--muted);display:block">Unusually good at</span>“${esc(me.unusuallyGoodAt)}”</div>
        <div><span class="mono" style="color:var(--muted);display:block">Lab &amp; prototyping</span>${esc(me.lab)}</div>
        <div><span class="mono" style="color:var(--muted);display:block">Quality &amp; regulatory</span>${esc(me.regulatory)}</div>
        <div><span class="mono" style="color:var(--muted);display:block">Team</span>${esc(me.teamSize)} · ${esc(me.contact)}</div>
        <div><span class="mono" style="color:var(--muted);display:block">Conflict declarations</span>${me.conflicts.length ? me.conflicts.map(esc).join("<br>") : "None declared"}</div>
        <div><span class="mono" style="color:var(--muted);display:block">Domains</span>${chips(me.domains, "hot")}</div>
        <div><span class="mono" style="color:var(--muted);display:block">Stages supported</span>${chips(me.stages)}</div>
      </div>
      <hr class="divider">
      <p style="font-size:0.8rem;color:var(--muted)">Profile edits are re-reviewed by a curator before going live. Editing is disabled in this demo.</p>
    </div>
  </div>`;
}

/* ============================================================
   CURATOR VIEWS
   ============================================================ */
function viewCuratorHome() {
  const inReview = db.problems.filter(p => p.status === "in_review");
  const needShortlist = db.problems.filter(p => p.status === "approved");
  const pendingProviders = db.providers.filter(p => p.status === "pending");
  const intros = pendingIntroductions();
  const awaitingBuyer = db.shortlists.filter(s => s.status === "sent" && problem(s.problemId).status === "shortlist_sent" && s.providerIds.some(pid => !s.buyerResponses[pid]));
  const awaitingProvider = db.shortlists.filter(s => s.status === "sent" && problem(s.problemId).status === "shortlist_sent" && s.providerIds.some(pid => !s.providerResponses[pid]));
  const active = db.matches.filter(m => m.status === "active");
  const mutualCount = db.matches.length;
  const closedWithOutcome = db.matches.filter(m => m.outcome);
  const diagConv = closedWithOutcome.filter(m => m.outcome.diagnosticStarted).length;

  const queue = (items, render) => items.length
    ? items.map(render).join("")
    : `<div class="queue-row"><span style="color:var(--muted);font-size:0.85rem">Nothing waiting.</span></div>`;

  return `
  <div class="page-head"><div><h1>Curator desk</h1>
    <p class="sub">Every problem, profile and introduction passes through you. Structured judgement, recorded for later automation.</p></div></div>

  <div class="stat-tiles">
    <div class="stat"><b>${db.buyerOrgs.length}</b><span>Verified buyers</span></div>
    <div class="stat"><b>${db.providers.filter(p => p.status === "approved").length}</b><span>Approved providers</span></div>
    <div class="stat"><b>${db.problems.length}</b><span>Problems submitted</span></div>
    <div class="stat"><b>${mutualCount}</b><span>Mutual matches</span></div>
    <div class="stat"><b>${diagConv}</b><span>Paid diagnostics</span></div>
    <div class="stat"><b>4.2d</b><span>Avg. time to shortlist</span></div>
  </div>

  <div class="two-col">
    <div>
      <div class="card">
        <div class="section-title">Problems awaiting review <span class="badge-count">${inReview.length}</span></div>
        ${queue(inReview, p => `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>${esc(org(p.buyerOrgId).name)} · submitted ${esc(p.createdAt)}</span></div><a class="act-btn cool" href="#/curator/review/${p.id}">Review &amp; structure →</a></div>`)}

        <div class="section-title">Approved — needs a shortlist <span class="badge-count">${needShortlist.length}</span></div>
        ${queue(needShortlist, p => `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>${esc(org(p.buyerOrgId).name)} · ${esc(p.tags.engagement || p.engagementType)}</span></div><a class="act-btn cool" href="#/curator/shortlist/${p.id}">Build shortlist →</a></div>`)}

        <div class="section-title">Provider applications <span class="badge-count">${pendingProviders.length}</span></div>
        ${queue(pendingProviders, pr => `<div class="queue-row"><div class="t"><b>${esc(pr.name)}</b><span>${esc(pr.orgType)} · ${esc(pr.hq)}</span></div><a class="act-btn" href="#/curator/provider/${pr.id}">Review application →</a></div>`)}

        <div class="section-title">Introductions awaiting your approval <span class="badge-count">${intros.length}</span></div>
        ${queue(intros, ({ shortlist, providerId }) => {
          const p = problem(shortlist.problemId); const pr = provider(providerId);
          return `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>Mutual interest: ${esc(org(p.buyerOrgId).name)} ↔ ${esc(pr.name)}</span></div><button class="act-btn primary" data-action="approve-intro" data-shortlist="${shortlist.id}" data-provider="${providerId}">Approve introduction</button></div>`;
        })}
      </div>
    </div>
    <div>
      <div class="card">
        <div class="section-title">Awaiting buyer action</div>
        ${queue(awaitingBuyer, s => { const p = problem(s.problemId); return `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>Shortlist sent ${esc(s.sentAt)}</span></div></div>`; })}
        <div class="section-title">Awaiting provider action</div>
        ${queue(awaitingProvider, s => { const p = problem(s.problemId); return `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>${s.providerIds.filter(pid => !s.providerResponses[pid]).map(pid => provider(pid).name).map(esc).join(", ")}</span></div></div>`; })}
        <div class="section-title">Active introductions</div>
        ${queue(active, m => { const p = problem(m.problemId); return `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>${esc(provider(m.providerId).name)}${m.callScheduled ? " · call " + esc(m.callScheduled) : ""}</span></div><a class="act-btn" href="#/match/${m.id}">Open →</a></div>`; })}
        <div class="section-title">Outcome tracking</div>
        ${queue(closedWithOutcome, m => { const p = problem(m.problemId); const o = m.outcome; return `<div class="queue-row"><div class="t"><b>${esc(p.title)}</b><span>${o.diagnosticStarted ? "Paid diagnostic started · " + esc(o.valueBand) : "No progression"}${o.referral ? " · referral generated" : ""}</span></div><a class="act-btn" href="#/match/${m.id}">Open →</a></div>`; })}
      </div>
    </div>
  </div>`;
}

function viewCuratorReview(id) {
  const p = problem(id);
  if (!p) return emptyState("Not found", "");
  const tax = db.taxonomy;
  const o = org(p.buyerOrgId);
  return `
  <a class="back" href="#/curator">← Curator desk</a>
  <div class="page-head"><div><h1 style="font-size:1.6rem">Review: ${esc(p.title)}</h1>
    <p class="sub">Submitted by ${esc(o.contactName)}, ${esc(o.contactTitle)} at ${esc(o.name)} (${esc(o.country)}). Structure it into a clear, anonymised problem card and assign taxonomy labels.</p></div></div>
  <form class="card" id="curator-review-form" data-problem="${id}" style="max-width:900px">
    <div class="form-grid">
      <label class="f full"><span>Problem title <small>(edit for clarity)</small></span><input type="text" name="title" value="${esc(p.title)}"></label>
      <label class="f full"><span>Observable symptom</span><textarea name="symptom">${esc(p.symptom)}</textarea></label>
      <label class="f full"><span>Curator note <small>(shown to buyer and shortlisted providers)</small></span><textarea name="curatorNote" placeholder="Your read on the likely underlying problem class and buyer readiness.">${esc(p.curatorNote)}</textarea></label>
      <label class="f full"><span>Technical domains</span>
        <div class="check-grid">${tax.domains.map(d => `<label><input type="checkbox" name="domain" value="${esc(d)}" ${p.domains.includes(d) ? "checked" : ""}> ${esc(d)}</label>`).join("")}</div></label>
      <label class="f full"><span>Problem archetypes <small>(the heart of the taxonomy — which patterns does this match?)</small></span>
        <div class="check-grid">${tax.archetypes.map(a => `<label><input type="checkbox" name="archetype" value="${esc(a)}"> ${esc(a)}</label>`).join("")}</div></label>
      <label class="f"><span>Development stage</span><select name="stage">${tax.stages.map(s => `<option ${s === p.stage ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label class="f"><span>Engagement type</span><select name="engagement">${tax.engagements.map(s => `<option ${s === p.engagementType ? "selected" : ""}>${s}</option>`).join("")}</select></label>
    </div>
    <div class="info-box" style="margin-bottom:16px">Completeness ✓ &nbsp; Safety &amp; plausibility ✓ &nbsp; Export-control screen ✓ — no flags on this submission.</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-cool" type="submit">Approve problem card</button>
      <button class="btn btn-outline" type="button" data-action="request-clarification" data-problem="${id}">Request clarification from buyer</button>
    </div>
  </form>
  <div class="section-title" style="margin-top:26px">Full submission (curator-only view)</div>
  <div class="card" style="max-width:900px"><table class="data">
    ${[["Desired outcome", p.outcome], ["Why it matters", p.why], ["Already tried", p.tried], ["Evidence available", p.evidenceAvailable], ["Unknowns", p.unknowns], ["Urgency", p.urgency], ["Budget band", p.budgetBand], ["Geography", p.geo], ["Regulatory", p.regulatory], ["Confidentiality", CONF[p.confidentiality].name]]
      .map(([k, v]) => `<tr><th style="width:180px">${k}</th><td>${esc(v)}</td></tr>`).join("")}
  </table></div>`;
}

function viewCuratorShortlist(id) {
  const p = problem(id);
  if (!p) return emptyState("Not found", "");
  const approved = db.providers.filter(pr => pr.status === "approved");
  const scored = approved.map(pr => ({ pr, rat: scoreMatch(p, pr) })).sort((a, b) => b.rat.score - a.rat.score);
  return `
  <a class="back" href="#/curator">← Curator desk</a>
  <div class="page-head"><div><h1 style="font-size:1.6rem">Build shortlist: ${esc(p.title)}</h1>
    <p class="sub">Software-assisted, curator-approved. Scores are advisory — your judgement decides. Select up to three providers.</p></div></div>
  <div class="two-col">
    <form id="shortlist-form" data-problem="${id}">
      ${scored.map(({ pr, rat }) => `
      <div class="shortlist-pick" data-pick>
        <input type="checkbox" name="pick" value="${pr.id}" aria-label="Select ${esc(pr.name)}">
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap">
            <div><b>${esc(pr.name)}</b><div style="font-size:0.78rem;color:var(--muted)">${esc(pr.orgType)} · ${esc(pr.hq)} · ${esc(pr.availability)}</div></div>
            ${ring(rat.score, "Assist score")}
          </div>
          ${rat.reasons.length ? `<ul class="reasons" style="margin-top:8px">${rat.reasons.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
          ${rat.missing.length ? `<div style="font-size:0.78rem;color:var(--muted);margin-top:6px">Missing: ${rat.missing.map(esc).join(" · ")}</div>` : ""}
          ${rat.conflicts.map(c => `<div class="warn" style="margin-top:8px">⚠ Conflict check: ${esc(c)}</div>`).join("")}
        </div>
      </div>`).join("")}
      <div class="card" style="position:sticky;bottom:14px">
        <label class="f"><span>Match rationale for the buyer <small>(recorded for outcome analysis)</small></span>
        <textarea name="note" placeholder="Why these providers, in one or two sentences."></textarea></label>
        <button class="btn btn-cool" type="submit">Send shortlist to buyer</button>
      </div>
    </form>
    <div><div class="card"><div class="section-title">Problem card</div>${problemCard(p)}</div></div>
  </div>`;
}

function viewCuratorProvider(id) {
  const pr = provider(id);
  if (!pr) return emptyState("Not found", "");
  return `
  <a class="back" href="#/curator">← Curator desk</a>
  <div class="page-head"><div><h1 style="font-size:1.6rem">Provider application: ${esc(pr.name)}</h1>
    <p class="sub">Verify identity, review evidence, check conflicts, then approve for the pilot network.</p></div></div>
  <div class="two-col">
    <div>${providerCard(pr)}</div>
    <div class="card">
      <div class="section-title">Verification checklist</div>
      <div class="disclosure-steps">
        <div class="dstep done"><span class="dot">✓</span><div class="grow"><h4>Legal identity verified</h4><p>Companies register lookup matched.</p></div></div>
        <div class="dstep done"><span class="dot">✓</span><div class="grow"><h4>Named contact verified</h4><p>${esc(pr.contact)}</p></div></div>
        <div class="dstep"><span class="dot">3</span><div class="grow"><h4>Evidence review</h4><p>${esc(pr.evidence.map(e => e.label).join(" · "))}</p></div></div>
        <div class="dstep"><span class="dot">4</span><div class="grow"><h4>Reference check</h4><p>One reference call required for pilot providers.</p></div></div>
        <div class="dstep done"><span class="dot">✓</span><div class="grow"><h4>Conflict declaration &amp; code of conduct</h4><p>${pr.conflicts.length ? esc(pr.conflicts.join("; ")) : "No conflicts declared."} Supplier code accepted.</p></div></div>
      </div>
      <hr class="divider">
      <label class="f"><span>Curator note <small>(shown on shortlists)</small></span><textarea id="prov-note" placeholder="Your read on where this provider is unusually strong."></textarea></label>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-cool" data-action="approve-provider" data-provider="${id}">Approve for pilot network</button>
        <button class="btn btn-outline" data-action="reject-provider" data-provider="${id}">Request more evidence</button>
      </div>
    </div>
  </div>`;
}

function viewCuratorAudit() {
  return `
  <div class="page-head"><div><h1>Disclosure audit log</h1>
    <p class="sub">Every identity disclosure, NDA acceptance and sensitive-data event is recorded. Immutable on the live platform.</p></div></div>
  <div class="card"><table class="data">
    <tr><th style="width:150px">Timestamp</th><th style="width:170px">Event</th><th>Detail</th></tr>
    ${db.auditLog.map(a => `<tr><td class="mono" style="text-transform:none">${esc(a.ts)}</td><td><b>${esc(a.event)}</b></td><td>${esc(a.detail)}</td></tr>`).join("")}
  </table></div>`;
}

/* ============================================================
   MATCH ROOM (shared across roles)
   ============================================================ */
function viewMatch(id) {
  const m = matchById(id);
  if (!m) return emptyState("Match not found", "");
  const p = problem(m.problemId), pr = provider(m.providerId), o = org(p.buyerOrgId);
  const role = db.currentRole;
  const sl = shortlistFor(p.id);
  const rat = sl && sl.rationale[pr.id];
  const sharedTags = [...(p.tags.domain || []).filter(d => pr.domains.includes(d)), ...(p.tags.archetype || []).filter(a => pr.archetypes.includes(a))];
  const bothNda = m.ndaAccepted.buyer && m.ndaAccepted.provider;
  const buyerName = m.identityRevealed ? o.name : p.orgTypePublic + " (identity protected)";
  const myNdaDone = role === "provider" ? m.ndaAccepted.provider : m.ndaAccepted.buyer;
  const canReveal = !m.identityRevealed && (p.confidentiality <= 2 || (p.confidentiality === 3 && true) ) && (p.confidentiality < 4 || bothNda);

  const backHref = role === "curator" ? "#/curator" : role === "provider" ? "#/provider" : "#/buyer";
  const msgs = msgsFor(id);
  const fromLabel = { buyer: m.identityRevealed ? o.contactName.split(" ")[0] + " · buyer" : "Buyer (identity protected)", provider: pr.name, curator: "Axiom curator" };

  return `
  <a class="back" href="${backHref}">← Back</a>
  <div class="match-hero">
    <div class="glow"></div>
    <div class="orbs"><span class="match-orb cool">${m.identityRevealed ? esc(initials(o.name)) : "?"}</span><span class="match-orb warm">${esc(initials(pr.name))}</span></div>
    <h2>Mutual match confirmed</h2>
    <p>${esc(buyerName)} and ${esc(pr.name)} both opted in, and your curator approved the introduction. Technical chemistry, verified.</p>
  </div>

  <div class="two-col">
    <div>
      <div class="card">
        <div class="section-title">Path to first conversation</div>
        <div class="disclosure-steps">
          <div class="dstep ${bothNda ? "done" : ""}"><span class="dot">${bothNda ? "✓" : "1"}</span>
            <div class="grow"><h4>Confidentiality terms</h4>
            <p>Standard mutual NDA — or upload your own on the live platform. Buyer: ${m.ndaAccepted.buyer ? "accepted ✓" : "pending"} · Provider: ${m.ndaAccepted.provider ? "accepted ✓" : "pending"}</p></div>
            ${role !== "curator" && !myNdaDone ? `<button class="act-btn cool" data-action="accept-nda" data-match="${id}">Accept NDA</button>` : ""}
          </div>
          <div class="dstep ${m.identityRevealed ? "done" : ""}"><span class="dot">${m.identityRevealed ? "✓" : "2"}</span>
            <div class="grow"><h4>Private reveal</h4>
            <p>${m.identityRevealed ? "Identities disclosed to both parties. Logged in the audit trail." : CONF[p.confidentiality].name + " — the buyer confirms before identity is disclosed."}</p></div>
            ${!m.identityRevealed && role === "buyer" ? `<button class="act-btn primary" data-action="reveal-identity" data-match="${id}" ${p.confidentiality >= 4 && !bothNda ? "disabled title='NDA required first'" : ""}>Reveal identity</button>` : ""}
          </div>
          <div class="dstep ${m.callScheduled ? "done" : ""}"><span class="dot">${m.callScheduled ? "✓" : "3"}</span>
            <div class="grow"><h4>Introductory call</h4>
            <p>${m.callScheduled ? "Scheduled: " + esc(m.callScheduled) + " — your curator will open the call." : "A low-risk 30-minute call, facilitated by your curator."}</p></div>
            ${!m.callScheduled ? `<button class="act-btn" data-action="schedule-call" data-match="${id}">Schedule call</button>` : ""}
          </div>
          <div class="dstep ${m.outcome ? "done" : ""}"><span class="dot">${m.outcome ? "✓" : "4"}</span>
            <div class="grow"><h4>Outcome</h4>
            <p>${m.outcome ? outcomeSummary(m.outcome) : "After the call, record whether this progresses to a paid diagnostic engagement."}</p></div>
            ${!m.outcome && (role === "curator" || role === "buyer") ? `<button class="act-btn" data-action="record-outcome" data-match="${id}">Record outcome</button>` : ""}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section-title">Messages ${m.identityRevealed ? "" : `<span class="lock-badge">${ICON.lock} curator-mediated until reveal</span>`}</div>
        <div class="thread" id="thread">
          ${msgs.length ? msgs.map(msg => `<div class="msg ${msg.from}"><span class="who">${esc(fromLabel[msg.from])}${msg.mediated ? " · via curator" : ""}</span>${esc(msg.text)}<span class="ts">${esc(msg.ts)}</span></div>`).join("") : `<p style="color:var(--muted);font-size:0.86rem;text-align:center;padding:16px">No messages yet. ${m.identityRevealed ? "Say hello." : "Messages are relayed by your curator until identities are revealed."}</p>`}
        </div>
        <form class="composer" id="composer" data-match="${id}">
          <input type="text" name="text" placeholder="${role === "curator" ? "Message both parties as curator…" : m.identityRevealed ? "Write a message…" : "Write a message — your curator will relay it…"}" autocomplete="off">
          <button class="btn btn-light btn-sm" type="submit">Send</button>
        </form>
        <p style="font-size:0.72rem;color:var(--muted);margin-top:8px">File attachments are permission-controlled and virus-scanned on the live platform. Use the flag icon to report any concern to your curator.</p>
      </div>
    </div>

    <div>
      <div class="card">
        <div class="section-title">Why you match</div>
        ${rat ? ring(rat.score, "Compatibility") : ""}
        ${sharedTags.length ? `<div style="margin:14px 0"><span class="mono" style="color:var(--muted)">Shared signals</span><div class="chips" style="margin-top:6px">${sharedTags.map(t => `<span class="chip shared">${esc(t)}</span>`).join("")}</div></div>` : ""}
        ${rat && rat.reasons.length ? `<ul class="reasons">${rat.reasons.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
        <hr class="divider">
        <div class="meta" style="grid-template-columns:1fr">
          <div><span>Problem</span>${esc(p.title)}</div>
          <div><span>Buyer</span>${esc(buyerName)}</div>
          <div><span>Provider</span>${esc(pr.name)}</div>
          <div><span>Confidentiality</span>${esc(CONF[p.confidentiality].name)}</div>
          <div><span>Curator</span>${esc(db.demo.curatorName)} — <a href="#" data-action="ask-curator" style="color:var(--cool)">contact</a></div>
        </div>
      </div>
      ${m.outcome ? `<div class="card"><div class="section-title">Recorded outcome</div><table class="data">
        <tr><th>Intro call</th><td>${m.outcome.introCall ? "Completed" : "—"}</td></tr>
        <tr><th>Paid diagnostic</th><td>${m.outcome.diagnosticStarted ? "Started" : m.outcome.diagnosticProposed ? "Proposed" : "—"}</td></tr>
        <tr><th>Value band</th><td>${esc(m.outcome.valueBand || "—")}</td></tr>
        <tr><th>Buyer satisfaction</th><td>${"★".repeat(m.outcome.buyerSat || 0)}</td></tr>
        <tr><th>Curator assessment</th><td>${esc(m.outcome.curatorAssessment || "—")}</td></tr>
      </table></div>` : ""}
    </div>
  </div>`;
}

function initials(name) { return name.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase(); }
function outcomeSummary(o) {
  if (o.noProgress) return "No progression — " + (o.reason || "reason recorded");
  const bits = [];
  if (o.introCall) bits.push("intro call completed");
  if (o.diagnosticStarted) bits.push("paid diagnostic started (" + o.valueBand + ")");
  else if (o.diagnosticProposed) bits.push("paid diagnostic proposed");
  if (o.programmeStarted) bits.push("full programme started");
  if (o.referral) bits.push("referral generated");
  return bits.join(" · ") || "recorded";
}

/* ============================================================
   RENDER DISPATCHER
   ============================================================ */
function render() {
  const root = document.getElementById("root");
  const seg = route();
  window.scrollTo(0, 0);

  if (seg.length === 0) { root.innerHTML = viewLanding(); return; }

  const section = seg[0];
  if (["buyer", "provider", "curator"].includes(section) && db.currentRole !== section && seg.length === 1) {
    // entering a role area directly sets the role
    db.currentRole = section; saveDb();
  }
  if (section === "match") {
    root.innerHTML = appShell(viewMatch(seg[1]), null);
    scrollThread();
    return;
  }

  let content = "", active = "#/" + section;
  if (section === "buyer") {
    if (seg[1] === "new") { content = viewBuyerNew(); active = "#/buyer/new"; }
    else if (seg[1] === "problem") content = viewBuyerProblem(seg[2]);
    else content = viewBuyerHome();
    if (db.currentRole !== "buyer") { db.currentRole = "buyer"; saveDb(); }
  } else if (section === "provider") {
    if (seg[1] === "profile") { content = viewProviderProfile(); active = "#/provider/profile"; }
    else content = viewProviderHome();
    if (db.currentRole !== "provider") { db.currentRole = "provider"; saveDb(); }
  } else if (section === "curator") {
    if (seg[1] === "review") content = viewCuratorReview(seg[2]);
    else if (seg[1] === "shortlist") content = viewCuratorShortlist(seg[2]);
    else if (seg[1] === "provider") content = viewCuratorProvider(seg[2]);
    else if (seg[1] === "audit") { content = viewCuratorAudit(); active = "#/curator/audit"; }
    else content = viewCuratorHome();
    if (db.currentRole !== "curator") { db.currentRole = "curator"; saveDb(); }
  } else {
    content = viewLanding(); root.innerHTML = content; return;
  }
  root.innerHTML = appShell(content, active);
}

function scrollThread() {
  const t = document.getElementById("thread");
  if (t) t.scrollTop = t.scrollHeight;
}

/* ============================================================
   EVENT DELEGATION
   ============================================================ */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-action]");
  if (!a) return;
  const act = a.dataset.action;

  // links that also carry an action (landing CTAs) still navigate; only preventDefault for real buttons
  const isPlainAnchor = a.tagName === "A" && a.getAttribute("href") && a.getAttribute("href") !== "#";

  switch (act) {
    case "close-modal":
      if (e.target.closest("[data-stop]") && e.target.closest("[data-stop]") !== e.target && !e.target.dataset.action) return;
      if (e.target === a || e.target.dataset.action === "close-modal") closeModal();
      return;

    case "switch-role": return; // handled on change

    case "reset-demo":
      openModal(`<h3>Reset the demo?</h3><p class="sub">This clears anything you've changed and restores the original seeded scenario.</p>
        <div class="btn-row"><button class="btn btn-outline" data-action="close-modal">Cancel</button><button class="btn btn-light" data-action="do-reset">Reset data</button></div>`);
      return;
    case "do-reset": closeModal(); resetDb(); return;

    case "demo-guide":
      openModal(`<h3>Demo the full loop</h3><p class="sub">One browser plays all three roles against a shared local dataset. A good walkthrough:</p>
        <ol class="reasons" style="font-size:0.9rem;line-height:1.7">
          <li><b>Buyer</b> → open “Cold-plate cooling loop loses prime” and mark a provider <em>Interested</em>.</li>
          <li>Switch to <b>Provider</b> (Fluidic Insight Labs) → the same problem is waiting; mark it <em>Interested</em>.</li>
          <li>Switch to <b>Curator</b> → an introduction is now awaiting approval. Approve it to create a match.</li>
          <li>Open the <b>match room</b> → accept the NDA, reveal identity, schedule a call, exchange messages.</li>
          <li>As <b>Curator</b>, review a new problem, tag it, and build a shortlist with the assist-scores.</li>
        </ol>
        <div class="btn-row"><button class="btn btn-cool" data-action="close-modal">Got it</button></div>`);
      return;

    case "enter-demo": case "enter-buyer": case "enter-provider":
      // anchors handle navigation; just let them through
      return;

    case "buyer-respond": {
      const { problem: pid, provider: prid, resp } = a.dataset;
      const sl = shortlistFor(pid);
      sl.buyerResponses[prid] = resp;
      saveDb();
      const msg = { interested: "Interest registered — we'll let you know if the provider is interested too.", maybe: "Saved as “maybe”.", pass: "Marked as passed." }[resp];
      toast(msg);
      maybeNotifyMutual(sl, prid);
      render();
      return;
    }
    case "buyer-clear": {
      const { problem: pid, provider: prid } = a.dataset;
      delete shortlistFor(pid).buyerResponses[prid]; saveDb(); render(); return;
    }

    case "provider-respond": {
      const { shortlist: sid, resp } = a.dataset;
      const sl = db.shortlists.find(s => s.id === sid);
      if (resp === "interested") {
        openModal(`<h3>Express interest</h3><p class="sub">Add an optional first question or note — the buyer sees this alongside your interest. It sets the tone for a good first conversation.</p>
          <form id="prov-interest" data-shortlist="${sid}">
            <label class="f"><span>Opening note or question <small>(optional)</small></span><textarea name="note" placeholder="e.g. Does the variance correlate with batch or with unit serial?"></textarea></label>
            <div class="btn-row"><button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-warm">Express interest</button></div>
          </form>`);
      } else {
        sl.providerResponses[db.demo.providerId] = { resp, note: "" };
        saveDb(); toast(resp === "possibly" ? "Marked possibly relevant." : "Declined — no penalty applied."); render();
      }
      return;
    }
    case "provider-clear": {
      const sl = db.shortlists.find(s => s.id === a.dataset.shortlist);
      delete sl.providerResponses[db.demo.providerId]; saveDb(); render(); return;
    }

    case "approve-intro": {
      const { shortlist: sid, provider: prid } = a.dataset;
      const sl = db.shortlists.find(s => s.id === sid);
      const p = problem(sl.problemId);
      const m = {
        id: uid("m"), problemId: p.id, providerId: prid, status: "active",
        createdAt: nowTs().slice(0, 10),
        ndaAccepted: { buyer: false, provider: false }, identityRevealed: false,
        callScheduled: null, outcome: null
      };
      db.matches.push(m);
      p.status = "matched";
      db.messages.push({ id: uid("msg"), matchId: m.id, from: "curator",
        text: `Introducing ${org(p.buyerOrgId).orgTypePublic} and ${provider(prid).name}. You both expressed interest — I'll relay messages until identities are revealed. A good first step is to agree confidentiality terms below.`,
        ts: nowTs(), mediated: false });
      db.auditLog.unshift({ ts: nowTs(), event: "Match created", detail: `${p.title} — mutual interest approved by curator` });
      saveDb();
      toast("Introduction approved — match created");
      nav("#/match/" + m.id);
      return;
    }

    case "accept-nda": {
      const m = matchById(a.dataset.match);
      const who = db.currentRole === "provider" ? "provider" : "buyer";
      m.ndaAccepted[who] = true;
      db.auditLog.unshift({ ts: nowTs(), event: "NDA accepted", detail: `Match ${m.id} — ${who} accepted the standard mutual NDA` });
      if (m.ndaAccepted.buyer && m.ndaAccepted.provider)
        db.messages.push({ id: uid("msg"), matchId: m.id, from: "curator", text: "Both parties have accepted the mutual NDA. You're cleared to reveal identities and share detail under its terms.", ts: nowTs(), mediated: false });
      saveDb(); toast("NDA accepted"); render(); return;
    }

    case "reveal-identity": {
      const m = matchById(a.dataset.match);
      const p = problem(m.problemId);
      if (p.confidentiality >= 4 && !(m.ndaAccepted.buyer && m.ndaAccepted.provider)) { toast("An NDA is required before identities can be revealed at Level 4."); return; }
      openModal(`<h3>Reveal your identity?</h3><p class="sub">${esc(org(p.buyerOrgId).name)} will become visible to ${esc(provider(m.providerId).name)}. This is logged in the audit trail and cannot be undone.</p>
        <div class="btn-row"><button class="btn btn-outline" data-action="close-modal">Not yet</button><button class="btn btn-cool" data-action="do-reveal" data-match="${m.id}">Reveal identity</button></div>`);
      return;
    }
    case "do-reveal": {
      const m = matchById(a.dataset.match); const p = problem(m.problemId);
      m.identityRevealed = true;
      db.auditLog.unshift({ ts: nowTs(), event: "Identity disclosed", detail: `${p.title} ↔ ${provider(m.providerId).name} — ${CONF[p.confidentiality].name}, buyer confirmed` });
      db.messages.push({ id: uid("msg"), matchId: m.id, from: "curator", text: `Identities are now visible to both parties. Over to you — I'll stay available if you need me.`, ts: nowTs(), mediated: false });
      saveDb(); closeModal(); toast("Identity revealed"); render(); return;
    }

    case "schedule-call": {
      const m = matchById(a.dataset.match);
      const d = new Date(Date.now() + 4 * 864e5); const when = d.toISOString().slice(0, 10) + " 14:00 (video)";
      m.callScheduled = when;
      db.messages.push({ id: uid("msg"), matchId: m.id, from: "curator", text: `I've scheduled your introductory call for ${when}. I'll open the call and hand over once you're both settled.`, ts: nowTs(), mediated: false });
      saveDb(); toast("Introductory call scheduled"); render(); return;
    }

    case "record-outcome": {
      const m = matchById(a.dataset.match);
      openModal(`<h3>Record outcome</h3><p class="sub">Captured for the buyer, the provider and Axiom's own learning.</p>
        <form id="outcome-form" data-match="${m.id}">
          <label class="f"><span>Progression</span><select name="progress">
            <option value="diagnostic">Paid diagnostic engagement started</option>
            <option value="proposed">Diagnostic proposed, not yet started</option>
            <option value="programme">Full programme started</option>
            <option value="none">No progression</option></select></label>
          <label class="f"><span>Value band</span><select name="valueBand"><option>Under £10k</option><option>£10k–£25k</option><option>£25k–£50k</option><option>£50k–£150k</option><option>£150k+</option><option>n/a</option></select></label>
          <label class="f"><span>Buyer satisfaction</span><select name="buyerSat"><option value="5">★★★★★</option><option value="4">★★★★</option><option value="3">★★★</option><option value="2">★★</option><option value="1">★</option></select></label>
          <label class="f"><span>Curator assessment</span><textarea name="assessment" placeholder="What worked, what to watch."></textarea></label>
          <label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="referral" style="width:auto"> <span style="margin:0">A referral was generated</span></label>
          <div class="btn-row"><button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-cool">Save outcome</button></div>
        </form>`);
      return;
    }

    case "approve-provider": {
      const pr = provider(a.dataset.provider);
      const note = (document.getElementById("prov-note") || {}).value || "";
      pr.status = "approved"; pr.curatorNote = note;
      if (!pr.trust.includes("Evidence reviewed")) pr.trust.push("Evidence reviewed");
      db.auditLog.unshift({ ts: nowTs(), event: "Provider approved", detail: `${pr.name} admitted to the pilot network` });
      saveDb(); toast(pr.name + " approved for the pilot network"); nav("#/curator"); return;
    }
    case "reject-provider": {
      toast("Requested more evidence — provider notified (demo)"); return;
    }

    case "request-clarification":
      toast("Clarification request sent to the buyer (demo)"); closeModal(); return;

    case "ask-curator":
      if (isPlainAnchor) e.preventDefault();
      openModal(`<h3>Contact your curator</h3><p class="sub">${esc(db.demo.curatorName)} handles this match. In the demo, curator messaging is illustrative.</p>
        <div class="btn-row"><button class="btn btn-cool" data-action="close-modal">Close</button></div>`);
      return;

    case "withdraw": {
      const pid = a.dataset.problem;
      openModal(`<h3>Withdraw this problem?</h3><p class="sub">It will be removed from matching. Providers who were shortlisted are notified that it's no longer active.</p>
        <div class="btn-row"><button class="btn btn-outline" data-action="close-modal">Keep it</button><button class="btn btn-light" data-action="do-withdraw" data-problem="${pid}">Withdraw</button></div>`);
      return;
    }
    case "do-withdraw": {
      const pid = a.dataset.problem;
      db.problems = db.problems.filter(p => p.id !== pid);
      db.shortlists = db.shortlists.filter(s => s.problemId !== pid);
      saveDb(); closeModal(); toast("Problem withdrawn"); nav("#/buyer"); return;
    }
  }
});

/* selection highlight + role switch */
document.addEventListener("change", e => {
  if (e.target.matches('[data-action="switch-role"]')) {
    db.currentRole = e.target.value; saveDb();
    nav("#/" + e.target.value);
    if (location.hash === "#/" + e.target.value) render();
    return;
  }
  if (e.target.matches('#shortlist-form input[name="pick"]')) {
    const picks = [...document.querySelectorAll('#shortlist-form input[name="pick"]:checked')];
    if (picks.length > 3) { e.target.checked = false; toast("A shortlist is at most three providers."); }
    document.querySelectorAll('#shortlist-form [data-pick]').forEach(row => {
      row.classList.toggle("selected", row.querySelector("input").checked);
    });
  }
});

/* form submissions */
document.addEventListener("submit", e => {
  const form = e.target;
  e.preventDefault();

  if (form.id === "new-problem-form") {
    const f = new FormData(form);
    const o = org(db.demo.buyerOrgId);
    const domains = f.getAll("domains");
    const p = {
      id: uid("p"), buyerOrgId: db.demo.buyerOrgId,
      title: f.get("title"), symptom: f.get("symptom"), outcome: f.get("outcome"),
      why: f.get("why"), tried: f.get("tried"), evidenceAvailable: f.get("evidenceAvailable"),
      unknowns: f.get("unknowns"), stage: f.get("stage"), engagementType: f.get("engagementType"),
      urgency: f.get("urgency"), budgetBand: f.get("budgetBand"), geo: f.get("geo"),
      regulatory: f.get("regulatory"), domains,
      confidentiality: Number(f.get("confidentiality")),
      status: "in_review",
      sectorPublic: o.sector, orgTypePublic: o.orgType,
      tags: { domain: domains, archetype: [], stage: f.get("stage"), engagement: f.get("engagementType") },
      curatorNote: "", createdAt: nowTs().slice(0, 10)
    };
    db.problems.push(p); saveDb();
    toast("Submitted — a curator will structure it into an anonymised card");
    nav("#/buyer");
    return;
  }

  if (form.id === "curator-review-form") {
    const f = new FormData(form);
    const p = problem(form.dataset.problem);
    p.title = f.get("title"); p.symptom = f.get("symptom"); p.curatorNote = f.get("curatorNote");
    const domain = f.getAll("domain"), archetype = f.getAll("archetype");
    p.domains = domain;
    p.tags = { domain, archetype, stage: f.get("stage"), engagement: f.get("engagement") };
    p.stage = f.get("stage"); p.engagementType = f.get("engagement");
    p.status = "approved"; saveDb();
    toast("Problem card approved — ready to shortlist");
    nav("#/curator/shortlist/" + p.id);
    return;
  }

  if (form.id === "shortlist-form") {
    const picks = [...form.querySelectorAll('input[name="pick"]:checked')].map(i => i.value);
    if (!picks.length) { toast("Select at least one provider."); return; }
    if (picks.length > 3) { toast("At most three providers."); return; }
    const p = problem(form.dataset.problem);
    const note = new FormData(form).get("note");
    const rationale = {};
    picks.forEach(pid => { rationale[pid] = scoreMatch(p, provider(pid)); });
    const existing = shortlistFor(p.id);
    if (existing) { existing.providerIds = picks; existing.rationale = rationale; existing.status = "sent"; existing.sentAt = nowTs().slice(0,10); existing.buyerResponses = {}; existing.providerResponses = {}; }
    else db.shortlists.push({ id: uid("s"), problemId: p.id, status: "sent", sentAt: nowTs().slice(0,10), providerIds: picks, rationale, buyerResponses: {}, providerResponses: {}, curatorRationale: note });
    p.status = "shortlist_sent"; saveDb();
    toast("Shortlist of " + picks.length + " sent to the buyer");
    nav("#/curator");
    return;
  }

  if (form.id === "prov-interest") {
    const sl = db.shortlists.find(s => s.id === form.dataset.shortlist);
    const note = new FormData(form).get("note");
    sl.providerResponses[db.demo.providerId] = { resp: "interested", note };
    saveDb(); closeModal(); toast("Interest sent to the buyer");
    maybeNotifyMutual(sl, db.demo.providerId);
    render();
    return;
  }

  if (form.id === "outcome-form") {
    const f = new FormData(form);
    const m = matchById(form.dataset.match);
    const prog = f.get("progress");
    m.outcome = {
      introCall: true, nda: true,
      diagnosticProposed: prog === "proposed" || prog === "diagnostic",
      diagnosticStarted: prog === "diagnostic" || prog === "programme",
      programmeStarted: prog === "programme",
      noProgress: prog === "none",
      valueBand: f.get("valueBand"),
      buyerSat: Number(f.get("buyerSat")),
      curatorAssessment: f.get("assessment"),
      referral: !!f.get("referral")
    };
    m.status = "closed";
    problem(m.problemId).status = "closed";
    saveDb(); closeModal(); toast("Outcome recorded"); render();
    return;
  }

  if (form.id === "composer") {
    const input = form.querySelector('input[name="text"]');
    const text = input.value.trim();
    if (!text) return;
    const m = matchById(form.dataset.match);
    db.messages.push({ id: uid("msg"), matchId: m.id, from: db.currentRole, text, ts: nowTs(), mediated: !m.identityRevealed && db.currentRole !== "curator" });
    saveDb(); render(); scrollThread();
    return;
  }
});

function maybeNotifyMutual(sl, prid) {
  const b = sl.buyerResponses[prid], pr = sl.providerResponses[prid];
  if (b === "interested" && pr && pr.resp === "interested" && !matchFor(sl.problemId, prid)) {
    setTimeout(() => toast("Mutual interest — now awaiting curator approval"), 700);
  }
}

/* ---------- init ---------- */
loadDb();
if (!location.hash) location.hash = "#/";
render();

})();
