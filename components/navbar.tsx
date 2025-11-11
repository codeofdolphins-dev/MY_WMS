"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Navbar as HeroUINavbar,
  NavbarContent,
  NavbarBrand,
  NavbarItem,
} from "@heroui/navbar";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/dropdown";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { Button } from "@heroui/button";
import NextLink from "next/link";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import {
  Home,
  ClipboardList,
  ShoppingCart,
  Truck,
  Factory,
  Warehouse,
  Users,
  ChevronDown,
  UserCircle2,
  LogOut,
  FolderTree
} from "lucide-react";

const menuItems = [
  { icon: Home, label: "Dashboard", href: "/dashboard", child: [] },
  { icon: FolderTree, label: "Master", href: "/master", child: [] },
  {
    icon: ClipboardList,
    label: "Requisition",
    href: "/requisition",
    child: [
      { label: "Browse", href: "/requisition/browse" },
      { label: "Add", href: "/requisition/add" },
    ],
  },
  {
    icon: ShoppingCart,
    label: "Purchase",
    href: "/purchase",
    child: [
      {
        label: "Based on Availability",
        href: "/purchase/availability",
        child: [
          { label: "Requisition", href: "/purchase/availability/requisition" },
          {
            label: "P.O Release Against Quotation",
            href: "/purchase/availability/po-release",
          },
        ],
      },
    ],
  },
  {
    icon: Truck,
    label: "Supplier",
    href: "/supplier",
    child: [
      { label: "Based on Requisition", href: "/supplier/requisition" },
      { label: "Received P.O", href: "/supplier/received-po" },
      { label: "Outward Raw Material", href: "/supplier/outward-raw-material" },
    ],
  },
  {
    icon: Factory,
    label: "Production",
    href: "/production",
    child: [
      { label: "Inward – Raw Material", href: "/production/inward-raw-material" },
      {
        label: "Outward FG Material to Bond",
        href: "/production/outward-fg-to-bond",
      },
    ],
  },
  {
    icon: Warehouse,
    label: "Store",
    href: "/store",
    child: [
      { label: "Inward – FG Material", href: "/store/inward-fg-material" },
      {
        label: "Outward FG Material",
        href: "/store/outward-fg",
        child: [
          {
            label: "To Authorised Dealer",
            href: "/store/outward-fg/authorised-dealer",
          },
          { label: "To Distributor", href: "/store/outward-fg/distributor" },
          { label: "To Retailer", href: "/store/outward-fg/retailer" },
        ],
      },
    ],
  },
  {
    icon: Users,
    label: "Authorised Dealer",
    href: "/authorised-dealer",
    child: [
      { label: "Inward FG Material", href: "/authorised-dealer/inward" },
      { label: "Stock", href: "/authorised-dealer/stock" },
      { label: "Outward FG Material", href: "/authorised-dealer/outward" },
    ],
  },
  {
    icon: Users,
    label: "Distributor",
    href: "/distributor",
    child: [
      { label: "Inward FG Material", href: "/distributor/inward" },
      { label: "Stock", href: "/distributor/stock" },
      { label: "Outward FG Material", href: "/distributor/outward" },
    ],
  },
  {
    icon: Users,
    label: "Retailer",
    href: "/retailer",
    child: [
      { label: "Inward FG Material", href: "/retailer/inward" },
      { label: "Stock", href: "/retailer/stock" },
      { label: "Sale FG Material", href: "/retailer/sale" },
    ],
  },
];

export const Navbar = () => {
  const { isLoggedIn, user, logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  if (!isLoggedIn) {
    return null;
  }

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  const handleConfirmLogout = async () => {
    setShowLogoutModal(false);
    await logout();
  };

  return (
    <>
      {/* Top Navbar - Logo and User Profile */}
      <HeroUINavbar maxWidth="full" position="sticky" className="border-b border-gray-200">
        <NavbarContent justify="start">
          <NavbarBrand className="gap-3 max-w-fit">
            <NextLink href="/dashboard">
              <div className="flex items-center h-15 min-w-[100px]">
                <Image
                  src="/images/logo.jpeg"
                  alt="Site Logo"
                  width={100}
                  height={40}
                  className="h-full w-auto object-contain"
                  priority
                />
              </div>
            </NextLink>
          </NavbarBrand>
        </NavbarContent>

        <NavbarContent justify="end">
          <NavbarItem>
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                  <UserCircle2 className="w-8 h-8 text-gray-600" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {user?.email?.split("@")[0] || "User"}
                    </span>
                    <span className="text-xs text-gray-500">
                      {user?.role || "Warehouse Manager"}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-600" />
                </div>
              </DropdownTrigger>
              <DropdownMenu aria-label="User Actions">
                <DropdownItem
                  key="logout"
                  color="danger"
                  startContent={<LogOut className="w-4 h-4" />}
                  onPress={handleLogoutClick}
                >
                  Logout
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarItem>
        </NavbarContent>
      </HeroUINavbar>

      {/* Menu Navbar */}
      <MenuNavbar />

      {/* Logout Modal */}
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
              Are you sure you want to logout? This will clear all your session
              data and you will need to login again.
            </p>
          </ModalBody>
          <ModalFooter>
            <Button color="default" variant="light" onPress={handleCancelLogout}>
              Cancel
            </Button>
            <Button color="danger" onPress={handleConfirmLogout}>
              Logout
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

// Separate Menu Navbar Component
const MenuNavbar = () => {
  const pathname = usePathname();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [hoveredSubMenu, setHoveredSubMenu] = useState<string | null>(null);

  const isMenuActive = (item: any) => {
    if (pathname === item.href) return true;
    if (item.child && item.child.length > 0) {
      return item.child.some((child: any) => {
        if (pathname === child.href) return true;
        if (child.child && child.child.length > 0) {
          return child.child.some((subChild: any) => pathname === subChild.href);
        }
        return false;
      });
    }
    return false;
  };

  const isSubmenuActive = (item: any): boolean => {
    if (pathname === item.href) return true;
    if (item.child && item.child.length > 0) {
      return item.child.some((child: any) => isSubmenuActive(child));
    }
    return false;
  };

  const renderSubMenu = (items: any, level = 1) => {
    return (
      <div
        className={`absolute ${
          level === 1 ? "top-full left-0" : "left-full top-0"
        } mt-0 bg-white shadow-lg rounded-md min-w-[200px] py-2 z-50`}
      >
        {items.map((item: any, index: number) => {
          const isActive = isSubmenuActive(item);
          return (
            <div
              key={index}
              className="relative"
              onMouseEnter={() => setHoveredSubMenu(`${level}-${index}`)}
              onMouseLeave={() => setHoveredSubMenu(null)}
            >
              {item.href ? (
                <NextLink
                  href={item.href}
                  className={`block px-4 py-2 hover:bg-gray-100 text-sm transition-colors ${
                    isActive
                      ? "text-blue-600 font-semibold bg-blue-50"
                      : "text-gray-700 hover:text-blue-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{item.label}</span>
                    {item.child && item.child.length > 0 && (
                      <ChevronDown className="w-4 h-4 -rotate-90" />
                    )}
                  </div>
                </NextLink>
              ) : (
                <div className={`block px-4 py-2 hover:bg-gray-100 text-sm cursor-pointer ${
                  isActive ? "text-blue-600 font-semibold bg-blue-50" : "text-gray-700"
                }`}>
                  <div className="flex items-center justify-between">
                    <span>{item.label}</span>
                    {item.child && item.child.length > 0 && (
                      <ChevronDown className="w-4 h-4 -rotate-90" />
                    )}
                  </div>
                </div>
              )}
              {item.child &&
                item.child.length > 0 &&
                hoveredSubMenu === `${level}-${index}` && (
                  <>{renderSubMenu(item.child, level + 1)}</>
                )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <HeroUINavbar maxWidth="full" className="shadow-sm bg-white h-12">
      <NavbarContent className="gap-8 h-full" justify="start">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = isMenuActive(item);
          return (
            <NavbarItem
              key={index}
              className="relative group"
              onMouseEnter={() => setHoveredMenu(item.label)}
              onMouseLeave={() => setHoveredMenu(null)}
            >
              <NextLink
                href={item.href}
                className={`flex items-center gap-2 transition-colors py-1 ${
                  isActive
                    ? "text-blue-600 font-semibold border-b-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
                {item.child && item.child.length > 0 && (
                  <ChevronDown className="w-4 h-4" />
                )}
              </NextLink>
              {item.child &&
                item.child.length > 0 &&
                hoveredMenu === item.label && <>{renderSubMenu(item.child)}</>}
            </NavbarItem>
          );
        })}
      </NavbarContent>
    </HeroUINavbar>
  );
};