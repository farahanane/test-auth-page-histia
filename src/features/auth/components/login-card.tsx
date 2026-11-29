"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { LoginText } from "../auth-text";
import type { TwoFactorMethod } from "../lib/two-factor-methods";
import { AuthCard } from "./auth-card";
import type { FormNotice } from "./form-alert";
import { LegalLinks } from "./legal-links";
import { SignInForm } from "./sign-in-form";
import { SignUpForm } from "./sign-up-form";

type LoginTab = "signIn" | "signUp";

const TABS: readonly LoginTab[] = ["signIn", "signUp"];

interface LoginCardProps {
  text: LoginText;
  forgotPasswordHref: string;
  /** Message carried over from the second step (e.g. the attempt expired). */
  notice?: FormNotice;
  /** Sign-in without 2FA, or sign-up: the session is open. */
  onSignedIn: () => void;
  onTwoFactorRequired: (methods: TwoFactorMethod[]) => void;
}

/** One card for sign-in and sign-up, switched with tabs (no navigation). */
export const LoginCard = ({ text, forgotPasswordHref, notice, onSignedIn, onTwoFactorRequired }: LoginCardProps) => {
  const [activeTab, setActiveTab] = useState<LoginTab>("signIn");
  const tabRefs = useRef<Partial<Record<LoginTab, HTMLButtonElement>>>({});
  const id = useId();
  const tabId = (tab: LoginTab) => `${id}-${tab}-tab`;
  const panelId = `${id}-panel`;

  const selectTab = (tab: LoginTab) => {
    setActiveTab(tab);
    tabRefs.current[tab]?.focus();
  };

  // WAI-ARIA tabs pattern, automatic activation.
  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.indexOf(activeTab);
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % TABS.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + TABS.length) % TABS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = TABS.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const nextTab = TABS[nextIndex];
    if (nextTab) selectTab(nextTab);
  };

  const heading = text[activeTab];

  return (
    <AuthCard title={heading.title} subtitle={heading.subtitle}>
      <div className="flex flex-col gap-2xl">
        <div role="tablist" aria-label={text.tabs.label} onKeyDown={handleTabKeyDown} className="flex">
          {TABS.map((tab) => {
            const isActive = tab === activeTab;
            return (
              <button
                key={tab}
                ref={(element) => {
                  if (element) tabRefs.current[tab] = element;
                }}
                id={tabId(tab)}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={isActive ? panelId : undefined}
                tabIndex={isActive ? 0 : -1}
                onClick={() => selectTab(tab)}
                className={cn(
                  "flex-1 cursor-pointer border-b-2 pb-sm text-s font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-white/60 motion-reduce:transition-none",
                  isActive ? "border-primary text-white" : "border-white/20 text-white/60 hover:text-white",
                )}
              >
                {text.tabs[tab]}
              </button>
            );
          })}
        </div>
        <div role="tabpanel" id={panelId} aria-labelledby={tabId(activeTab)}>
          {activeTab === "signIn" ? (
            <SignInForm
              text={text}
              forgotPasswordHref={forgotPasswordHref}
              notice={notice}
              onSignedIn={onSignedIn}
              onTwoFactorRequired={onTwoFactorRequired}
            />
          ) : (
            <SignUpForm text={text} onSignedUp={onSignedIn} />
          )}
        </div>
        <LegalLinks text={text.legal} />
      </div>
    </AuthCard>
  );
};
