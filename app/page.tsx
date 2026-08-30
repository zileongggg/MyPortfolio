"use client";

import { useState } from "react";

const projects = [
  {
    id: "mydebit",
    label: "01 / MyDebit",
    title: "Domestic payments, built for trust.",
    text: "Contributed to dependable payment experiences in Malaysia's domestic debit ecosystem. The work lives where engineering rigor matters most: resilient integrations, predictable processing, and production-ready quality.",
    tags: ["Java", "Integration", "Reliability"],
  },
  {
    id: "san",
    label: "02 / SAN ATM Network",
    title: "Keeping the cash network in motion.",
    text: "Built software for an interconnected ATM network, working on the systems that support secure, available, and observable financial journeys across participating institutions.",
    tags: ["Java", "Network Systems", "Observability"],
  },
  {
    id: "engine",
    label: "03 / Engineering console",
    title: "Designed for the hard parts.",
    text: "A Java-focused engineer who enjoys turning complex payment workflows into maintainable services—through careful APIs, robust tests, clear telemetry, and thoughtful operational design.",
    tags: ["Java", "APIs", "Distributed Systems"],
  },
];

export default function Home() {
  const [active, setActive] = useState<number | null>(null);
  const [sound, setSound] = useState(false);
  const selection = active === null ? null : projects[active];

  return (
    <main className="experience">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <nav className="topbar" aria-label="Primary navigation">
        <a className="wordmark" href="#home" aria-label="Portfolio home">Z<span>.</span>O</a>
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="mailto:hello@example.com">Connect</a>
        </div>
        <button className="sound" onClick={() => setSound(!sound)} aria-pressed={sound}>
          <i className={sound ? "is-on" : ""} /> {sound ? "Sound on" : "Sound off"}
        </button>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><b /> Kuala Lumpur, Malaysia <em>•</em> Payments infrastructure</p>
          <h1>Systems for<br /><span>money in motion.</span></h1>
          <p className="lede">Java fintech engineer helping build the invisible, reliable rails behind Malaysia&apos;s everyday payments.</p>
          <a className="explore" href="#work"><span>Explore the network</span><strong>↓</strong></a>
        </div>

        <div className="scene" aria-label="Interactive 3D payment network illustration">
          <div className="scene-ring ring-a" /><div className="scene-ring ring-b" />
          <div className="grid-floor" />
          <div className="map">
            <span className="land land-a" /><span className="land land-b" />
            <span className="route r1" /><span className="route r2" /><span className="route r3" />
          </div>
          <button className="node node-mydebit" onClick={() => setActive(0)} aria-label="Open MyDebit project"><span className="node-core">M</span><small>MYDEBIT</small></button>
          <button className="node node-san" onClick={() => setActive(1)} aria-label="Open SAN ATM Network project"><span className="node-core">A</span><small>SAN ATM</small></button>
          <button className="node node-engine" onClick={() => setActive(2)} aria-label="Open engineering profile"><span className="node-core">J</span><small>JAVA</small></button>
          <span className="pulse p1" /><span className="pulse p2" /><span className="pulse p3" />
          <p className="scene-hint">SELECT A NODE <span>↗</span></p>
        </div>
      </section>

      <section className="work" id="work">
        <p className="section-label">Selected nodes <span>( 03 )</span></p>
        <div className="project-list">
          {projects.map((project, index) => <button key={project.id} onClick={() => setActive(index)}><span>{project.label}</span><strong>{project.title}</strong><i>↗</i></button>)}
        </div>
      </section>

      <section className="about" id="about">
        <p className="section-label">Signal profile</p>
        <p>I work at the intersection of dependable software and the financial systems people rely on every day. From transaction paths to operational clarity, I care about making critical systems feel effortless.</p>
      </section>

      {selection && <div className="modal-wrap" role="dialog" aria-modal="true" aria-labelledby="project-title">
        <button className="modal-backdrop" onClick={() => setActive(null)} aria-label="Close project" />
        <article className="project-card">
          <button className="close" onClick={() => setActive(null)} aria-label="Close">×</button>
          <p className="eyebrow">{selection.label}</p>
          <h2 id="project-title">{selection.title}</h2>
          <p>{selection.text}</p>
          <div className="tags">{selection.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <small>Descriptions intentionally remain high-level and do not disclose confidential system details.</small>
        </article>
      </div>}
    </main>
  );
}
