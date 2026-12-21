import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = {
  title: "FruitLab Stories — Studio de création",
  description:
    "Concevez vos histoires verticales, du scénario à la publication.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
