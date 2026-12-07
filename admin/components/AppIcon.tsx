"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

const isHttpUrl = (value: string) => /^https?:\/\/\S+$/i.test(value.trim());

export default function AppIcon({ src, size = 40 }: { src: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const inner = Math.round(size * 0.5);

  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl bg-mint"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {isHttpUrl(src) && !failed ? (
        <Image src={src.trim()} alt="" width={inner} height={inner} unoptimized onError={() => setFailed(true)} />
      ) : (
        <ImageOff className="text-neutral-400" style={{ width: inner * 0.8, height: inner * 0.8 }} />
      )}
    </span>
  );
}
