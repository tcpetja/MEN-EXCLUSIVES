"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useFrame } from "@react-three/fiber";
import { FLAGSHIP, type SuitConfig } from "@/components/suit/config";
import { SuitCanvas, SuitScene } from "@/components/suit/Stage";
import { HERO_CHAPTERS, STUDIO, STUDIO_CHEST, cloneStage, type StageState } from "@/components/suit/lighting";

function ReadyAfter({ frames, onReady }: { frames: number; onReady: () => void }) {
  const count = useRef(0);
  useFrame(() => {
    count.current += 1;
    if (count.current === frames) onReady();
  });
  return null;
}

export function StudioView() {
  const params = useSearchParams();
  const [ready, setReady] = useState(false);

  const pick = <K extends keyof SuitConfig>(key: K): SuitConfig[K] => {
    const raw = params.get(key);
    if (raw === null) return FLAGSHIP[key];
    const base = FLAGSHIP[key];
    if (typeof base === "boolean") return (raw === "1") as SuitConfig[K];
    if (key === "color" || key === "neckwearColor") return `#${raw}` as SuitConfig[K];
    return raw as SuitConfig[K];
  };

  const config: SuitConfig = {
    cloth: pick("cloth"),
    color: pick("color"),
    pattern: pick("pattern"),
    lapel: pick("lapel"),
    buttons: pick("buttons"),
    buttonFinish: pick("buttonFinish"),
    satinLapel: pick("satinLapel"),
    jetted: pick("jetted"),
    neckwear: pick("neckwear"),
    neckwearColor: pick("neckwearColor"),
    pocketSquare: pick("pocketSquare"),
  };

  const viewName = params.get("view");
  const yaw = params.get("yaw");
  const dist = params.get("dist");
  const camY = params.get("camY");
  const camX = params.get("camX");
  const state = useMemo(() => {
    const view = viewName === "chest" ? STUDIO_CHEST : viewName === "hero" ? HERO_CHAPTERS[0] : STUDIO;
    const next = cloneStage(view);
    if (yaw !== null) next.yaw = (Number(yaw) * Math.PI) / 180;
    if (dist !== null) next.camera[2] = Number(dist);
    if (camX !== null) {
      next.camera[0] += Number(camX);
      next.target[0] += Number(camX);
    }
    if (camY !== null) {
      next.camera[1] = Number(camY);
      next.target[1] = Number(camY) - 0.04;
    }
    return next;
  }, [viewName, yaw, dist, camY, camX]);
  const stateRef = useRef<StageState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  return (
    <div
      id="studio"
      data-ready={ready}
      className="fixed inset-0 z-50 bg-obsidian"
      style={{
        backgroundImage:
          params.get("glow") === "0"
            ? undefined
            : "radial-gradient(60% 55% at 50% 42%, rgb(163 131 54 / 0.2), transparent 70%)",
      }}
    >
      {/* render continuously until the first frames are out, then hold still */}
      <SuitCanvas frameloop={ready ? "demand" : "always"}>
        <SuitScene config={config} stateRef={stateRef} stand={params.get("stand") !== "0"} />
        <ReadyAfter frames={6} onReady={() => setReady(true)} />
      </SuitCanvas>
    </div>
  );
}
