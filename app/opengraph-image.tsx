import { ImageResponse } from "next/og";
import { profile, skills } from "@/data/resume";

// The preview card shown when the site is shared on LinkedIn, X, Facebook, Slack, WhatsApp, etc.
export const alt = `${profile.name}: ${profile.title} in ${profile.location}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const host = profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "");
const chips = [...skills.map((g) => g.items[0]), "Travel-tech"];

// Fixed starfield so the image is identical on every build.
const stars = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 977) % 1200,
  y: (i * 613) % 630,
  r: 1 + ((i * 7) % 3),
  o: 0.2 + ((i * 13) % 7) / 10,
  c: ["#ffffff", "#62e6ea", "#9a86ff", "#ff86cc", "#ffcf8a"][i % 5],
}));

export default function Image() {
  const parts = profile.name.split(" ");
  const last = parts.pop();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(circle at 20% 0%, #10303a 0%, #020309 45%), #020309",
          color: "#eef1f8",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {stars.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              width: s.r,
              height: s.r,
              borderRadius: 9,
              background: s.c,
              opacity: s.o,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            right: -120,
            bottom: -160,
            width: 620,
            height: 620,
            borderRadius: 620,
            background: "radial-gradient(circle, rgba(154,134,255,0.45), rgba(255,134,204,0.12) 45%, transparent 70%)",
          }}
        />
        {/* HUD corner brackets */}
        {[
          { top: 28, left: 28, borderTop: "2px solid #62e6ea", borderLeft: "2px solid #62e6ea" },
          { top: 28, right: 28, borderTop: "2px solid #62e6ea", borderRight: "2px solid #62e6ea" },
          { bottom: 28, left: 28, borderBottom: "2px solid #62e6ea", borderLeft: "2px solid #62e6ea" },
          { bottom: 28, right: 28, borderBottom: "2px solid #62e6ea", borderRight: "2px solid #62e6ea" },
        ].map((b, i) => (
          <div key={i} style={{ position: "absolute", width: 34, height: 34, ...b }} />
        ))}

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 4, color: "#a1a9bd" }}>
          <div style={{ width: 12, height: 12, borderRadius: 12, background: "#7cf2b0" }} />
          {`${profile.location} · ${host}`.toUpperCase()}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
            {parts.join(" ")}&nbsp;
            <span
              style={{
                backgroundImage: "linear-gradient(100deg, #62e6ea, #9a86ff 55%, #ff86cc)",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {last}
            </span>
          </div>
          <div style={{ fontSize: 40, marginTop: 22, color: "#eef1f8" }}>{profile.title}</div>
          <div style={{ fontSize: 28, marginTop: 10, color: "#a1a9bd" }}>{profile.subtitle}</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {chips.map((c) => (
            <div
              key={c}
              style={{
                fontSize: 22,
                padding: "8px 16px",
                border: "1px solid rgba(200,214,255,0.3)",
                borderRadius: 4,
                color: "#dfe6f5",
                background: "rgba(10,13,24,0.6)",
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
