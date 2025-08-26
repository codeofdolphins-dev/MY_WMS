"use client";

import "@/styles/globals.css";
import { Link } from "@heroui/link";
import clsx from "clsx";
import { useState, useEffect } from "react";

import { Providers } from "./providers";
import { SideMenu } from "@/components/sideMenu";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

import { siteConfig } from "@/config/site";
import { fontSans } from "@/config/fonts";
import { Navbar } from "@/components/navbar";

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, isLoading } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();

    const handleResize = () => {
      checkMobile();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Show loading spinner while checking auth status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-default-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen">
      {/* Side Menu - only show if logged in */}
      {isLoggedIn && <SideMenu />}

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Navbar - only show if logged in */}
        {isLoggedIn && <Navbar />}

        <main
          className={clsx(
            "flex-grow overflow-auto bg-gray-100",
            // Adjust padding based on login status and screen size
            isLoggedIn
              ? isMobile
                ? "p-4 pt-20" // More top padding on mobile due to menu toggle button
                : "p-6 pt-0" // Normal padding on desktop
              : "container mx-auto max-w-7xl px-6 pt-8" // Centered container when not logged in
          )}
        >
          {children}
        </main>

        {
          isLoggedIn &&
          <footer className="w-full flex items-center justify-center py-3 border-t border-divider">
            <p className="text-sm text-default-500">
              © 2025 WMS System. All rights reserved.
            </p>
          </footer>
        }
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body
        className={clsx(
          "min-h-screen text-foreground bg-background font-sans antialiased",
          fontSans.variable,
        )}
      >
        <Providers themeProps={{ attribute: "class", defaultTheme: "dark" }}>
          <AuthProvider>
            <LayoutContent>{children}</LayoutContent>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}