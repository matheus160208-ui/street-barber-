import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ActionForm } from "@/components/admin/ActionForm";
import { TextField } from "@/components/admin/Fields";
import { requestPasswordResetAction } from "../_actions/auth";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecoverPage() {
  return (
    <main className="auth">
      <div className="auth__card">
        <div className="auth__brand">
          <Logo height={110} />
          <p>Painel administrativo</p>
        </div>
        <h1>Recuperar senha</h1>
        <p className="auth__text">Enviaremos um link para o e-mail do administrador criar uma nova senha.</p>
        <ActionForm action={requestPasswordResetAction} submitLabel="Enviar link" pendingLabel="Enviando…" resetOnSuccess>
          <TextField label="E-mail" name="email" type="email" autoComplete="username" required />
        </ActionForm>
        <Link href="/admin/login" className="auth__link">
          Voltar ao login
        </Link>
      </div>
    </main>
  );
}
