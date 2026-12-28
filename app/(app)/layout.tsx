import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { AppNav } from "@/components/app-nav";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const name =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email?.split("@")[0] ??
    "Você";
  const initial = name.trim().charAt(0).toUpperCase() || "✦";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[270px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-card/80 px-4 py-6 backdrop-blur lg:flex">
        <div className="flex items-center gap-3 px-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#8b4a6b] text-base text-white shadow-sm">
            ✦
          </div>
          <div>
            <p className="font-serif text-lg leading-none text-foreground">
              Bullet Journal
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Digital
            </p>
          </div>
        </div>

        <div className="mt-8 flex-1 overflow-y-auto">
          <AppNav variant="sidebar" />
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-background/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e4c7d6] font-serif text-base text-[#5d3046]">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <form action={signOut} className="mt-4">
            <button
              type="submit"
              className="w-full rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              Sair da conta
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8b4a6b] text-sm text-white">
              ✦
            </div>
            <p className="font-serif text-base text-foreground">Bullet Journal</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground"
            >
              Sair
            </button>
          </form>
        </header>

        <main className="flex-1 px-4 pb-28 pt-6 sm:px-8 lg:px-10 lg:pb-10 lg:pt-8">
          {children}
        </main>

        <nav
          aria-label="Navegação inferior"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_30px_rgba(58,46,36,0.08)] backdrop-blur lg:hidden"
        >
          <AppNav variant="bottom" />
        </nav>
      </div>
    </div>
  );
}
