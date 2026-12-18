"use client";

import Image from "next/image";
import { createAvatar } from "@dicebear/core";
import * as identicon from "@dicebear/identicon";
import { useMemo, useState } from "react";
import type { User } from "@/lib/user";

function Identicon({ id }: { id: string }) {
  const src = useMemo(
    () =>
      createAvatar(identicon, {
        seed: id,
        scale: 72,
        backgroundColor: ["f1f5f9"],
      }).toDataUri(),
    [id],
  );
  return (
    <Image
      src={src}
      alt=""
      width={40}
      height={40}
      className="h-full w-full"
      unoptimized
    />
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
