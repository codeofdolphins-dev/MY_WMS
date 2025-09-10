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
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Warehouse,
  Package,
  Shield,
  Truck,
  User,
  LogOut,
  Home,
  FileText,
  List as ListIcon,
  Wallet,
  Bus,
  Users,
} from "lucide-react";

interface MenuItem {
  icon?: any;
  label: string;
  href: string;
  child?: MenuItem[];
}

interface SideMenuProps {
  className?: string;
}

export const SideMenu: React.FC<SideMenuProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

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

  const toggleExpanded = (href: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(href)) {
      newExpanded.delete(href);
    } else {
      newExpanded.add(href);
    }
    setExpandedItems(newExpanded);
  };

  // Auto-expand items that contain the current path
  useEffect(() => {
    const newExpanded = new Set<string>();
    
    const checkPath = (items: MenuItem[], parentHref?: string) => {
      items.forEach(item => {
        if (item.child && item.child.length > 0) {
          const hasActiveChild = item.child.some(child => 
            pathname === child.href || 
            (child.child && child.child.some(grandChild => pathname === grandChild.href))
          );
          
          if (hasActiveChild || pathname.startsWith(item.href)) {
            newExpanded.add(item.href);
          }
          
          // Recursively check children
          checkPath(item.child, item.href);
        }
      });
    };
    
    checkPath(menuItems);
    setExpandedItems(newExpanded);
  }, [pathname]);

  const menuItems: MenuItem[] = [
    { icon: Home, label: "Dashboard", href: "/dashboard", child: [] },
    // 📝 Entry (combines Warehouse operations)
    {
      icon: Package, // Using Package icon for Entry
      label: "Entry",
      href: "/entry",
      child: [
        { label: "Inward", href: "/warehouse/inward" },
        { label: "Outward", href: "/warehouse/outward" },
        { label: "Stock Transfer", href: "/warehouse/stock-transfer" },
        { label: "Warehouse Damage", href: "/warehouse/damage" },
      ]
    },
    // 📊 Report
    {
      icon: FileText,
      label: "Report",
      href: "/report",
      child: [
        {
          label: "Inward",
          href: "#",
          child: [
            { label: "Inward Report", href: "/report/inward-report" },
            { label: "Inward Return", href: "/report/inward-return" }
          ]
        },
        {
          label: "Outward",
          href: "#",
          child: [
            { label: "Outward Report", href: "/report/outward-report" },
            { label: "Outward Return Report", href: "/report/outward-return-report" }
          ]
        },
        {
          label: "Transactional",
          href: "#",
          child: [
            { label: "Console Report", href: "/report/console-report" },
            { label: "Unit Report", href: "/report/unit-report" }
          ]
        },
        { label: "Transit Shortage", href: "/report/transit-shortage" },
        {
          label: "Damage Report",
          href: "#",
          child: [
            { label: "Transit Damage", href: "/report/transit-damage" },
            { label: "Warehouse Damage", href: "/report/warehouse-damage" }
          ]
        },
        { label: "Expiry Report", href: "/report/expiry-report" },
        { label: "Transfer Report", href: "/report/transfer-report" }
      ]
    },
    // 📋 List
    {
      icon: ListIcon,
      label: "List",
      href: "/list",
      child: [
        { label: "Inward Invoice", href: "/list/inward-invoice" },
        { label: "Outward Invoice", href: "/list/outward-invoice" },
        { label: "Stock List", href: "/list/stock-list" },
        { label: "Inward Damage List", href: "/list/inward-damage-list" },
        { label: "Transit Storage", href: "/list/transit-storage" },
        { label: "Transit Damage", href: "/list/transit-damage" },
        { label: "Stock Damage", href: "/list/stock-damage" }
      ]
    },
    // 💰 Expense
    {
      icon: Wallet,
      label: "Expense",
      href: "/expense",
      child: [
        { label: "Add Expense", href: "/expense/add" },
        { label: "Expense List", href: "/expense/list" }
      ]
    },
    // 🚚 Transport
    {
      icon: Bus,
      label: "Transport",
      href: "/transport",
      child: [
        {
          label: "Add",
          href: "#",
          child: [
            { label: "Add Vehicle", href: "/transport/add-vehicle" },
            { label: "Add Driver", href: "/transport/add-driver" }
          ]
        },
        {
          label: "List",
          href: "#",
          child: [
            { label: "Vehicle List", href: "/transport/vehicle-list" },
            { label: "Driver List", href: "/transport/driver-list" }
          ]
        }
      ]
    },
    // 🛍 Retailer
    {
      icon: Users,
      label: "Retailer",
      href: "/retailer",
      child: [
        { label: "Add Retailer", href: "/retailer/add" },
        { label: "Upload Retailer", href: "/retailer/upload" },
        { label: "Retailer List", href: "/retailer/list" }
      ]
    }
  ];

  const isItemActive = (item: MenuItem): boolean => {
    // Don't consider items with href="#" as active
    if (item.href === "#") return false;
    
    // Don't consider parent items with children as active - they're just for expansion
    if (item.child && item.child.length > 0) return false;
    
    // Check if current path matches this item (leaf items only)
    if (pathname === item.href) return true;
    
    return false;
  };

  const renderMenuItem = (item: MenuItem, level = 0) => {
    const Icon = item.icon;
    const isActive = pathname === item.href && item.href !== "#" && (!item.child || item.child.length === 0);
    const hasActiveChild = item.child && item.child.some(child => isItemActive(child));
    const isExpanded = expandedItems.has(item.href);
    const hasChildren = item.child && item.child.length > 0;
    const isClickable = item.href !== "#" && (!item.child || item.child.length === 0);

    const handleItemClick = () => {
      if (hasChildren) {
        // If item has children, toggle expansion
        toggleExpanded(item.href);
      }
      // If it's clickable (leaf item), navigation will be handled by Link component
    };

    return (
      <li key={item.href + level}>
        <div
          className={clsx(
            "flex items-center rounded-lg transition-colors text-foreground",
            !isOpen && level === 0 && "justify-center",
            // Only highlight leaf items (items without children)
            isActive
              ? "bg-primary text-primary-foreground shadow-md"
              : "hover:bg-default-100 hover:text-foreground",
            level === 1 && "ml-6",
            level === 2 && "ml-12"
          )}
        >
          {/* Main menu item content */}
          <div
            className={clsx(
              "flex items-center gap-3 p-3 flex-1 min-w-0",
              hasChildren ? "cursor-pointer" : !isClickable && "cursor-default"
            )}
            onClick={hasChildren ? handleItemClick : undefined}
          >
            {/* Icon (only show on level 0) */}
            {level === 0 && Icon && (
              <Icon size={20} className="flex-shrink-0" />
            )}
            
            {/* Dot indicator for nested items */}
            {level > 0 && (
              <div className="w-2 h-2 rounded-full bg-default-400 flex-shrink-0" />
            )}

            {/* Label and Link */}
            {isOpen && (
              <>
                {isClickable ? (
                  <Link
                    href={item.href}
                    className="truncate flex-1 text-inherit no-underline"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="truncate flex-1">{item.label}</span>
                )}
              </>
            )}

            {/* Expand/Collapse button for items with children */}
            {isOpen && hasChildren && (
              <div className="w-6 h-6 flex items-center justify-center">
                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </div>
            )}
          </div>

          {/* Active indicator when collapsed */}
          {!isOpen && (isActive || (hasActiveChild && isClickable)) && level === 0 && (
            <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" />
          )}
        </div>

        {/* Render children */}
        {isOpen && hasChildren && isExpanded && (
          <ul className="space-y-1 mt-1">
            {item.child!.map(child => renderMenuItem(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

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
          "fixed top-0 left-0 h-full bg-background border-r border-divider z-50 transition-all duration-300 ease-in-out flex flex-col",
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
        <div className="flex items-center justify-between p-4 border-b border-divider flex-shrink-0">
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
        <nav className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          <div className="p-4">
            <ul className="space-y-3 pb-4">
              {menuItems.map((item) => renderMenuItem(item))}
            </ul>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-divider flex-shrink-0">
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