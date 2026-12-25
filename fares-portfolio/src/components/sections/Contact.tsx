"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@ui-sdk/react/button";
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import { toast } from "@ui-sdk/react/toast";
import CapStop from "@/components/ui/CapStop";
import { LinkedinIcon } from "@/components/ui/Icons";
import { Copy, Mail, MapPin, Phone } from "lucide-react";

const WHATSAPP_URL = "https://wa.me/201064540407";

const contactChannels = [
  {
    id: "email",
    icon: Mail,
    text: "farsagwa9@gmail.com",
    href: "mailto:farsagwa9@gmail.com",
    external: false,
    copyLabel: "Copy email address",
    copyValue: "farsagwa9@gmail.com",
  },
  {
    id: "phone",
    icon: Phone,
    text: "+20 106 454 0407 (WhatsApp)",
    href: WHATSAPP_URL,
    external: true,
    copyLabel: "Copy phone number",
    copyValue: "+201064540407",
  },
  {
    id: "linkedin",
    icon: LinkedinIcon,
    text: "linkedin.com/in/fares-mohamed-dotnet",
    href: "https://www.linkedin.com/in/fares-mohamed-dotnet/",
    external: true,
    copyLabel: null,
    copyValue: null,
  },
  {
    id: "location",
    icon: MapPin,
    text: "Cairo, Egypt",
    href: null,
    external: false,
    copyLabel: null,
    copyValue: null,
  },
] as const;

type ContactProps = {
  onSend?: (payload: { email: string; message: string }) => void;
};

export default function Contact({ onSend }: ContactProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleCopy(label: string, value: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    toast.success("Copied to clipboard", { description: `${label}: ${value}` });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedEmail || !trimmedMessage) return;

    if (onSend) {
      onSend({ email: trimmedEmail, message: trimmedMessage });
    } else {
      const text = encodeURIComponent(`Hi Fares, I'm writing from your portfolio.\n\n${trimmedMessage}\n\nMy email: ${trimmedEmail}`);
      window.open(`${WHATSAPP_URL}?text=${text}`, "_blank", "noopener,noreferrer");
    }

    toast.success("Message prepared", {
      description: "It is written in WhatsApp. Press send there.",
    });
    setEmail("");
    setMessage("");
  }

  return (
    <section id="contact" className="w-full py-32 bg-[radial-gradient(ellipse_70%_90%_at_85%_60%,var(--color-wine-800),transparent)] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-16 lg:gap-24">
        <div className="relative w-full md:w-[45%]">
          <CapStop id="contact" className="absolute -top-16 right-0 w-24 md:-top-24 md:-right-20 md:w-36 lg:-right-24" />
          <motion.div
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            whileInView={{ clipPath: "inset(0 0% 0 0)" }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-accent text-sm tracking-widest uppercase mb-6 inline-block"
          >
            ( GET IN TOUCH )
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="font-heading text-4xl md:text-6xl font-bold mb-12"
          >
            Let&apos;s build the <br /> future together.
          </motion.h2>

          <div className="flex flex-col gap-6">
            {contactChannels.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group flex items-center gap-4 text-cream/75 hover:text-accent transition-colors w-fit"
              >
                <div className="p-3 bg-wine-900 border border-wine-700 rounded-lg group-hover:border-accent/50 transition-colors">
                  <item.icon size={20} aria-hidden="true" />
                </div>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="font-mono text-sm md:text-base focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
                  >
                    {item.text}
                  </a>
                ) : (
                  <span className="font-mono text-sm md:text-base">{item.text}</span>
                )}
                {item.copyLabel && item.copyValue && (
                  <Button
                    aria-label={item.copyLabel}
                    onClick={() => handleCopy(item.id, item.copyValue)}
                    className="p-2 rounded-lg border border-cream/15 bg-cream/5 text-cream/75 hover:border-accent hover:text-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 140, rotateX: 50, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 1200, transformOrigin: "50% 100%" }}
          className="w-full md:w-[55%]"
        >
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 bg-linear-to-br from-wine-600 to-wine-800 p-8 md:p-12 rounded-3xl border border-wine-500/60"
          >
            <Field name="email" className="flex flex-col gap-2">
              <FieldLabel className="font-mono text-sm text-accent data-invalid:text-red-400">
                Your Email
              </FieldLabel>
              <Input
                type="email"
                autoComplete="email"
                required
                value={email}
                onValueChange={setEmail}
                placeholder="john@example.com"
                className="bg-wine-950/85 border border-wine-500/60 rounded-lg px-4 py-3 text-cream placeholder:text-cream/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-invalid:border-red-400"
              />
              <FieldError match="valueMissing" className="text-xs font-mono text-red-400">
                Enter your email address.
              </FieldError>
              <FieldError match="typeMismatch" className="text-xs font-mono text-red-400">
                Enter a valid email address like john@example.com.
              </FieldError>
            </Field>

            <Field name="message" className="flex flex-col gap-2">
              <FieldLabel className="font-mono text-sm text-accent data-invalid:text-red-400">
                Project Message
              </FieldLabel>
              <Textarea
                required
                rows={5}
                autoResize
                value={message}
                onValueChange={setMessage}
                placeholder="How can I help you?"
                className="bg-wine-950/85 border border-wine-500/60 rounded-lg px-4 py-3 text-cream placeholder:text-cream/60 transition-colors min-h-[140px] max-h-[320px] resize-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-invalid:border-red-400"
              />
              <FieldError match="valueMissing" className="text-xs font-mono text-red-400">
                Enter a message before sending.
              </FieldError>
            </Field>

            <Button
              type="submit"
              data-agent-confirm="Opens WhatsApp with this message written to Fares Mohamed"
              className="mt-4 bg-accent text-bg font-bold py-4 rounded-lg hover:shadow-[0_0_20px_rgba(240,189,87,0.4)] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Send Inquiry
            </Button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
