"use client";

import { TopBar } from "./TopBar";
import { Viewfinder } from "./Viewfinder";
import { AdjustmentsPanel } from "./AdjustmentsPanel";
import { Filmstrip } from "./Filmstrip";

export function StudioScreen() {
  return (
    <div className="flex h-screen w-full flex-col bg-void">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Viewfinder />
        <AdjustmentsPanel />
      </div>
      <Filmstrip />
    </div>
  );
}
