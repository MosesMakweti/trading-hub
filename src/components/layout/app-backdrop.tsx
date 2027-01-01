"use client";

import Image from "next/image";
import { useState } from "react";
import { builtIn, officeImage, type Background } from "@/lib/workspace-background";

export function AppBackdrop({ selection = "walnut", customUrl }: {
  selection?: Background;
  customUrl?: string;
}) {
  const [failed, setFailed] = useState<string>();
  const office = builtIn(selection);
  const personal = selection === "custom" && customUrl !== failed ? customUrl : undefined;
  return (
    <div aria-hidden className="office-backdrop">
      {personal ? (
        <Image unoptimized fill src={personal} alt="" onError={() => setFailed(personal)} />
      ) : (
        <picture>
          <source media="(max-width: 700px)" srcSet={officeImage(office.id, 960)} />
          <Image unoptimized fill loading="eager" src={officeImage(office.id, 1600)} alt="" />
        </picture>
      )}
      <div className="office-shade" style={{ opacity: personal ? 0.55 : office.shade }} />
    </div>
  );
}
