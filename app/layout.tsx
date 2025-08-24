"use client";

import "@/styles/globals.css";
import { Link } from "@heroui/link";
import clsx from "clsx";
import { useState, useEffect } from "react";

import { Providers } from "./providers";
import { SideMenu } from "@/components/sideMenu";

import { siteConfig } from "@/config/site";
import { fontSans } from "@/config/fonts";
import { Navbar } from "@/components/navbar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const checkAuthStatus = () => {
      try {
        const userData = localStorage.getItem('wms_user');
        setIsLoggedIn(!!userData);
      } catch (error) {
        console.error('Error checking auth status:', error);
        setIsLoggedIn(false);
      } finally {
        setIsLoading(false);
      }
    };

    // Check if mobile view
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkAuthStatus();
    checkMobile();

    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'wms_user') {
        setIsLoggedIn(!!e.newValue);
      }
    };

    // Listen for resize changes
    const handleResize = () => {
      checkMobile();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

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
          <div className="relative flex h-screen">
            {/* Side Menu - only show if logged in */}
            {isLoggedIn && <SideMenu />}
            
            {/* Main Content Area */}
            <div className="flex flex-col flex-1 min-w-0">
              {/* Navbar - only show if logged in */}
              {isLoggedIn && <Navbar />}
              
              <main 
                className={clsx(
                  "flex-grow overflow-auto",
                  // Adjust padding based on login status and screen size
                  isLoggedIn 
                    ? isMobile 
                      ? "p-4 pt-20" // More top padding on mobile due to menu toggle button
                      : "p-6 pt-20" // Normal padding on desktop
                    : "container mx-auto max-w-7xl px-6 pt-8" // Centered container when not logged in
                )}
              >
                {children}
              </main>
              
              <footer className="w-full flex items-center justify-center py-3 border-t border-divider">
                <p className="text-sm text-default-500">
                  © 2025 WMS System. All rights reserved.
                </p>
              </footer>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}