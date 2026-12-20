"use client";
import { createContext, useContext } from "react";

/** Filtredeki nitelik kodları: arama ekranında adres çubuğundan, nitelik sayfasında yerel durumdan gelir */
export interface KodSecimiDeger { secili: string[]; degistir: (kod: string) => void }
const Baglam = createContext<KodSecimiDeger>({ secili: [], degistir: () => {} });
export const KodSecimi = Baglam.Provider;
export const useKodSecimi = () => useContext(Baglam);
