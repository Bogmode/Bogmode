"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const SkinCtx = createContext({ skin: "asiimov", setSkin: () => {} });
export function useSkin() { return useContext(SkinCtx); }

const SKINS = ["asiimov", "verdant", "vulcan", "manticore", "donatello", "mono"];
// Product pages bring their own totem. Everywhere else the visitor's pick applies.
const WORLDS = { "/drone-shepherd": "verdant", "/agents": "vulcan", "/sprint": "vulcan" };

export default function SkinProvider({ children }) {
  const pathname = usePathname();
  const [pickedOn, setPickedOn] = useState(null); // a pick made on a product page wins until you leave it
  const [skin, setSkin] = useState("asiimov");
  const [hasSelectedSkin, setHasSelectedSkin] = useState(false);
  // Remember the chosen totem between visits.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("bm-skin");
      if (saved && SKINS.includes(saved)) setSkin(saved);
    } catch {}
  }, []);
  const selectSkin = (nextSkin) => {
    setHasSelectedSkin(true);
    setPickedOn(pathname);
    setSkin(nextSkin);
    try { localStorage.setItem("bm-skin", nextSkin); } catch {}
  };
  const active = (pickedOn !== pathname && WORLDS[pathname]) || skin;
  return (
    <SkinCtx.Provider value={{ skin: active, setSkin: selectSkin, hasSelectedSkin }}>
      <div className="bm" data-skin={active}>{children}</div>
    </SkinCtx.Provider>
  );
}
