import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { hashPassword } from "better-auth/crypto";

// Readline handles editing, but its output never echoes the password.
const hiddenOutput = new Writable({
  write(_chunk, _encoding, callback) { callback(); },
});
const controller = new AbortController();
let reader;
let closing = false;
let inputError;

async function readPassword(prompt) {
  process.stdout.write(prompt);
  try {
    return await reader.question("", { signal: controller.signal });
  } finally {
    process.stdout.write("\n");
  }
}

try {
  if (!process.stdin.isTTY) {
    throw new Error("Execute npm run auth:hash em um terminal interativo, sem redirecionar a entrada.");
  }
  reader = createInterface({
    input: process.stdin,
    output: hiddenOutput,
    terminal: true,
    historySize: 0,
  });
  reader.on("SIGINT", () => controller.abort());
  reader.on("close", () => controller.abort());
  reader.on("error", error => {
    // Some Windows pseudoterminals reject restoring console mode on shutdown.
    if (closing && process.platform === "win32" && error.code === "EPERM") return;
    inputError = error;
    controller.abort();
  });
  const password = await readPassword("Senha (12 a 128 caracteres; digitação oculta): ");
  if (password.length < 12 || password.length > 128) {
    throw new Error("A senha deve ter entre 12 e 128 caracteres.");
  }
  const confirmation = await readPassword("Confirme a senha: ");
  if (password !== confirmation) throw new Error("As senhas não coincidem.");
  console.log("\nCopie este hash para account.password:");
  console.log(await hashPassword(password));
} catch (error) {
  console.error(inputError?.message ?? (error.name === "AbortError" ? "Operação cancelada." : error.message));
  process.exitCode = 1;
} finally {
  closing = true;
  reader?.close();
  process.stdin.pause();
  process.stdin.unref?.();
  hiddenOutput.end();
}
