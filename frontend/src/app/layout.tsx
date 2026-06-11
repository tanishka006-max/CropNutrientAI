import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/context/providers";

export const metadata: Metadata = {
  title: {
    default: "CropNutrient AI",
    template: "%s | CropNutrient AI",
  },
  description: "AI-Powered Crop Nutrient Deficiency Detection for Indian Agriculture",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
