"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { tamanhoMaximoImagem, tiposImagem } from "@/lib/validacao-midia";
import { tamanhoMaximoNomeCardapio, tamanhoMaximoPdf, tipoPdf } from "@/lib/validacao-cardapios";
import formulario from "../dados/dados.module.css";
import styles from "./cardapios.module.css";

const api = "/api/admin/cardapios";

async function lerResposta(resposta, mensagem) {
  const resultado = await resposta.json().catch(() => null);
  if (!resposta.ok || !resultado) throw new Error(resultado?.mensagem || mensagem);
  return resultado;
}

async function enviarImagem(imagem) {
  const resposta = await fetch(`${api}/imagens`, {
    method: "POST",
    headers: { "Content-Type": imagem.type },
    body: imagem,
  });
  return (await lerResposta(resposta, "Não foi possível enviar a imagem.")).imagem;
}

async function enviarPdf(arquivo) {
  const inicio = await arquivo.slice(0, 16).text();
  if (!/^%PDF-\d\.\d[\r\n]/.test(inicio)) throw new Error("Selecione um PDF válido.");
  const bytes = await crypto.subtle.digest("SHA-256", await arquivo.arrayBuffer());
  const hash = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
  const descritor = { body: JSON.stringify({ tamanho: arquivo.size, hash }), headers: { "Content-Type": "application/json" } };
  const { url, headers } = await lerResposta(await fetch(`${api}/arquivos`, { ...descritor, method: "POST" }),
    "Não foi possível autorizar o envio do PDF.");
  const envio = await fetch(url, { method: "PUT", headers, body: arquivo, credentials: "omit" })
    .catch(() => { throw new Error("Não foi possível conectar ao armazenamento de PDFs."); });
  if (!envio.ok && envio.status !== 412) throw new Error("Não foi possível enviar o PDF.");
  return (await lerResposta(await fetch(`${api}/arquivos`, { ...descritor, method: "PUT" }),
    "Não foi possível verificar o PDF.")).arquivo;
}

export default function ModalCardapio({ tipo, cardapio, onFechar, onConcluir }) {
  const dialogo = useRef(null);
  const [nome, setNome] = useState(cardapio?.nome ?? "");
  const [ativo, setAtivo] = useState(cardapio?.ativo ?? true);
  const [imagem, setImagem] = useState(cardapio?.imagem ?? null);
  const [arquivo, setArquivo] = useState(cardapio?.arquivo ?? null);
  const [novaImagem, setNovaImagem] = useState(null);
  const [novoArquivo, setNovoArquivo] = useState(null);
  const [previa, setPrevia] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const confirmacao = tipo === "excluir";
  const titulo = confirmacao ? "Excluir cardápio" : tipo === "criar" ? "Novo cardápio" : "Editar cardápio";
  const srcImagem = previa || imagem?.src;

  useEffect(() => {
    const janela = dialogo.current;
    janela.showModal();
    return () => janela.close();
  }, []);

  useEffect(() => {
    if (!previa) return;
    return () => URL.revokeObjectURL(previa);
  }, [previa]);

  function escolherImagem(event) {
    const [nova] = event.currentTarget.files;
    event.currentTarget.value = "";
    if (!nova) return;
    if (!tiposImagem.includes(nova.type) || !nova.size || nova.size > tamanhoMaximoImagem) {
      setErro("Selecione uma imagem JPEG, PNG ou WebP de até 4 MiB.");
      return;
    }
    setErro("");
    setNovaImagem(nova);
    setPrevia(URL.createObjectURL(nova));
  }

  function escolherPdf(event) {
    const [novo] = event.currentTarget.files;
    event.currentTarget.value = "";
    if (!novo) return;
    if (!(novo.type === tipoPdf || (!novo.type && /\.pdf$/i.test(novo.name))) || !novo.size || novo.size > tamanhoMaximoPdf) {
      setErro("Selecione um PDF de até 20 MiB.");
      return;
    }
    setErro("");
    setNovoArquivo(novo);
  }

  async function enviar(event) {
    event.preventDefault();
    if (ocupado) return;
    setErro("");
    if (!confirmacao && !nome.trim()) {
      setErro("Informe o nome do cardápio.");
      return;
    }

    setOcupado(true);
    try {
      const rota = cardapio ? `${api}/${cardapio.id}` : api;
      if (confirmacao) {
        const resposta = await fetch(rota, { method: "DELETE" });
        if (!resposta.ok) await lerResposta(resposta, "Não foi possível excluir o cardápio.");
        onConcluir(tipo, cardapio);
        return;
      }

      const imagemFinal = novaImagem ? await enviarImagem(novaImagem) : imagem;
      const arquivoFinal = novoArquivo ? await enviarPdf(novoArquivo) : arquivo;
      const resposta = await fetch(rota, {
        method: cardapio ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, ativo, imagem: imagemFinal?.id ?? null, arquivo: arquivoFinal?.id ?? null }),
      });
      const resultado = await lerResposta(resposta, "Não foi possível salvar o cardápio.");
      onConcluir(tipo, resultado.cardapio);
    } catch (error) {
      setErro(error.message || "Não foi possível concluir a operação.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <dialog ref={dialogo} className={styles.modal} aria-labelledby="titulo-modal-cardapio"
      onCancel={event => {
        event.preventDefault();
        if (!ocupado) onFechar();
      }}>
      <form className={`${formulario.form} ${styles.formulario}`} onSubmit={enviar} aria-busy={ocupado}>
        <h2 id="titulo-modal-cardapio">{titulo}</h2>
        {confirmacao ? (
          <p>Deseja excluir o cardápio <strong>{cardapio?.nome}</strong>?</p>
        ) : (
          <fieldset className={styles.campos} disabled={ocupado}>
            <div className={formulario.msgItem}>
              <label htmlFor="nome-cardapio">Nome</label>
              <input id="nome-cardapio" required maxLength={tamanhoMaximoNomeCardapio}
                value={nome} onChange={event => setNome(event.target.value)} />
            </div>
            <div className={formulario.msgItem}>
              <label htmlFor="imagem-cardapio">Imagem</label>
              <div className={styles.anexo}>
                <div className={styles.miniatura}>
                  {srcImagem && <Image src={srcImagem} alt="Prévia da imagem" fill unoptimized />}
                </div>
                {(novaImagem || imagem) && (
                  <button type="button" className={styles.secundario} onClick={() => {
                    setImagem(null);
                    setNovaImagem(null);
                    setPrevia("");
                    setErro("");
                  }}>Remover imagem</button>
                )}
              </div>
              <input type="file" id="imagem-cardapio" accept={tiposImagem.join(",")} onChange={escolherImagem} />
              <small>JPEG, PNG ou WebP, até 4 MiB.</small>
            </div>
            <div className={formulario.msgItem}>
              <label htmlFor="arquivo-cardapio">Arquivo PDF</label>
              {(novoArquivo || arquivo) && (
                <div className={styles.anexo}>
                  {novoArquivo ? <span>{novoArquivo.name}</span> : (
                    <a className={styles.link} href={arquivo?.src} target="_blank" rel="noopener noreferrer">Abrir PDF atual</a>
                  )}
                  <button type="button" className={styles.secundario} onClick={() => {
                    setArquivo(null);
                    setNovoArquivo(null);
                    setErro("");
                  }}>Remover PDF</button>
                </div>
              )}
              <input type="file" id="arquivo-cardapio" accept={`${tipoPdf},.pdf`} onChange={escolherPdf} />
              <small>PDF de até 20 MiB.</small>
            </div>
            <label className={styles.checkbox}>
              <input type="checkbox" checked={ativo} onChange={event => setAtivo(event.target.checked)} /> Ativo
            </label>
          </fieldset>
        )}
        {erro && <p role="alert" className={formulario.errorMsg}>{erro}</p>}
        <div className={styles.botoes}>
          <button type="button" className={styles.secundario} onClick={onFechar} disabled={ocupado}>Cancelar</button>
          <button type="submit" className={`${formulario.formButton} ${confirmacao ? styles.excluir : ""}`} disabled={ocupado}>
            {confirmacao ? (ocupado ? "Excluindo…" : "Excluir") : (ocupado ? "Salvando…" : "Salvar")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
