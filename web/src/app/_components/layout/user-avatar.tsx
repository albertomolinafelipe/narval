"use client";

import Image from "next/image";
import { useState } from "react";
import type { User } from "@/lib/user";

// A 5×5 symmetric identicon. Only the opaque account ID seeds the pixels;
// neither a URL nor a stored image is needed.
function Identicon({ id }: { id: string }) {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const hue = (hash >>> 16) % 360;
  const pixels = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      const bit = y * 3 + Math.min(x, 4 - x);
      if (hash & (1 << bit) || (x === 2 && y === 2)) {
        pixels.push(
          <rect key={y * 5 + x} x={x + 1} y={y + 1} width={1} height={1} />,
        );
      }
    }
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 7 7"
      className="h-full w-full"
      shapeRendering="crispEdges"
    >
      <rect width={7} height={7} fill={`hsl(${hue} 72% 91%)`} />
      <g fill={`hsl(${hue} 58% 42%)`}>{pixels}</g>
    </svg>
  );
}

export function UserAvatar({ user }: { user: Pick<User, "id" | "logo_url"> }) {
  const [failed, setFailed] = useState<string>();
  const src = user.logo_url;
  // Nhost supplies a transparent Gravatar by default, even without a photo.
  if (
    !src ||
    src === failed ||
    /^https?:\/\/(?:[\w-]+\.)*gravatar\.com\//i.test(src)
  ) {
    return <Identicon id={user.id} />;
  }
  return (
    <Image
      src={src}
      alt=""
      width={40}
      height={40}
      className="h-full w-full object-cover"
      unoptimized
      onError={() => setFailed(src)}
    />
  );
}
