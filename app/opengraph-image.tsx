import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#0b0b0d",
          color: "#ededed",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, color: "#818cf8" }}>{SITE_NAME}</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 76, lineHeight: 1.15 }}>
          Learn any topic from sources you can check
        </div>
      </div>
    ),
    size,
  );
}
