import type { Metadata } from "next";
import Image from "next/image";
import { OAuthSubmitButton } from "@/components/oauth-submit-button";
import { signInWithOAuth } from "./actions";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse seu bullet journal digital.",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-background lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      {/* Lado visual / apresentação */}
      <section className="relative hidden overflow-hidden bg-[#ebe1d4] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#d9c1d0]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#c9d1be]/60 blur-3xl"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d4c4b2] bg-white/60 px-4 py-1.5 text-xs font-medium tracking-wide text-[#6d5a49] backdrop-blur">
            ✦ Organize sua rotina com leveza
          </span>
          <h1 className="mt-8 max-w-xl font-serif text-5xl leading-[1.08] tracking-tight text-[#3a2e24] xl:text-6xl">
            Seu bullet journal digital, em qualquer tela.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#6b5a4a]">
            Metas, finanças, hábitos, ciclo, produtividade e semanas — tudo em
            um só lugar, com a calma de um caderno e a praticidade de um app.
          </p>
        </div>

        <div className="relative mt-10 flex flex-1 items-center justify-center">
          <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/40 p-3 shadow-2xl shadow-[#8d6e56]/20 backdrop-blur">
            <Image
              src="/planner-mockup.jpg"
              alt="Prévia do bullet journal digital no notebook e no celular"
              width={1376}
              height={768}
              priority
              className="h-auto w-full max-w-2xl rounded-[1.5rem] object-cover"
            />
          </div>
        </div>

        <div className="relative flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#6b5a4a]">
          <span>✓ Metas e hábitos</span>
          <span>✓ Finanças e compras</span>
          <span>✓ Produtividade semanal</span>
        </div>
      </section>

      {/* Lado do login */}
      <section className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8b4a6b] text-lg text-white shadow-sm">
              ✦
            </div>
            <div>
              <p className="font-serif text-xl leading-none text-foreground">
                Bullet Journal
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Digital
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-7 shadow-xl shadow-[#8b7355]/10 sm:p-9">
            <h2 className="font-serif text-3xl text-foreground">Bem-vinda de volta</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Entre com sua conta para acessar seu planejamento. Seus dados
              ficam privados e protegidos.
            </p>

            {error && (
              <div className="mt-5 rounded-2xl border border-[#e7b8b8] bg-[#fbeeee] px-4 py-3 text-sm text-[#8a3535]">
                Não foi possível concluir o login. Tente novamente.
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3">
              <form action={signInWithOAuth.bind(null, "google")}>
                <OAuthSubmitButton provider="google" />
              </form>
              <form action={signInWithOAuth.bind(null, "github")}>
                <OAuthSubmitButton provider="github" />
              </form>
            </div>

            <div className="my-7 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              <span>acesso seguro via Supabase</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Ao continuar, você concorda em usar o espaço apenas para o seu
              planejamento pessoal.
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Feito com cuidado para organizar o dia a dia. ♡
          </p>
        </div>
      </section>
    </main>
  );
}
