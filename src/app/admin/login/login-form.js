"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import styles from "./login.module.css";

export default function LoginPage() {
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(event) {
    event.preventDefault();
    if (enviando) return;
    const dados = new FormData(event.currentTarget);
    const identifier = String(dados.get("usuario") || "").trim().toLowerCase();
    const password = String(dados.get("senha") || "");
    setErro("");
    setEnviando(true);
    try {
      const result = identifier.includes("@")
        ? await authClient.signIn.email({ email: identifier, password })
        : await authClient.signIn.username({ username: identifier, password });
      if (result.error) {
        setErro(result.error.status === 429
          ? "Muitas tentativas. Aguarde um minuto antes de tentar novamente."
          : result.error.status >= 500
            ? "Não foi possível entrar. Tente novamente mais tarde."
            : "Usuário ou senha inválidos.");
        return;
      }
      // Full navigation discards any previously cached administrative UI.
      window.location.replace("/admin/principal");
    } catch {
      setErro("Não foi possível entrar. Verifique sua conexão e tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className={styles.pagina}>
      <section className={styles.cartao} aria-labelledby="titulo-login">
        <h1 id="titulo-login">Área restrita</h1>
        <p className={styles.intro}>
          Entre para acessar o painel administrativo.
        </p>

        <form
          className={styles.formulario}
          method="post"
          onSubmit={entrar}
          onChange={() => setErro("")}
          aria-busy={enviando}
        >
          <div className={styles.campo}>
            <label htmlFor="usuario">Usuário ou E-mail</label>
            <input
              id="usuario"
              name="usuario"
              maxLength={254}
              readOnly={enviando}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(erro)}
              aria-describedby={erro ? "erro-login" : undefined}
              required
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="senha">Senha</label>
            <div className={styles.campoSenha}>
              <input
                id="senha"
                name="senha"
                maxLength={128}
                readOnly={enviando}
                type={senhaVisivel ? "text" : "password"}
                autoComplete="current-password"
                aria-invalid={Boolean(erro)}
                aria-describedby={erro ? "erro-login" : undefined}
                required
              />
              <button
                type="button"
                onClick={() => setSenhaVisivel(!senhaVisivel)}
              >
                {senhaVisivel ? "Ocultar" : "Mostrar"} senha
              </button>
            </div>
          </div>

          {erro && (
            <p id="erro-login" className={styles.erro} role="alert">
              {erro}
            </p>
          )}

          <button type="submit" className={styles.entrar} disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <Link href="/" className={styles.voltar}>
          Voltar ao site
        </Link>
      </section>
    </main>
  );
}
