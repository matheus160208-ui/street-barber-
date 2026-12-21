/* Gera DEMO_PASSWORD_HASH e um DEMO_COOKIE_SECRET aleatório.
   A senha é digitada por você no terminal (não aparece na tela nem é salva).
   Uso: npm run demo:hash */
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { randomBytes } from "node:crypto";
import { hashDemoPassword } from "../src/lib/demo-crypto.ts";

const muted = new Writable({ write: (_c, _e, cb) => cb() });
const rl = createInterface({ input: process.stdin, output: muted, terminal: true });
process.stdout.write("Senha da demonstração (mín. 10 caracteres): ");
rl.question("", async (pw) => {
  rl.close();
  process.stdout.write("\n");
  if (pw.length < 10) {
    console.error("Senha muito curta.");
    process.exit(1);
  }
  console.log("\nCopie para as variáveis de ambiente da hospedagem (site da demo):\n");
  console.log(`DEMO_PASSWORD_HASH=${await hashDemoPassword(pw)}`);
  console.log(`DEMO_COOKIE_SECRET=${randomBytes(32).toString("base64url")}`);
});
