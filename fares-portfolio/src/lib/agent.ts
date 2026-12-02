"use client";

import { createAgent, registerTools } from "@ui-sdk/react/agent";

const portfolioAgent = createAgent({
  allow: (step) => {
    if (!step.confirm) return true;
    if (typeof window === "undefined") return false;
    return window.confirm(step.confirm);
  },
});

function registerPortfolioAgentTools() {
  return registerTools(portfolioAgent, { allow: () => true });
}

export { portfolioAgent, registerPortfolioAgentTools };
