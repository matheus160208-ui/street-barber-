import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hashDemoPassword,
  signDemoToken,
  verifyDemoPassword,
  verifyDemoToken,
} from "../../src/lib/demo-crypto.ts";
import { sniffImage } from "../../src/lib/admin/image-validation.ts";

const SECRET = "x".repeat(40);

test("hash da senha da demo verifica só a senha correta", async () => {
  const h = await hashDemoPassword("senha-de-teste-123", 100_000);
  assert.match(h, /^pbkdf2\$100000\$/);
  assert.equal(await verifyDemoPassword("senha-de-teste-123", h), true);
  assert.equal(await verifyDemoPassword("senha-errada", h), false);
  assert.equal(await verifyDemoPassword("x", "lixo"), false);
});

test("token da demo: assinatura, validade e adulteração", async () => {
  const now = 1_800_000_000;
  const t = await signDemoToken(now + 3600, SECRET);
  assert.equal(await verifyDemoToken(t, SECRET, now), true);
  assert.equal(await verifyDemoToken(t, SECRET, now + 7200), false, "expirado");
  assert.equal(await verifyDemoToken(t, "y".repeat(40), now), false, "outro segredo");
  const [, sig] = t.split(".");
  assert.equal(await verifyDemoToken(`${now + 999999}.${sig}`, SECRET, now), false, "prazo adulterado");
  assert.equal(await verifyDemoToken(undefined, SECRET, now), false);
  assert.equal(await verifyDemoToken(t, "curto", now), false, "segredo fraco recusado");
});

test("validação de imagem por assinatura de bytes", () => {
  const png = new Uint8Array(32);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  new DataView(png.buffer).setUint32(16, 800);
  new DataView(png.buffer).setUint32(20, 600);
  assert.deepEqual(sniffImage(png), { mime: "image/png", ext: "png", width: 800, height: 600 });

  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0, 0, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x2c, 0x01, 0x90, 0, 0]);
  assert.deepEqual(sniffImage(jpeg), { mime: "image/jpeg", ext: "jpg", width: 400, height: 300 });

  const fakeSvg = new TextEncoder().encode("<svg onload=alert(1)>");
  assert.equal(sniffImage(fakeSvg), null);
  const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(sniffImage(exe), null);
});
