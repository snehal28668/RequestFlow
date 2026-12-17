import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "RequestFlow", description: "Role-based request workflow assessment app" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}