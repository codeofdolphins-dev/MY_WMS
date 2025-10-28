import { addToast } from "@heroui/react";

interface ToastOptions {
  title?: string;
  description: string;
  variant?: "solid" | "flat" | "bordered" | "faded";
  color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
  timeout?: number;
}

export const toast = {
  success: (description: string, title?: string) => {
    addToast({
      title: title || "Success",
      description,
      color: "success",
      timeout: 3000,
    });
  },

  error: (description: string, title?: string) => {
    addToast({
      title: title || "Error",
      description,
      color: "danger",
      timeout: 4000,
    });
  },

  warning: (description: string, title?: string) => {
    addToast({
      title: title || "Warning",
      description,
      color: "warning",
      timeout: 3000,
    });
  },

  info: (description: string, title?: string) => {
    addToast({
      title: title || "Info",
      description,
      color: "primary",
      timeout: 3000,
    });
  }
};