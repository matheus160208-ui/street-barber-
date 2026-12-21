import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { ActionForm } from "@/components/admin/ActionForm";
import { TextField } from "@/components/admin/Fields";
import { loginAction } from "../_actions/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Entrar" };

const NOTICES: Record<string, string> = {
  saiu: "Você saiu do painel.",
  expirou: "Sessão encerrada por inatividade. Entre novamente.",
  link: "Link inválido ou expirado. Solicite um novo.",
};

async function Notice({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const key = Object.keys(NOTICES).find((k) => sp[k] !== undefined);
  return key ? <p className="auth__notice">{NOTICES[key]}</p> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="auth">
      <div className="auth__card">
        <div className="auth__brand">
          <Logo height={110} />
          <p>Painel administrativo</p>
        </div>
        <h1>Entrar</h1>
        <Suspense>
          <Notice searchParams={searchParams as Promise<Record<string, string | undefined>>} />
        </Suspense>
        {!isSupabaseConfigured && (
          <p className="auth__notice auth__notice--warn">
            Banco de dados não configurado. Preencha as variáveis do Supabase no <code>.env.local</code>.
          </p>
        )}
        <ActionForm action={loginAction} submitLabel="Entrar" pendingLabel="Entrando…">
          <TextField label="E-mail" name="email" type="email" autoComplete="username" required />
          <TextField label="Senha" name="password" type="password" autoComplete="current-password" required />
        </ActionForm>
        <Link href="/admin/recuperar-senha" className="auth__link">
          Esqueci minha senha
        </Link>
      </div>
    </main>
  );
}
