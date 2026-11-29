import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getServerSession } from "@/lib/serverAuth";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TaskMaster | Intelligent To-Do Lists",
  description: "A modern, industry-grade task management web application.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  const user = session
    ? { id: session.userId, name: session.name, email: session.email }
    : null;

  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-[#020617] bg-grid-cyan`}>
        <Navbar user={user} />
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
