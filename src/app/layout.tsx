import "./globals.css";
import { AuthProvider } from "@/lib/contexts/AuthContext";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";

export const metadata = {
  title: "Blaze - Social Network",
  description: "Share moments, connect with friends",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-zinc-950 text-zinc-100 antialiased">
        <AuthProvider>
          <Header />
          {children}
          <Navigation />
        </AuthProvider>
      </body>
    </html>
  );
}
