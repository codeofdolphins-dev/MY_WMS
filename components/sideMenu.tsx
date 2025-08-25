// Step 4: Update your SideMenu Component (components/sideMenu.tsx)
"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal";
import { useAuth } from "@/contexts/AuthContext"; // Import useAuth
import clsx from "clsx";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Warehouse,
  Package,
  TrendingDown,
  TrendingUp,
  Shield,
  Truck,
  User,
  LogOut,
  Home,
} from "lucide-react";

interface SideMenuProps {
  className?: string;
}

export const SideMenu: React.FC<SideMenuProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth(); // Use the auth context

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

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = () => {
    // Use the context logout method - this will immediately update the UI
    logout();
    
    // Close modal
    setShowLogoutModal(false);
    
    // Navigate to home page
    router.push('/');
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Warehouse, label: "Warehouse", href: "/warehouse" },
    { icon: Package, label: "Products", href: "/products" },
    { icon: TrendingDown, label: "Inward", href: "/inward" },
    { icon: TrendingUp, label: "Outward", href: "/outward" },
    { icon: Shield, label: "Role Permission", href: "/role-permission" },
    { icon: Truck, label: "Vehicle", href: "/vehicle" },
    { icon: User, label: "Driver", href: "/driver" },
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
                              (item.href !== "/warehouse" && pathname.startsWith(item.href));
              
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
              <div className="flex items-center justify-between w-full">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">Logout</p>
                  {/* Display user email from context */}
                  <p className="text-xs text-default-500 truncate">
                    {user?.email || 'user@email.com'}
                  </p>
                </div>
              </div>
            )}
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-primary text-sm font-medium">
              <LogOut 
                className="cursor-pointer hover:text-danger transition-colors" 
                onClick={handleLogoutClick}
                size={20}
              />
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

      {/* Logout Confirmation Modal */}
      <Modal 
        isOpen={showLogoutModal} 
        onClose={handleCancelLogout}
        placement="center"
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            Confirm Logout
          </ModalHeader>
          <ModalBody>
            <p>
              Are you sure you want to logout? This will clear all your session data and you will need to login again.
            </p>
          </ModalBody>
          <ModalFooter>
            <Button 
              color="default" 
              variant="light" 
              onPress={handleCancelLogout}
            >
              Cancel
            </Button>
            <Button 
              color="danger" 
              onPress={handleConfirmLogout}
            >
              Logout
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};