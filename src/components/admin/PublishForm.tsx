import { publishAction } from "@/app/admin/_actions/publish";
import { ActionForm } from "./ActionForm";
import { TextField } from "./Fields";

export function PublishForm({ compact }: { compact?: boolean }) {
  return (
    <ActionForm action={publishAction} submitLabel="Publicar no site" pendingLabel="Publicando…" resetOnSuccess>
      {!compact && <p className="muted">Publica TODO o rascunho atual (serviços, planos, galeria, avaliações, textos e configurações).</p>}
      <TextField label="Nota da versão (opcional)" name="note" maxLength={200} placeholder="ex.: novos preços de serviços" />
    </ActionForm>
  );
}
