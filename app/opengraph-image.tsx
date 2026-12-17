import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { ImageResponse } from "next/og";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadGoogleFont(family: string, weight: number, text: string) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(
    text
  )}`;
  const css = await (await fetch(cssUrl)).text();
  const fontUrl = css.match(
    /src: url\((.+?)\) format\('(opentype|truetype)'\)/
  )?.[1];

  if (!fontUrl) {
    throw new Error(`Could not resolve the ${family} font file`);
  }

  const response = await fetch(fontUrl);

  if (!response.ok) {
    throw new Error(`Could not download the ${family} font file`);
  }

  return response.arrayBuffer();
}

export default async function OpengraphImage() {
  const [robotoSlab, roboto] = await Promise.all([
    loadGoogleFont("Roboto+Slab", 700, SITE_NAME.toUpperCase()),
    loadGoogleFont("Roboto", 300, SITE_DESCRIPTION),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          backgroundColor: "#FFF9F9",
          borderLeft: "24px solid #4701FF",
        }}
      >
        <div
          style={{
            fontFamily: "Roboto Slab",
            fontSize: 84,
            lineHeight: 1,
            color: "#000000",
          }}
        >
          {SITE_NAME.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: "Roboto",
            fontSize: 38,
            lineHeight: 1.4,
            color: "#000000",
          }}
        >
          {SITE_DESCRIPTION}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Roboto Slab", data: robotoSlab, weight: 700, style: "normal" },
        { name: "Roboto", data: roboto, weight: 300, style: "normal" },
      ],
    }
  );
}
