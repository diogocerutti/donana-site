"use client";

import styles from "./dados.module.css";
import AcoesFormulario from "../_components/acoes-formulario";
import { AdminTitle } from "../_components/text/text";
import { camposEmpresa, camposOpcionais, maximoObservacoes, validarCampoEmpresa } from "@/lib/validacao-empresa";
import { useForm } from "react-hook-form";
import { useState } from "react";

export default function Dados({ valoresIniciais }) {
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isDirty, isReady, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: valoresIniciais,
  });

  function cancelar() {
    reset();
    setMensagemSucesso("");
  }

  async function onSubmit(dados) {
    clearErrors("root");
    setMensagemSucesso("");

    try {
      const resposta = await fetch("/api/admin/dados-empresa", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      const resultado = await resposta.json();

      if (!resposta.ok) {
        const campo = Object.hasOwn(camposEmpresa, resultado.campo)
          ? resultado.campo
          : "root.servidor";
        setError(
          campo,
          { type: "server", message: resultado.mensagem || "Não foi possível salvar os dados da empresa." },
          { shouldFocus: true },
        );
        return;
      }

      if (!resultado.dados) throw new Error("Resposta de gravação inválida.");
      reset(resultado.dados);
      setMensagemSucesso("Dados da empresa salvos com sucesso!");
    } catch {
      setError("root.servidor", {
        type: "server",
        message: "Não foi possível confirmar se os dados foram salvos.",
      });
    }
  }

  function campo(nome, rotulo, tipo, atributos) {
    const erro = errors[nome];
    const Elemento = tipo === "textarea" ? "textarea" : "input";
    return (
      <div className={styles.msgItem}>
        <label htmlFor={nome}>{rotulo}</label>
        <Elemento
          id={nome}
          type={Elemento === "input" ? tipo : undefined}
          readOnly={isSubmitting}
          required={!camposOpcionais.includes(nome)}
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? `erro-${nome}` : undefined}
          {...atributos}
          {...register(nome, {
            validate: (valor) => validarCampoEmpresa(nome, valor),
            onChange: () => setMensagemSucesso(""),
          })}
        />
        {erro && (
          <p id={`erro-${nome}`} role="alert" className={styles.errorMsg}>
            {erro.message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <AdminTitle title="Dados da Empresa" />
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {campo("endereco", "Endereço*", "text", {
          autoComplete: "street-address",
          maxLength: 120,
          placeholder: "Digite o endereço",
        })}
        <div className={styles.phoneMail}>
          {campo("telefone", "Telefone*", "tel", {
            autoComplete: "tel-national",
            maxLength: 25,
            placeholder: "(00) 0000-0000",
          })}
          {campo("celular", "Telefone Celular*", "tel", {
            autoComplete: "tel-national",
            maxLength: 25,
            placeholder: "(00) 00000-0000",
          })}
        </div>
        {campo("email", "E-mail (opcional)", "email", {
          autoComplete: "email",
          maxLength: 254,
          placeholder: "seu@email.com",
        })}
        <div className={styles.phoneMail}>
          {campo("horarioAb", "Horário de Abertura*", "time")}
          {campo("horarioFe", "Horário de Fechamento*", "time")}
        </div>
        {campo("observacoes", "Observações (opcional)", "textarea", {
          rows: 2,
          maxLength: maximoObservacoes,
          placeholder: `Informações sobre o horário de atendimento (até ${maximoObservacoes} caracteres)`,
        })}
        {campo("linkWhatsapp", "Link do WhatsApp*", "url")}
        {campo("linkInstagram", "Link do Instagram*", "url")}
        {campo("linkFacebook", "Link do Facebook*", "url")}
        {campo("linkGoogleMaps", "Link de incorporação do Google Maps*", "url")}
        {campo("emailDestinatario", "E-mail que recebe as mensagens do formulário*", "email", {
          maxLength: 254,
        })}
        {errors.root?.servidor && (
          <p role="alert" className={styles.errorMsg}>
            {errors.root.servidor.message}
          </p>
        )}

        {mensagemSucesso && (
          <div className={styles.success}>
            <p role="status">{mensagemSucesso}</p>
            <button
              type="button"
              className={styles.closeSuccess}
              onClick={() => setMensagemSucesso("")}
              aria-label="Fechar"
            >
              ×
            </button>
          </div>
        )}
        <AcoesFormulario
          alterado={isDirty}
          salvando={isSubmitting}
          ocupado={!isReady || isSubmitting}
          onCancelar={cancelar}
        />
      </form>
    </div>
  );
}
