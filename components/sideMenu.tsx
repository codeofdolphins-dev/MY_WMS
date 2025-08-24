"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import clsx from "clsx";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Home,
  Package,
  Users,
  Settings,
  BarChart3,
  FileText,
  LogOut,
} from "lucide-react";

interface SideMenuProps {
  className?: string;
}

export const SideMenu: React.FC<SideMenuProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();

  // Check if mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // Auto-open on desktop, auto-close on mobile
      setIsOpen(window.innerWidth >= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Close menu when clicking outside on mobile
  useEffect(() => {
    if (!isMobile) return;

    const handleClickOutside = (event: MouseEvent) => {
      const sideMenu = document.getElementById("side-menu");
      const toggleButton = document.getElementById("menu-toggle");
      
      if (
        isOpen &&
        sideMenu &&
        !sideMenu.contains(event.target as Node) &&
        toggleButton &&
        !toggleButton.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, isMobile]);

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Package, label: "Inventory", href: "/inventory" },
    { icon: Users, label: "Suppliers", href: "/suppliers" },
    { icon: BarChart3, label: "Reports", href: "/reports" },
    { icon: FileText, label: "Orders", href: "/orders" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      {isMobile && (
        <Button
          id="menu-toggle"
          isIconOnly
          variant="ghost"
          className="fixed top-4 left-4 z-50 md:hidden"
          onPress={toggleMenu}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>
      )}

      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" />
      )}

      {/* Side Menu */}
      <aside
        id="side-menu"
        className={clsx(
          "fixed top-0 left-0 h-full bg-background border-r border-divider z-50 transition-all duration-300 ease-in-out",
          // Width based on open state
          isOpen ? "w-64" : "w-16",
          // Mobile specific styles
          isMobile && !isOpen && "-translate-x-full",
          isMobile && "shadow-large",
          // Desktop specific styles
          !isMobile && !isOpen && "w-16",
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-divider">
          {isOpen && (
            <h2 className="font-semibold text-lg truncate">
              WMS System
            </h2>
          )}
          
          {/* Desktop Toggle Button */}
          {!isMobile && (
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              onPress={toggleMenu}
              className="ml-auto"
            >
              {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </Button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || 
                              (item.href !== "/dashboard" && pathname.startsWith(item.href));
              
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={clsx(
                      "flex items-center gap-3 p-3 rounded-lg transition-colors text-foreground",
                      !isOpen && "justify-center",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-md" 
                        : "hover:bg-default-100 hover:text-foreground"
                    )}
                  >
                    <Icon size={20} className="flex-shrink-0" />
                    {isOpen && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {/* Active indicator when collapsed */}
                    {!isOpen && isActive && (
                      <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-divider">
          <div
            className={clsx(
              "flex items-center gap-3 p-2",
              !isOpen && "justify-center"
            )}
          >
            {isOpen && (
              <div className="flex items-center justify-between w-100">
                <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Logout</p>
                <p className="text-xs text-default-500 truncate">user@email.com</p>
              </div>
              </div>
            )}
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-primary text-sm font-medium">
              
            <LogOut  className="cursor-pointer"/>
            </div>
          </div>
        </div>
      </aside>

      {/* Content Spacer for Desktop */}
      {!isMobile && (
        <div
          className={clsx(
            "transition-all duration-300 ease-in-out",
            isOpen ? "ml-64" : "ml-16"
          )}
        />
      )}
    </>
  );
};