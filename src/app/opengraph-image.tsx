import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_LOGO } from "@/lib/brand";

export const alt = "Street Company Barbearia — Umuarama, PR";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Imagem de compartilhamento com a logo original (sem alterações) sobre fundo da marca. */
export default async function OpengraphImage() {
  const logo = BRAND_LOGO
    ? `data:image/png;base64,${(await readFile(join(process.cwd(), "public", BRAND_LOGO.src))).toString("base64")}`
    : null;
  const logoH = 420;
  const logoW = BRAND_LOGO ? Math.round((BRAND_LOGO.width / BRAND_LOGO.height) * logoH) : 0;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 45%, #5b16b3 0%, #22064a 45%, #050407 80%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} width={logoW} height={logoH} alt="" />
        ) : (
          <div style={{ fontSize: 90, fontWeight: 900 }}>STREET COMPANY</div>
        )}
        <div style={{ fontSize: 30, letterSpacing: 6, marginTop: 8, color: "#e6d6ff" }}>
          MAIS QUE BARBEARIA. UMA EXPERIÊNCIA STREET.
        </div>
      </div>
    ),
    size,
  );
}
