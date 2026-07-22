import { ImageResponse } from "next/og";

export const alt = "Ridgegear";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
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
          background: "#2e4020",
          color: "#fdfbf7",
        }}
      >
        <div
          style={{
            fontSize: 96,
            fontWeight: 700,
            letterSpacing: -2,
            display: "flex",
          }}
        >
          Ridgegear
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 32,
            color: "#c1cfad",
            display: "flex",
          }}
        >
          Gestion de matériel, projets et checklists de sac à dos
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
