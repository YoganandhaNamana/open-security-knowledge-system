import React from "react";
import "./NetworkingHubLauncher.css";

type NetworkingModuleId = "NET-101" | "NET-102";

type Props = {
  moduleId: NetworkingModuleId;
  compact?: boolean;
};

/**
 * Launches the static Networking Field School installed under frontend/public.
 * This is a supplementary learning path, not a new canonical curriculum module.
 */
export function NetworkingHubLauncher({ moduleId, compact = false }: Props) {
  const href = `${import.meta.env.BASE_URL}networking-hub/index.html?module=${moduleId}`;
  return (
    <section className={`osks-networking-launcher${compact ? " is-compact" : ""}`} aria-labelledby={`networking-hub-${moduleId}`}>
      <div className="osks-networking-launcher__eyebrow">SUPPLEMENTARY PRACTICE</div>
      <h3 id={`networking-hub-${moduleId}`}>Networking Field School</h3>
      <p>Open ten guided chapters, interactive packet-flow simulators and practical lab checklists mapped to {moduleId}.</p>
      <a className="osks-networking-launcher__link" href={href}>
        Open networking learning hub <span aria-hidden="true">→</span>
      </a>
      <small>Local-first learning aid · Simulations are educational models, not live network tests.</small>
    </section>
  );
}
