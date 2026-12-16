"use client";

import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AdminTitle } from "../_components/text/text";
import styles from "../dados/dados.module.css";
import principal from "./principal.module.css";
import { tamanhoMaximoImagem, tiposImagem } from "@/lib/validacao-midia";
import {
  camposPrincipal,
  maximoImagens,
  minimoCaracteresPrincipal,
  minimoImagens,
  validarQuantidadeImagens,
  validarTextoPrincipal,
} from "@/lib/validacao-principal";

export default function PrincipalForm({ valoresIniciais }) {
  const { imagens: imagensIniciais, ...textos } = valoresIniciais;
  const [imagens, setImagens] = useState(imagensIniciais);
  const [enviando, setEnviando] = useState(false);
  const [erroImagens, setErroImagens] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const { register, handleSubmit, setError, clearErrors, reset,
    formState: { errors, isReady, isSubmitting },
  } = useForm({ mode: "onBlur", defaultValues: textos });
  const ocupado = !isReady || enviando || isSubmitting;

  async function adicionarImagens(event) {
    const arquivos = Array.from(event.currentTarget.files);
    event.currentTarget.value = "";
    if (!arquivos.length || ocupado) return;

    setMensagemSucesso("");
    setErroImagens("");
    if (imagens.length + arquivos.length > maximoImagens) {
      setErroImagens(`O carrossel aceita até ${maximoImagens} imagens.`);
      return;
    }
    if (arquivos.some(arquivo => !tiposImagem.includes(arquivo.type) || !arquivo.size || arquivo.size > tamanhoMaximoImagem)) {
      setErroImagens("Selecione imagens JPEG, PNG ou WebP de até 4 MiB cada.");
      return;
    }

    setEnviando(true);
    try {
      const selecionadas = [...imagens];
      for (const arquivo of arquivos) {
        const resposta = await fetch("/api/admin/principal/imagens", {
          method: "POST",
          headers: { "Content-Type": arquivo.type },
          body: arquivo,
        });
        const resultado = await resposta.json();
        if (!resposta.ok || !resultado.imagem) {
          setErroImagens(resultado.mensagem || "Não foi possível enviar uma das imagens.");
          return;
        }
        if (selecionadas.some(imagem => imagem.id === resultado.imagem.id)) {
          setErroImagens("Uma das imagens já está selecionada.");
          continue;
        }
        selecionadas.push(resultado.imagem);
        setImagens([...selecionadas]);
      }
    } catch {
      setErroImagens("Não foi possível confirmar o envio da imagem.");
    } finally {
      setEnviando(false);
    }
  }

  async function salvar(dados) {
    if (enviando) return;
    clearErrors("root");
    setErroImagens("");
    setMensagemSucesso("");

    const quantidadeValida = validarQuantidadeImagens(imagens.length);
    if (quantidadeValida !== true) {
      setErroImagens(quantidadeValida);
      return;
    }

    try {
      const resposta = await fetch("/api/admin/principal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...dados, imagens: imagens.map(({ id }) => id) }),
      });
      const resultado = await resposta.json();

      if (!resposta.ok) {
        const mensagem = resultado.mensagem || "Não foi possível salvar a página principal.";
        if (resultado.campo === "imagens") {
          setErroImagens(mensagem);
        } else {
          const campo = Object.hasOwn(camposPrincipal, resultado.campo) ? resultado.campo : "root.servidor";
          setError(campo, { type: "server", message: mensagem }, { shouldFocus: true });
        }
        return;
      }

      if (!resultado.dados) throw new Error("Resposta de gravação inválida.");
      reset(resultado.dados);
      setMensagemSucesso("Página principal salva com sucesso!");
    } catch {
      setError("root.servidor", { message: "Não foi possível confirmar se a página foi salva." });
    }
  }

  function campo(nome) {
    const { rotulo, maximo } = camposPrincipal[nome];
    const erro = errors[nome];
    const Elemento = nome === "titulo" ? "input" : "textarea";
    return (
      <div className={styles.msgItem} key={nome}>
        <label htmlFor={nome}>{rotulo}*</label>
        <Elemento
          id={nome}
          rows={Elemento === "textarea" ? 4 : undefined}
          required
          defaultValue={textos[nome]}
          minLength={minimoCaracteresPrincipal}
          maxLength={maximo}
          readOnly={!isReady || isSubmitting}
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? `erro-${nome}` : undefined}
          {...register(nome, { validate: valor => validarTextoPrincipal(nome, valor) })}
        />
        {erro && <p id={`erro-${nome}`} role="alert" className={styles.errorMsg}>{erro.message}</p>}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <AdminTitle title="Página Principal" />
      <form className={styles.form} onSubmit={handleSubmit(salvar)} noValidate>
        {campo("titulo")}
        <div className={styles.msgItem}>
          <label htmlFor="imagens-carrossel">Imagens do carrossel*</label>
          <ul className={principal.miniaturas}>
            {imagens.map(({ id, src, alt }, indice) => (
              <li key={id} className={principal.miniatura}>
                <div className={principal.fotoMiniatura}>
                  <Image src={src} alt={alt || `Imagem ${indice + 1} do carrossel`} fill unoptimized />
                </div>
                <button
                  type="button"
                  className={principal.remover}
                  disabled={ocupado || imagens.length <= minimoImagens}
                  aria-label={`Remover imagem ${indice + 1} do carrossel`}
                  onClick={() => {
                    setImagens(imagens.filter(imagem => imagem.id !== id));
                    setErroImagens("");
                    setMensagemSucesso("");
                  }}
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
          <p id="ajuda-imagens-carrossel">{imagens.length} de {maximoImagens} imagens. Mínimo de 1. JPEG, PNG ou WebP, até 4 MiB cada.</p>
          <input
            type="file"
            id="imagens-carrossel"
            accept={tiposImagem.join(",")}
            multiple
            disabled={ocupado || imagens.length >= maximoImagens}
            onChange={adicionarImagens}
            aria-invalid={Boolean(erroImagens)}
            aria-describedby={erroImagens ? "ajuda-imagens-carrossel erro-imagens-carrossel" : "ajuda-imagens-carrossel"}
          />
          {enviando && <p role="status">Enviando imagens…</p>}
          {erroImagens && <p id="erro-imagens-carrossel" role="alert" className={styles.errorMsg}>{erroImagens}</p>}
        </div>
        {campo("missao")}
        {campo("visao")}
        {campo("valores")}
        {errors.root?.servidor && <p role="alert" className={styles.errorMsg}>{errors.root.servidor.message}</p>}
        {mensagemSucesso && (
          <div className={styles.success}>
            <p role="status">{mensagemSucesso}</p>
            <button type="button" className={styles.closeSuccess} onClick={() => setMensagemSucesso("")} aria-label="Fechar">
              ×
            </button>
          </div>
        )}
        <button type="submit" className={styles.formButton} disabled={ocupado}>
          {isSubmitting ? "Salvando..." : "Salvar"}
        </button>
      </form>
    </div>
  );
}
