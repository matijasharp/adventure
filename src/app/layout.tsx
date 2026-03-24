import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terra Quads | Premium Adventure",
  description: "Experience the ultimate quad adventure in Istria.",
};

// Minimal passthrough — html/body are rendered in app/[locale]/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children as React.ReactElement;
}
