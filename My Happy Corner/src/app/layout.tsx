import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Warm Private Corner 暖心私隅",
  description: "A gentle, private, reusable personal site template."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
