import * as React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createAgent, registerTools } from "@ui-sdk/react/agent";
import { toast } from "@ui-sdk/react/toast";
import { afterEach, describe, expect, test, vi } from "vitest";
import Navbar from "@/components/layout/Navbar";
import About from "@/components/sections/About";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import PortfolioToastRegion from "@/components/ui/PortfolioToastRegion";

vi.mock("next/image", () => ({
  default: (
    props: React.ImgHTMLAttributes<HTMLImageElement> & {
      fill?: boolean;
      priority?: boolean;
    }
  ) => {
    const { fill: _fill, priority: _priority, alt = "", ...rest } = props;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} {...rest} />;
  },
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

let approveConfirm = false;
const agent = createAgent({
  allow: (step) => !step.confirm || approveConfirm,
});

afterEach(() => {
  approveConfirm = false;
  toast.dismiss();
});

describe("Portfolio ui-sdk integration", () => {
  test("Navbar opens and closes Site Menu and Command Palette with focus return", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <>
        <Navbar onNavigate={onNavigate} />
        <PortfolioToastRegion />
      </>
    );

    const menuTrigger = screen.getByRole("button", { name: "Site Menu" });
    await user.click(menuTrigger);
    expect(screen.getByRole("dialog", { name: "Site Menu" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Dismiss Menu" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Site Menu" })).toBeNull();
    });
    expect(document.activeElement).toBe(menuTrigger);

    const paletteTrigger = screen.getByRole("button", { name: "Command Palette" });
    await user.click(paletteTrigger);
    expect(screen.getByRole("dialog", { name: "Command Palette" })).toBeTruthy();

    const searchInput = screen.getByRole("combobox", { name: "Filter commands" });
    await user.type(searchInput, "Contact");
    await user.click(screen.getByRole("option", { name: "Contact" }));
    expect(onNavigate).toHaveBeenCalledWith("#contact");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Command Palette" })).toBeNull();
    });
  });

  test("About technical skills tabs switch categories via keyboard", async () => {
    const user = userEvent.setup();
    render(<About />);

    const backendTab = screen.getByRole("tab", { name: "Backend & Arch" });
    expect(backendTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("CQRS (MediatR)")).toBeTruthy();

    backendTab.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");

    const aiTab = screen.getByRole("tab", { name: "AI & Testing" });
    expect(aiTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Antigravity IDE")).toBeTruthy();
    expect(screen.getByText("MCP Servers")).toBeTruthy();
  });

  test("Projects tabs filter Microservices, Web APIs, and MVC Apps via keyboard", async () => {
    const user = userEvent.setup();
    render(<Projects />);

    const allTab = screen.getByRole("tab", { name: "All Projects" });
    expect(allTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Intelligent Employment System (IES)")).toBeTruthy();
    expect(screen.getByText("E-Commerce Microservices Platform")).toBeTruthy();

    allTab.focus();
    await user.keyboard("{ArrowRight}");

    const microTab = screen.getByRole("tab", { name: "Microservices" });
    expect(microTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("E-Commerce Microservices Platform")).toBeTruthy();
    expect(screen.queryByText("Travel Booking System")).toBeNull();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Web APIs" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Fares Store API — E-Commerce Backend")).toBeTruthy();
    expect(screen.getByText("Articles Management API")).toBeTruthy();
    expect(screen.queryByText("Travel Booking System")).toBeNull();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "MVC Apps" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Travel Booking System")).toBeTruthy();
    expect(screen.queryByText("Fares Store API — E-Commerce Backend")).toBeNull();
  });

  test("Contact form validates required fields, shows updated email, submits, and shows copy toasts", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <>
        <Contact onSend={onSend} />
        <PortfolioToastRegion />
      </>
    );

    expect(screen.getByText("farsagwa9@gmail.com")).toBeTruthy();
    expect(screen.getByText("+20 106 454 0407 (WhatsApp)")).toBeTruthy();

    const submitButton = screen.getByRole("button", { name: "Send Inquiry" });
    expect(submitButton.hasAttribute("aria-disabled")).toBe(false);
    await user.click(submitButton);
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByText("Enter your email address.")).toBeTruthy();

    await user.type(screen.getByLabelText("Your Email"), "client@company.com");
    await user.type(screen.getByLabelText("Project Message"), "Need a .NET 10 backend API");
    await user.click(submitButton);

    expect(onSend).toHaveBeenCalledWith({
      email: "client@company.com",
      message: "Need a .NET 10 backend API",
    });
    expect(await screen.findByText("Message prepared")).toBeTruthy();
    expect((screen.getByLabelText("Your Email") as HTMLInputElement).value).toBe("");

    await user.click(screen.getByRole("button", { name: "Copy email address" }));
    expect(await screen.findByText("Copied to clipboard")).toBeTruthy();
  });

  test("Contact form opens WhatsApp with the message already written", async () => {
    const user = userEvent.setup();
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(<Contact />);

    await user.type(screen.getByLabelText("Your Email"), "client@company.com");
    await user.type(screen.getByLabelText("Project Message"), "Need an API & a dashboard");
    await user.click(screen.getByRole("button", { name: "Send Inquiry" }));

    const url = new URL(String(open.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe("https://wa.me/201064540407");
    expect(url.searchParams.get("text")).toContain("Need an API & a dashboard");
    expect(url.searchParams.get("text")).toContain("client@company.com");
    open.mockRestore();
  });

  test("a project's details open in a window and close with focus return", async () => {
    const user = userEvent.setup();
    render(<Projects />);

    const trigger = screen.getByRole("button", { name: "Project details: Travel Booking System" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Travel Booking System" });
    expect(within(dialog).getByRole("heading", { name: "The problem" })).toBeTruthy();
    expect(within(dialog).getByRole("heading", { name: "The solution" })).toBeTruthy();
    expect(within(dialog).getByRole("heading", { name: "Technologies" })).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "Close project details" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Travel Booking System" })).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
  });

  test("an agent can inspect skills, filter projects, fill contact fields, and confirm sending", async () => {
    const onSend = vi.fn();
    render(
      <>
        <Navbar onNavigate={vi.fn()} />
        <About />
        <Projects />
        <Contact onSend={onSend} />
        <PortfolioToastRegion />
      </>
    );

    const components = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== "more" &&
          entry.component !== "closed"
      );
    for (const entry of components) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toBeTruthy();
    }

    const labels = components.map((entry) => entry.label);
    for (const label of [
      "Command Palette",
      "Site Menu",
      "Technical Skill Categories",
      "Project Categories",
      "Your Email",
      "Project Message",
      "Send Inquiry",
      "Copy email address",
      "Copy phone number",
    ]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label);
    }

    const skillTabs = components.find((entry) => entry.label === "Technical Skill Categories");
    const aiSkillTab = skillTabs?.items?.find((item) => item.label === "AI & Testing");
    expect(aiSkillTab?.label).toBe("AI & Testing");

    const projectTabs = components.find((entry) => entry.label === "Project Categories");
    const microTab = projectTabs?.items?.find((item) => item.label === "Microservices");
    expect(microTab?.label).toBe("Microservices");

    const filterAndFill = await agent.act({
      steps: [
        { ref: "Technical Skill Categories", action: "setValue", args: [aiSkillTab!.label] },
        { ref: "Project Categories", action: "setValue", args: [microTab!.label] },
        { ref: "Your Email", action: "setValue", args: ["agent@example.com"] },
        {
          ref: "Project Message",
          action: "setValue",
          args: ["Hiring for ASP.NET Core role"],
        },
      ],
    });
    expect(filterAndFill.ok, filterAndFill.error?.message).toBe(true);

    const activeSkillsPanel = screen.getByRole("tabpanel", { name: "AI & Testing" });
    expect(within(activeSkillsPanel).getByText("Antigravity IDE")).toBeTruthy();

    const activeProjectsPanel = screen.getByRole("tabpanel", { name: "Microservices" });
    expect(within(activeProjectsPanel).getByText("E-Commerce Microservices Platform")).toBeTruthy();
    expect(within(activeProjectsPanel).queryByText("Travel Booking System")).toBeNull();

    expect((screen.getByLabelText("Your Email") as HTMLInputElement).value).toBe(
      "agent@example.com"
    );

    const sendStep = {
      steps: [{ ref: "Send Inquiry", action: "press" }],
    };
    const refused = await agent.act(sendStep);
    expect(refused.ok).toBe(false);
    expect(onSend).not.toHaveBeenCalled();

    approveConfirm = true;
    const approved = await agent.act(sendStep);
    expect(approved.ok, approved.error?.message).toBe(true);
    expect(onSend).toHaveBeenCalledWith({
      email: "agent@example.com",
      message: "Hiring for ASP.NET Core role",
    });
  });

  test("registerTools exposes snapshot tool through WebMCP modelContext", async () => {
    render(<Projects />);

    const tools = new Map<string, { execute: (input: object) => unknown }>();
    Object.assign(document, {
      modelContext: {
        registerTool: async (tool: {
          name: string;
          execute: (input: object) => unknown;
        }) => {
          tools.set(tool.name, tool);
        },
      },
    });

    const unregister = registerTools(agent, { allow: () => true });
    expect(await tools.get("snapshot")!.execute({})).toBeInstanceOf(Array);
    unregister();
  });
});
