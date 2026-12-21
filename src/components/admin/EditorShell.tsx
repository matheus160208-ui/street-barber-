"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ActionForm } from "./ActionForm";
import type { ActionState } from "@/lib/admin/form";

type Props = {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  anchor: string;
  children: React.ReactNode;
  publishSlot: React.ReactNode;
};

/** Formulário da seção + pré-visualização desktop/celular que recarrega ao salvar. */
export function EditorShell({ action, anchor, children, publishSlot }: Props) {
  const [version, setVersion] = useState(0);
  const [device, setDevice] = useState<"desktop" | "mobile" | "both">("both");
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const src = `/admin/preview?v=${version}#${anchor}`;

  return (
    <div className="editor">
      <div className="editor__form">
        <ActionForm
          action={action}
          submitLabel="Salvar rascunho"
          onSuccess={reload}
          secondary={
            <a className="abtn abtn--ghost" href={`/admin/preview#${anchor}`} target="_blank" rel="noopener noreferrer">
              Pré-visualizar ↗
            </a>
          }
        >
          {children}
        </ActionForm>
        <div className="editor__publish">{publishSlot}</div>
      </div>
      <div className="editor__preview">
        <div className="editor__devices" role="group" aria-label="Dispositivo da pré-visualização">
          {(["both", "desktop", "mobile"] as const).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} className="chip-a" onClick={() => setDevice(d)}>
              {d === "both" ? "Ambos" : d === "desktop" ? "Desktop" : "Celular"}
            </button>
          ))}
          <button type="button" className="chip-a" onClick={reload}>
            Recarregar
          </button>
        </div>
        <div className={`editor__frames is-${device}`}>
          {device !== "mobile" && (
            <DesktopFrame>
              <iframe key={`d${version}`} src={src} title="Pré-visualização desktop" loading="lazy" />
            </DesktopFrame>
          )}
          {device !== "desktop" && (
            <div className="frame frame--mobile">
              <iframe key={`m${version}`} src={src} title="Pré-visualização celular" loading="lazy" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Moldura que reduz a página de 1280px para caber na largura disponível. */
function DesktopFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--fit", String(el.clientWidth / 1280));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="frame frame--desktop">
      {children}
    </div>
  );
}
