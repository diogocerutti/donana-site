import styles from "../dados/dados.module.css";

export default function AcoesFormulario({ alterado, salvando, ocupado, onCancelar }) {
  return (
    <div className={styles.acoes}>
      <button type="submit" className={styles.formButton} disabled={ocupado}>
        {salvando ? "Salvando..." : "Salvar"}
      </button>
      {alterado && (
        <button
          type="button"
          className={`${styles.formButton} ${styles.cancelar}`}
          onClick={onCancelar}
          disabled={ocupado}
        >
          Cancelar
        </button>
      )}
    </div>
  );
}
