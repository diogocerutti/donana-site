"use client";

import Image from "next/image";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdminTitle } from "../_components/text/text";
import formulario from "../dados/dados.module.css";
import ModalCardapio from "./modal-cardapio";
import styles from "./cardapios.module.css";

export default function Cardapios({ iniciais }) {
  const [lista, setLista] = useState(iniciais);
  const [modal, setModal] = useState(null);
  const [mensagem, setMensagem] = useState("");

  function abrir(tipo, cardapio = null) {
    setMensagem("");
    setModal({ tipo, cardapio });
  }

  function concluir(tipo, cardapio) {
    if (tipo === "excluir") {
      setLista(atual => atual.filter(item => item.id !== cardapio.id));
      setMensagem("Cardápio excluído.");
    } else {
      setLista(atual => tipo === "criar"
        ? [...atual, cardapio]
        : atual.map(item => item.id === cardapio.id ? cardapio : item));
      setMensagem("Cardápio salvo.");
    }
    setModal(null);
  }

  return (
    <div className={`${formulario.page} ${styles.pagina}`}>
      <AdminTitle title="Cardápios" />
      <div className={styles.controles}>
        <button type="button" className={formulario.formButton} onClick={() => abrir("criar")}>
          Novo cardápio
        </button>
        {mensagem && <p className={styles.ativo} role="status">{mensagem}</p>}
      </div>
      <div className={styles.rolagem} role="region" aria-label="Tabela de cardápios" tabIndex={0}>
        <table className={styles.tabela}>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Nome</th>
              <th scope="col">Imagem</th>
              <th scope="col">Arquivo</th>
              <th scope="col">Ativo</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan={6}>Nenhum cardápio cadastrado.</td></tr>}
            {lista.map(cardapio => (
              <tr key={cardapio.id}>
                <td>{cardapio.id}</td>
                <th scope="row" className={styles.nome}>{cardapio.nome}</th>
                <td>
                  <div className={styles.miniatura}>
                    {cardapio.imagem ? (
                      <Image src={cardapio.imagem.src} alt={`Imagem de ${cardapio.nome}`} fill unoptimized />
                    ) : <span aria-label="Sem imagem" role="img" />}
                  </div>
                </td>
                <td>
                  {cardapio.arquivo ? (
                    <a className={styles.link} href={cardapio.arquivo.src} target="_blank" rel="noopener noreferrer"
                      aria-label={`Abrir PDF de ${cardapio.nome}`}>Abrir PDF</a>
                  ) : "Sem PDF"}
                </td>
                <td className={cardapio.ativo ? styles.ativo : styles.inativo}>
                  {cardapio.ativo ? "SIM" : "NÃO"}
                </td>
                <td>
                  <div className={styles.acoes}>
                    <button type="button" className={styles.icone} onClick={() => abrir("editar", cardapio)}
                      aria-label={`Editar ${cardapio.nome}`} title="Editar">
                      <Pencil size={18} aria-hidden="true" />
                    </button>
                    <button type="button" className={`${styles.icone} ${styles.inativo}`} onClick={() => abrir("excluir", cardapio)}
                      aria-label={`Excluir ${cardapio.nome}`} title="Excluir">
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && <ModalCardapio {...modal} onFechar={() => setModal(null)} onConcluir={concluir} />}
    </div>
  );
}
