"use client";

import { Overlay } from "@/components/shared/Overlay";
import { Button } from "@/components/shadcn/button";

export interface PaymentRuleProps {
  open: boolean;
  onClose: () => void;
}

const STEPS: ReadonlyArray<{ title: string; text: string }> = [
  {
    title: "Set up the FIRST Dashboard",
    text: "Create accounts, and have two adult Lead Coaches complete Youth Protection screening.",
  },
  {
    title: "Register the team, but don’t pay",
    text: "Registering creates your team number and an unpaid invoice.",
  },
  {
    title: "Apply for grants",
    text: "Apply through the FIRST Dashboard and to external sponsors (use this directory’s filters).",
  },
  {
    title: "Wait for award decisions",
    text: "FIRST applies awarded grants as invoice credits; some grants are paid as regrant checks after a W-9 is on file.",
  },
  {
    title: "Pay the remaining balance",
    text: "Once credits are applied, pay what’s left before your program’s registration deadline.",
  },
  {
    title: "Order from the FIRST Storefront",
    text: "Buy kits and parts after credits post, so Storefront credits aren’t lost.",
  },
];

export function PaymentRule({ open, onClose }: PaymentRuleProps) {
  return (
    <Overlay
      open={open}
      onClose={onClose}
      place="center"
      title="The rookie payment rule"
      footer={<Button onClick={onClose}>Got it</Button>}
    >
      <p className="dt-rule">
        Many FIRST grants are applied as a credit to your team’s registration invoice. If you pay the invoice before
        you’re awarded, those grants can no longer be applied, and the money is usually forfeited rather than refunded.
      </p>

      <section className="dt-section" aria-labelledby="dt-timeline">
        <h3 id="dt-timeline">Rookie financial timeline</h3>
        <ol className="dt-steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <p className="dt-step-title">{step.title}</p>
              <p className="dt-step-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="dt-note">Always confirm the exact rules on each grant’s page and in your FIRST Dashboard.</p>
    </Overlay>
  );
}
