"use client";

import Image from "next/image";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AdminTitle } from "./text/text";
import styles from "../dados/dados.module.css";
import galeria from "./galeria.module.css";
import { tamanhoMaximoImagem, tiposImagem } from "@/lib/validacao-midia";
import {
  camposPrincipal,
  maximoImagens,
  minimoCaracteresPrincipal,
  minimoImagens,
  validarQuantidadeImagens,
  validarTextoPrincipal,
} from "@/lib/validacao-principal";

import {
  maximoCaracteresSobre,
  maximoImagensAmbiente,
  minimoCaracteresSobre,
  validarQuantidadeAmbiente,
  validarSobre,
} from "@/lib/validacao-sobre-nos";

const paginas = {
  principal: {
    titulo: "Página Principal",
    campos: camposPrincipal,
    minimoTexto: minimoCaracteresPrincipal,
    validarTexto: validarTextoPrincipal,
    grupo: "carrossel",
    minimoImagens,
    maximoImagens,
    validarQuantidade: validarQuantidadeImagens,
  },
  "sobre-nos": {
    titulo: "Página Sobre Nós",
    campos: { sobre: { rotulo: "Sobre", maximo: maximoCaracteresSobre } },
    minimoTexto: minimoCaracteresSobre,
    validarTexto: (_, valor) => validarSobre(valor),
    grupo: "ambiente",
    minimoImagens: 0,
    maximoImagens: maximoImagensAmbiente,
    validarQuantidade: validarQuantidadeAmbiente,
  },
};

export default function FormularioPagina({ pagina, valoresIniciais }) {
  const { titulo, campos, minimoTexto, validarTexto, grupo, minimoImagens, maximoImagens, validarQuantidade } = paginas[pagina];
  const [primeiroCampo, ...demaisCampos] = Object.keys(campos);
  const endpoint = `/api/admin/${pagina}`;
  const { imagens: imagensIniciais, ...textos } = valoresIniciais;
  const [imagens, setImagens] = useState(imagensIniciais);
  const [imagensSalvas, setImagensSalvas] = useState(imagensIniciais);
  const [enviando, setEnviando] = useState(false);
  const [erroImagens, setErroImagens] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const { register, handleSubmit, setError, clearErrors, reset, control,
    formState: { errors, isDirty, isReady, isSubmitting },
  } = useForm({ mode: "onBlur", defaultValues: textos });
  const ocupado = !isReady || enviando || isSubmitting;
  const textoInicial = useWatch({ control, name: primeiroCampo, defaultValue: textos[primeiroCampo] });
  const imagensAlteradas = imagens.length !== imagensSalvas.length
    || imagens.some(({ id }, indice) => id !== imagensSalvas[indice].id);
  const mostrarCancelar = pagina === "sobre-nos" && (isDirty || imagensAlteradas);

  function cancelar() {
    reset();
    setImagens(imagensSalvas);
    setErroImagens("");
    setMensagemSucesso("");
  }

  async function adicionarImagens(event) {
    const arquivos = Array.from(event.currentTarget.files);
    event.currentTarget.value = "";
    if (!arquivos.length || ocupado) return;

    setMensagemSucesso("");
    setErroImagens("");
    const quantidade = validarQuantidade(imagens.length + arquivos.length);
    if (quantidade !== true) {
      setErroImagens(quantidade);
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
        const resposta = await fetch(`${endpoint}/imagens`, {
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

    const quantidadeValida = validarQuantidade(imagens.length);
    if (quantidadeValida !== true) {
      setErroImagens(quantidadeValida);
      return;
    }

    try {
      const resposta = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...dados, imagens: imagens.map(({ id }) => id) }),
      });
      const resultado = await resposta.json();

      if (!resposta.ok) {
        const mensagem = resultado.mensagem || "Não foi possível salvar a página.";
        if (resultado.campo === "imagens") {
          setErroImagens(mensagem);
        } else {
          const campo = Object.hasOwn(campos, resultado.campo) ? resultado.campo : "root.servidor";
          setError(campo, { type: "server", message: mensagem }, { shouldFocus: true });
        }
        return;
      }

      if (!resultado.dados) throw new Error("Resposta de gravação inválida.");
      reset(resultado.dados);
      setImagensSalvas(imagens);
      setMensagemSucesso(`${titulo} salva com sucesso!`);
    } catch {
      setError("root.servidor", { message: "Não foi possível confirmar se a página foi salva." });
    }
  }

  function campo(nome) {
    const { rotulo, maximo } = campos[nome];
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
          minLength={minimoTexto}
          maxLength={maximo}
          readOnly={!isReady || isSubmitting}
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? `erro-${nome}` : nome === "sobre" ? "ajuda-sobre" : undefined}
          {...register(nome, {
            validate: valor => validarTexto(nome, valor),
            onChange: () => setMensagemSucesso(""),
          })}
        />
        {nome === "sobre" && (
          <p className={galeria.ajuda} id="ajuda-sobre">
            <span>Mínimo de {minimoTexto} caracteres.</span>
            <span>{textoInicial.length}/{maximo}</span>
          </p>
        )}
        {erro && <p id={`erro-${nome}`} role="alert" className={styles.errorMsg}>{erro.message}</p>}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <AdminTitle title={titulo} />
      <form className={styles.form} onSubmit={handleSubmit(salvar)} noValidate>
        {campo(primeiroCampo)}
        <div className={styles.msgItem}>
          <label htmlFor={`imagens-${grupo}`}>Imagens do {grupo}{minimoImagens > 0 && "*"}</label>
          <ul className={galeria.miniaturas}>
            {imagens.map(({ id, src, alt }, indice) => (
              <li key={id} className={galeria.miniatura}>
                <div className={galeria.fotoMiniatura}>
                  <Image src={src} alt={alt || `Imagem ${indice + 1} do ${grupo}`} fill unoptimized />
                </div>
                <button
                  type="button"
                  className={galeria.remover}
                  disabled={ocupado || imagens.length <= minimoImagens}
                  aria-label={`Remover imagem ${indice + 1} do ${grupo}`}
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
          <p id="ajuda-imagens" aria-live="polite">
            {imagens.length} de {maximoImagens} imagens. {minimoImagens > 0 && `Mínimo de ${minimoImagens}. `}
            JPEG, PNG ou WebP, até 4 MiB cada.
          </p>
          <input
            type="file"
            id={`imagens-${grupo}`}
            accept={tiposImagem.join(",")}
            multiple
            disabled={ocupado || imagens.length >= maximoImagens}
            onChange={adicionarImagens}
            aria-invalid={Boolean(erroImagens)}
            aria-describedby={erroImagens ? "ajuda-imagens erro-imagens" : "ajuda-imagens"}
          />
          {enviando && <p role="status">Enviando imagens…</p>}
          {erroImagens && <p id="erro-imagens" role="alert" className={styles.errorMsg}>{erroImagens}</p>}
        </div>
        {demaisCampos.map(campo)}
        {errors.root?.servidor && <p role="alert" className={styles.errorMsg}>{errors.root.servidor.message}</p>}
        {mensagemSucesso && (
          <div className={styles.success}>
            <p role="status">{mensagemSucesso}</p>
            <button type="button" className={styles.closeSuccess} onClick={() => setMensagemSucesso("")} aria-label="Fechar">
              ×
            </button>
          </div>
        )}
        <div className={galeria.acoes}>
          <button type="submit" className={styles.formButton} disabled={ocupado}>
            {isSubmitting ? "Salvando..." : "Salvar"}
          </button>
          {mostrarCancelar && (
            <button
              type="button"
              className={`${styles.formButton} ${galeria.cancelar}`}
              onClick={cancelar}
              disabled={ocupado}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
