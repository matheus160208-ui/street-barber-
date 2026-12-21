import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";
import { ActionForm } from "@/components/admin/ActionForm";
import { TextField } from "@/components/admin/Fields";
import { setNewPasswordAction } from "../_actions/auth";

export const metadata: Metadata = { title: "Nova senha" };

export default function NewPasswordPage() {
  return (
    <main className="auth">
      <div className="auth__card">
        <div className="auth__brand">
          <Logo height={110} />
          <p>Painel administrativo</p>
        </div>
        <h1>Criar nova senha</h1>
        <p className="auth__text">Mínimo de 12 caracteres, com letras e números.</p>
        <ActionForm action={setNewPasswordAction} submitLabel="Salvar senha">
          <TextField label="Nova senha" name="password" type="password" autoComplete="new-password" minLength={12} required />
          <TextField label="Repita a senha" name="confirm" type="password" autoComplete="new-password" minLength={12} required />
        </ActionForm>
      </div>
    </main>
  );
}
