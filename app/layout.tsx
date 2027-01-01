import "./globals.css";import Theme from "../components/Theme";
export const metadata = {
  title: "Relay • Support desk",
  description: "Prioritize customer tickets and review AI-assisted replies.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><Theme/>{children}</body>
    </html>
  );
}
