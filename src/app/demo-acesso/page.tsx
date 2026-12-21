import type { Metadata } from "next";
import { Suspense } from "react";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: "Demonstração privada — Street Company",
  robots: { index: false, follow: false, nocache: true },
};

const MESSAGES: Record<string, string> = {
  senha: "Senha incorreta.",
  limite: "Muitas tentativas. Aguarde alguns minutos.",
  expirada: "Esta demonstração expirou. Solicite um novo acesso.",
  indisponivel: "Demonstração não configurada.",
};

async function Message({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const key = sp.expirada !== undefined ? "expirada" : typeof sp.erro === "string" ? sp.erro : null;
  return key && MESSAGES[key] ? (
    <p className="auth__notice" role="alert">
      {MESSAGES[key]}
    </p>
  ) : null;
}

export default function DemoAccessPage({ searchParams }: PageProps<"/demo-acesso">) {
  return (
    <div className="admin-root">
      <main className="auth">
        <div className="auth__card">
          <div className="auth__brand">
            <p>Street Company Barbearia</p>
          </div>
          <h1>Demonstração privada</h1>
          <p className="auth__text">Informe a senha recebida para navegar pela prévia do site.</p>
          <Suspense>
            <Message searchParams={searchParams} />
          </Suspense>
          <form method="post" action="/api/demo-acesso" className="aform">
            <div className="field">
              <label htmlFor="demo-pass">Senha</label>
              <input id="demo-pass" name="password" type="password" autoComplete="current-password" required />
            </div>
            <div className="aform__foot">
              <button type="submit" className="abtn abtn--primary">
                Entrar
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
