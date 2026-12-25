"use client";
import { RotateCw } from "@/components/Ikon";

/** Veri yüklenemediğinde sayfayı yeniden yükler; yerel kayıtlar (puan, liste) korunur. */
export function YenidenDene() {
  return <button type="button" className="dg-sade mt-2" onClick={() => location.reload()}><RotateCw size={16} aria-hidden />Yeniden deneyin</button>;
}
