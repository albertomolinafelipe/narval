"use client";

import { useEffect, useState } from "react";
import { getNhost } from "../nhost";

// Draft images require a bearer token. Keep blob URLs out of cached profile data.
export function useProfileImage(reference?: string) {
  const [preview, setPreview] = useState<{ reference: string; url: string }>();
  const privateFile = reference?.startsWith("nhost://");
  useEffect(() => {
    if (!privateFile || !reference) return;
    const controller = new AbortController();
    let url: string | undefined;
    getNhost()
      .then((client) =>
        client.storage.getFile(
          reference.slice(8),
          {},
          { signal: controller.signal },
        ),
      )
      .then(({ body }) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(body);
        setPreview({ reference, url });
      })
      .catch(() => {
        /* The image placeholder remains available for replacement. */
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [privateFile, reference]);
  if (!privateFile) return reference;
  return preview?.reference === reference ? preview?.url : undefined;
}
