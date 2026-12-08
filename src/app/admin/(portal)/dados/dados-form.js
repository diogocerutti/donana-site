"use client";

import styles from "./dados.module.css";
import { AdminTitle } from "../_components/text/text";
import { useForm } from "react-hook-form";
import { useState } from "react";

export default function Dados() {
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur", // valida quando sai de um campo
    defaultValues: {
      endereco: "",
      celular: "",
      telefone: "",
      email: "",
      horario: "",
    },
  });

  async function onSubmit(dados) {
    clearErrors("root");
    setMensagemSucesso("");

    reset();
    setMensagemSucesso("✅ E-mail enviado com sucesso!");
  }

  return (
    <div className={styles.page}>
      <AdminTitle title="Dados da Empresa" />
      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className={styles.msgItem}>
          <label htmlFor="endereco">Endereço*</label>
          <input
            readOnly={isSubmitting}
            maxLength={120}
            id="endereco"
            type="text"
            autoComplete="endereco"
            placeholder="Digite o endereço"
            aria-invalid={Boolean(errors.endereco)}
            aria-describedby={errors.endereco ? "erro-endereco" : undefined}
            {...register("endereco", {
              required: "Informe o endereço.",
              maxLength: {
                value: 120,
                message: "O endereço deve ter no máximo 120 caracteres.",
              },
              validate: (valor) =>
                valor.trim().length >= 15 ||
                "O endereço deve ter pelo menos 15 caracteres.",
            })}
            required
          />
          {errors.endereco && (
            <p id="erro-endereco" role="alert" className={styles.errorMsg}>
              {errors.endereco.message}
            </p>
          )}
        </div>
        <div className={styles.phoneMail}>
          <div className={styles.msgItem}>
            <label htmlFor="email">Telefone</label>
            <input
              readOnly={isSubmitting}
              maxLength={254}
              required
              id="email"
              type="email"
              autoComplete="email"
              placeholder="(00)00000-0000"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "erro-email" : undefined}
              {...register("email", {
                required: "Informe seu e-mail.",
                maxLength: {
                  value: 254,
                  message: "O e-mail deve ter no máximo 254 caracteres.",
                },
                setValueAs: (valor) => valor.trim(),
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Campo Inválido",
                },
              })}
            />
            {errors.email && (
              <p id="erro-email" role="alert" className={styles.errorMsg}>
                {errors.email.message}
              </p>
            )}
          </div>
          <div className={styles.msgItem}>
            <label htmlFor="telefone">Telefone Celular</label>
            <input
              maxLength={25}
              readOnly={isSubmitting}
              id="telefone"
              type="tel"
              autoComplete="tel-national"
              placeholder="(00)00000-0000"
              aria-invalid={Boolean(errors.telefone)}
              aria-describedby={errors.telefone ? "erro-telefone" : undefined}
              {...register("telefone", {
                maxLength: {
                  value: 25,
                  message: "O telefone deve ter no máximo 25 caracteres.",
                },
                validate: (valor) => {
                  // Telefone é opcional.
                  if (!valor.trim()) return true;

                  if (!/^[\d\s().-]+$/.test(valor)) {
                    return "Informe um telefone válido com DDD.";
                  }

                  const numeros = valor.replace(/\D/g, "");

                  return (
                    /^[1-9]{2}(?:[2-5]\d{7}|9\d{8})$/.test(numeros) ||
                    "Informe um telefone válido com DDD."
                  );
                },
              })}
            />
            {errors.telefone && (
              <p id="erro-telefone" role="alert" className={styles.errorMsg}>
                {errors.telefone.message}
              </p>
            )}
          </div>
        </div>
        <div className={styles.msgItem}>
          <label htmlFor="email">E-mail*</label>
          <input
            readOnly={isSubmitting}
            maxLength={254}
            required
            id="email"
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "erro-email" : undefined}
            {...register("email", {
              required: "Informe seu e-mail.",
              maxLength: {
                value: 254,
                message: "O e-mail deve ter no máximo 254 caracteres.",
              },
              setValueAs: (valor) => valor.trim(),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Campo Inválido",
              },
            })}
          />
          {errors.email && (
            <p id="erro-email" role="alert" className={styles.errorMsg}>
              {errors.email.message}
            </p>
          )}
        </div>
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
              <span aria-hidden="true">×</span>
            </button>
          </div>
        )}
        <button
          type="submit"
          className={styles.formButton}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Enviando..." : "Enviar Mensagem"}
        </button>
      </form>
    </div>
  );
}
