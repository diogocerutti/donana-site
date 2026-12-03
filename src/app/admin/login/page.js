"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

const USUARIO_TESTE = "admin";
const SENHA_TESTE = "Cafe2026!";

export default function LoginPage() {
  const router = useRouter();
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [erro, setErro] = useState(false);

  function entrar(event) {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);

    if (
      dados.get("usuario").trim() === USUARIO_TESTE &&
      dados.get("senha") === SENHA_TESTE
    ) {
      router.replace("/admin/painel");
      return;
    }

    setErro(true);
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
          onChange={() => setErro(false)}
        >
          <div className={styles.campo}>
            <label htmlFor="usuario">Usuário</label>
            <input
              id="usuario"
              name="usuario"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={erro}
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
                type={senhaVisivel ? "text" : "password"}
                autoComplete="current-password"
                aria-invalid={erro}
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
              Usuário ou senha inválidos.
            </p>
          )}

          <button type="submit" className={styles.entrar}>
            Entrar
          </button>
        </form>

        <Link href="/" className={styles.voltar}>
          Voltar ao site
        </Link>
      </section>
    </main>
  );
}
