"use client";

import { useActionState, useEffect, useRef } from "react";
import type { ActionState } from "@/lib/admin/form";

type Props = {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  secondary?: React.ReactNode;
};

/** Formulário com feedback acessível (aria-live) e estado de envio. */
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Salvando…",
  className,
  resetOnSuccess,
  onSuccess,
  secondary,
}: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      if (resetOnSuccess) ref.current?.reset();
      onSuccess?.();
    }
  }, [state, resetOnSuccess, onSuccess]);

  return (
    <form ref={ref} action={formAction} className={`aform ${className ?? ""}`}>
      {children}
      <div className="aform__foot">
        <button type="submit" className="abtn abtn--primary" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </button>
        {secondary}
        <p className={`aform__status ${state ? (state.ok ? "is-ok" : "is-error") : ""}`} role="status" aria-live="polite">
          {state?.message}
        </p>
      </div>
    </form>
  );
}

export function ConfirmButton({
  children,
  message,
  className = "abtn abtn--danger abtn--small",
}: {
  children: React.ReactNode;
  message: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
