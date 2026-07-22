import { ImageResponse } from "next/og.js";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const THEME = "#111827";
const FG = "#ffffff";

function iconElement(size) {
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: THEME,
        color: FG,
        fontSize: size * 0.55,
        fontWeight: 700,
        fontFamily: "Arial, sans-serif",
      },
      children: "R",
    },
  };
}

async function generate(size, filename, { padded } = {}) {
  const inner = padded
    ? {
        type: "div",
        props: {
          style: {
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: THEME,
          },
          children: [
            {
              type: "div",
              props: {
                style: {
                  width: `${Math.round(size * 0.7)}px`,
                  height: `${Math.round(size * 0.7)}px`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: FG,
                  fontSize: size * 0.4,
                  fontWeight: 700,
                  fontFamily: "Arial, sans-serif",
                },
                children: "R",
              },
            },
          ],
        },
      }
    : iconElement(size);

  const response = new ImageResponse(inner, { width: size, height: size });
  const buffer = Buffer.from(await response.arrayBuffer());
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, buffer);
  console.log(`Wrote ${filename} (${size}x${size})`);
}

await generate(192, path.join(process.cwd(), "public/icon-192.png"));
await generate(512, path.join(process.cwd(), "public/icon-512.png"));
await generate(180, path.join(process.cwd(), "src/app/apple-icon.png"), {
  padded: true,
});
