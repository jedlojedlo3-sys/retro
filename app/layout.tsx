import type { Metadata } from "next";
import "./style.css";

export const metadata: Metadata = {
  title: "Vodja gradbišča · Projekt G-27",
  description: "Vodi razširitev avtoceste iz dveh na tri pasove v vsako smer v slovenski zgodbeni simulaciji.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="sl"><body>{children}</body></html>;
}
