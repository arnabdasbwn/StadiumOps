import type { Metadata } from "next";
import { StadiumProvider } from "@/context/StadiumContext";
import { Header } from "@/components/common/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "StadiumOps Volunteer Copilot",
  description: "AI-assisted stadium volunteer operations demo"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StadiumProvider>
          <div className="shell">
            <Header />
            {children}
          </div>
        </StadiumProvider>
      </body>
    </html>
  );
}
