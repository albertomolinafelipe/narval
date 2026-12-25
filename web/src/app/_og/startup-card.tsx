import { ImageResponse } from "next/og";
import type { Startup } from "@/lib/startup/profile";
import { SITE_NAME } from "@/lib/site";

/** Facebook/LinkedIn/WhatsApp all crop to roughly this. */
export const OG_SIZE = { width: 1200, height: 630 };

// Narval's mark, inlined: the card is rendered outside the browser, so it can't
// reach a component or a stylesheet.
const LOGO_PATH =
  "M361.00,651.37 C359.62,651.17 354.45,650.52 349.50,649.92 C329.58,647.52 297.41,639.50 283.50,633.46 C281.85,632.74 277.12,630.71 273.00,628.95 C242.67,616.02 215.70,597.43 192.61,573.56 C183.73,564.38 168.71,544.56 164.25,536.13 C163.56,534.82 161.89,531.67 160.55,529.13 C156.27,521.01 150.12,505.49 148.17,497.87 C144.23,482.50 143.85,480.19 143.29,468.44 C142.70,456.02 144.71,438.56 147.37,433.00 C148.51,430.62 148.93,430.51 156.03,430.79 C170.19,431.35 189.53,434.84 195.95,437.99 C196.80,438.41 200.43,440.04 204.00,441.62 C226.71,451.60 243.61,464.90 258.14,484.23 L261.79,489.08 L283.64,489.44 C295.66,489.64 308.43,490.28 312.00,490.87 C323.13,492.67 336.10,496.83 346.00,501.77 L355.50,506.50 L355.32,512.79 C354.69,535.25 338.53,561.39 319.36,570.96 C316.96,572.16 315.00,573.45 315.00,573.83 C315.00,575.48 322.52,578.72 335.50,582.65 C344.01,585.23 369.89,585.24 382.50,582.66 C408.77,577.29 430.04,569.73 453.89,557.31 C482.15,542.59 503.25,526.94 527.12,503.01 C550.13,479.93 553.91,470.99 546.89,456.26 C544.99,452.29 541.00,446.74 536.71,442.12 C529.71,434.56 516.38,423.00 514.66,423.00 C514.17,423.00 514.08,425.05 514.46,427.56 C516.98,444.36 513.04,474.11 506.40,488.50 C499.17,504.16 491.40,508.51 476.15,505.44 C465.84,503.36 456.40,499.63 445.00,493.14 C417.84,477.66 394.53,450.15 384.75,422.00 L382.49,415.50 L375.00,415.25 C370.87,415.11 360.18,414.30 351.23,413.44 C277.36,406.38 218.20,380.89 176.95,338.35 C165.89,326.95 162.54,322.84 154.23,310.50 C131.12,276.16 124.34,237.79 135.04,201.87 C137.33,194.16 141.66,184.33 143.17,183.40 C144.14,182.79 147.43,185.05 158.11,193.67 C161.75,196.60 168.28,200.68 172.61,202.72 C180.27,206.33 180.83,206.44 192.00,206.46 C203.31,206.48 203.63,206.42 211.36,202.65 C221.80,197.56 232.40,187.26 236.85,177.86 C244.51,161.70 241.86,143.52 230.21,132.23 C227.19,129.30 221.65,125.68 215.66,122.73 C210.35,120.11 206.00,117.62 206.00,117.19 C206.00,116.02 215.33,110.64 227.00,105.10 C269.46,84.94 316.35,76.39 369.96,79.03 C412.13,81.11 453.33,90.65 486.82,106.11 C502.01,113.12 516.84,120.60 522.00,123.85 C550.42,141.77 567.82,155.63 587.03,175.65 C597.44,186.51 615.55,209.02 621.50,218.50 C623.57,221.80 626.72,226.75 628.50,229.50 C636.87,242.39 648.78,268.11 654.57,285.79 C665.09,317.88 669.64,348.27 668.67,380.00 C666.44,452.83 638.98,516.08 587.04,568.05 C550.97,604.13 510.34,627.82 460.50,641.83 C441.78,647.09 439.07,647.64 420.68,649.99 C408.83,651.50 399.68,651.97 384.18,651.86 C372.81,651.79 362.38,651.57 361.00,651.37 Z M316.68,211.43 C331.34,199.76 325.18,177.51 306.92,176.19 C296.52,175.44 289.01,180.03 285.51,189.29 C283.92,193.49 283.85,194.75 284.94,199.60 C286.31,205.75 290.58,211.44 295.48,213.66 C297.38,214.52 301.17,214.92 305.68,214.75 C311.95,214.50 313.34,214.08 316.68,211.43 Z M190.70,193.30 C190.44,192.86 189.92,189.12 189.55,185.00 C188.43,172.55 186.07,155.92 184.37,148.50 C182.95,142.31 177.74,124.61 176.35,121.25 C175.57,119.38 177.73,119.73 183.40,122.41 C186.21,123.73 191.20,126.02 194.50,127.50 C220.21,139.03 223.49,141.61 226.56,152.63 C228.09,158.15 228.10,159.08 226.61,164.88 C223.73,176.10 216.05,185.39 205.55,190.34 C200.14,192.88 191.48,194.61 190.70,193.30 Z M166.31,181.75 C159.78,176.66 150.56,169.43 145.81,165.67 L137.19,158.84 L136.50,151.67 C135.01,136.28 130.55,116.65 125.45,103.07 C124.12,99.53 123.20,96.46 123.41,96.26 C123.97,95.70 133.74,99.86 154.16,109.35 C161.49,112.76 161.92,113.15 164.47,118.70 C167.73,125.81 173.28,143.05 175.36,152.50 C178.47,166.68 180.90,191.00 179.20,191.00 C178.64,191.00 172.84,186.84 166.31,181.75 Z M108.83,136.25 C100.28,129.24 90.59,121.25 87.30,118.50 L81.32,113.50 L78.54,102.00 C77.01,95.67 74.24,86.39 72.38,81.36 C70.52,76.34 69.00,71.95 69.00,71.61 C69.00,70.34 71.19,71.18 84.66,77.61 C92.27,81.24 100.76,85.22 103.51,86.45 C107.98,88.44 108.87,89.39 111.71,95.20 C116.65,105.34 120.69,118.30 123.99,134.66 C126.15,145.32 126.45,149.00 125.19,149.00 C124.74,149.00 117.38,143.26 108.83,136.25 Z M65.52,101.73 C63.95,100.50 61.28,98.32 59.58,96.89 C57.89,95.45 51.77,90.50 46.00,85.89 C18.94,64.29 4.36,51.92 2.78,49.23 C1.34,46.77 1.27,46.01 2.37,44.51 C3.42,43.08 4.44,42.86 7.46,43.43 C9.54,43.82 11.98,44.54 12.87,45.03 C13.77,45.53 16.52,46.79 19.00,47.85 C21.48,48.91 25.75,50.79 28.50,52.03 C31.25,53.27 37.77,56.20 43.00,58.55 C52.47,62.80 52.51,62.83 56.56,69.82 C60.37,76.38 69.88,102.45 68.85,103.48 C68.59,103.74 67.09,102.95 65.52,101.73 Z";

function Mark({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 670 670">
      <path fill={color} fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

const GLASS = "rgba(255,255,255,0.16)";

/** Narval's own mark, small, top-left — it should read as a Narval card. */
function Wordmark() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Mark size={34} color="#ffffff" />
      <span style={{ fontSize: 28, fontWeight: 600, color: "#ffffff" }}>
        {SITE_NAME}
      </span>
    </div>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span
      style={{
        display: "flex",
        fontSize: 26,
        fontWeight: 600,
        color: "#ffffff",
        background: GLASS,
        border: "1px solid #ffffff",
        padding: "12px 26px",
        borderRadius: 999,
      }}
    >
      {label}
    </span>
  );
}

export function startupOgImage(startup: Startup, logo: string | null) {
  const asks = [
    startup.is_hiring ? "Need crew" : null,
    startup.is_raising ? "Raising" : null,
  ].filter(Boolean) as string[];

  const facts = [startup.stage, startup.industry, startup.location]
    .filter(Boolean)
    .join("   ·   ");

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
        backgroundColor: "#020617",
        backgroundImage:
          "linear-gradient(135deg, #020617 0%, #0b1c46 45%, #1d4ed8 100%)",
      }}
    >
      {/* Oversized mark bleeding off the right edge, as a watermark */}
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 55,
          left: 706,
        }}
      >
        <Mark size={560} color="rgba(255,255,255,0.09)" />
      </div>

      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 52,
          left: 64,
          width: OG_SIZE.width - 128,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Wordmark />
        <div style={{ display: "flex", gap: 14 }}>
          {asks.map((ask) => (
            <Pill key={ask} label={ask} />
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          left: 64,
          bottom: 78,
          width: OG_SIZE.width - 128,
          gap: 22,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt=""
              width={136}
              height={136}
              style={{
                width: 136,
                height: 136,
                borderRadius: 30,
                objectFit: "cover",
                border: "3px solid #ffffff",
              }}
            />
          ) : (
            <div
              style={{
                width: 136,
                height: 136,
                borderRadius: 30,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: GLASS,
                border: "3px solid #ffffff",
                fontSize: 66,
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              {Array.from(startup.name)[0]?.toUpperCase()}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span
              style={{
                fontSize: startup.name.length > 18 ? 52 : 80,
                maxWidth: 890,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontWeight: 700,
                color: "#ffffff",
                lineHeight: 1.02,
                letterSpacing: -2,
              }}
            >
              {startup.name}
            </span>
            {facts && (
              <span
                style={{
                  fontSize: 25,
                  maxWidth: 890,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  color: "rgba(255,255,255,0.7)",
                  textTransform: "capitalize",
                }}
              >
                {facts.slice(0, 100)}
              </span>
            )}
          </div>
        </div>

        {startup.tagline && (
          <span
            style={{
              fontSize: 40,
              color: "rgba(255,255,255,0.95)",
              lineHeight: 1.22,
            }}
          >
            {Array.from(startup.tagline).slice(0, 100).join("")}
          </span>
        )}
      </div>
    </div>,
    OG_SIZE,
  );
}
