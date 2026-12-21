import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { Sidebar } from "@/components/admin/Sidebar";
import { requireAdminPage } from "@/lib/auth";
import { logoutAction } from "../_actions/auth";

async function Account() {
  const admin = await requireAdminPage();
  return (
    <>
      <p className="sidebar__user" title={admin.email ?? undefined}>
        {admin.email}
      </p>
      <a href="/" target="_blank" rel="noopener noreferrer" className="sidebar__site">
        Ver site publicado ↗
      </a>
      <form action={logoutAction}>
        <button type="submit" className="abtn abtn--ghost abtn--small">
          Sair
        </button>
      </form>
    </>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  await requireAdminPage(); // proteção no servidor (além do proxy)
  return <>{children}</>;
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel">
      <Sidebar
        brand={
          <>
            <Logo height={64} />
            <span className="sidebar__tag">Painel</span>
          </>
        }
        footer={
          <Suspense fallback={null}>
            <Account />
          </Suspense>
        }
      />
      <main className="panel__main" id="conteudo">
        <Suspense fallback={<p className="panel__loading">Carregando…</p>}>
          <Guard>{children}</Guard>
        </Suspense>
      </main>
    </div>
  );
}
