import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  // Esta rota serve apenas para desenvolvimento.
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  try {
    const resultado = await db.query(`
      SELECT
        current_database() AS banco,
        NOW() AS horario
    `);

    return Response.json(
      {
        conectado: true,
        ...resultado.rows[0],
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Falha na conexão com PostgreSQL:", error.code);

    return Response.json(
      {
        conectado: false,
        mensagem: "Não foi possível conectar ao banco de dados.",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
