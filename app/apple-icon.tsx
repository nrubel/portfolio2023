import { ImageResponse } from "next/og";

// Home-screen icon for iOS (and a PNG fallback icon for crawlers that skip SVG favicons).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#05060f",
          gap: 8,
        }}
      >
        <svg width="112" height="112" viewBox="10 12 44 40">
          <path d="M14 48V16h6l14 20V16h6v32h-6L20 28v20z" fill="#3cf0ff" />
          <path d="M44 16h6v32h-6z" fill="#ff3ea5" />
        </svg>
      </div>
    ),
    size,
  );
}
