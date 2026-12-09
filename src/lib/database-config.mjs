// Shared by the server and migration CLI. Never import this from client code.
export function getDatabaseConfig({ direct = false, env = process.env } = {}) {
  if (env.DATABASE_URL) {
    const value = direct ? env.DATABASE_URL_UNPOOLED : env.DATABASE_URL;
    if (!value) throw new Error("Configure DATABASE_URL_UNPOOLED para executar migrações.");
    let url;
    try {
      url = new URL(value);
      if (!["postgres:", "postgresql:"].includes(url.protocol)) throw new Error();
    } catch {
      throw new Error("URL de conexão PostgreSQL inválida.");
    }
    if (direct && url.hostname.includes("-pooler.")) {
      throw new Error("Migrações exigem a conexão direta, sem -pooler no endereço.");
    }
    // Keep certificate AND hostname verification, including after `neon env pull`.
    if (url.hostname.endsWith(".neon.tech")) {
      url.searchParams.set("sslmode", "verify-full");
    }
    return { connectionString: url.toString() };
  }

  for (const key of ["PGHOST", "PGPORT", "PGDATABASE", "PGUSER", "PGPASSWORD"]) {
    if (!env[key]) throw new Error(`Variável de ambiente ausente: ${key}`);
  }
  return {
    host: env.PGHOST,
    port: Number(env.PGPORT),
    database: env.PGDATABASE,
    user: env.PGUSER,
    password: env.PGPASSWORD,
  };
}
