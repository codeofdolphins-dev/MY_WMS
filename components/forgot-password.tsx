"use client";

import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { EyeFilledIcon, EyeSlashFilledIcon } from "@heroui/shared-icons";
import { useState } from "react";
import { apiPost } from '@/lib/api';

interface ForgotPasswordProps {
    onBackToLogin?: () => void;
}

export default function ForgotPassword({ onBackToLogin }: ForgotPasswordProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    
    const toggleVisibility = () => setIsVisible(!isVisible);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setSuccessMessage("");
      
        if (!email || !password) {
          alert("Please fill in all fields");
          setIsLoading(false);
          return;
        }
      
        try {
          // 🔹 API call to backend
          await apiPost(
            "/auth/forget-password",
            {
              email,
              password,
            }
          );
      
          setSuccessMessage("Password reset successful! You can now login with your new password.");
          
          // Clear form
          setEmail("");
          setPassword("");
          
          // Optionally redirect to login after 2 seconds
          setTimeout(() => {
            if (onBackToLogin) {
              onBackToLogin();
            }
          }, 2000);
          
        } catch (error: any) {
          console.error("Password reset error:", error);
          alert(error?.response?.data?.message || "Password reset failed. Please try again.");
        } finally {
          setIsLoading(false);
        }
    };

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Reset Password</h2>
                <p className="text-sm text-gray-600">
                    Enter your email and new password to reset your account password.
                </p>
            </div>

            {successMessage && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700">{successMessage}</p>
                </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Email Address */}
                <div>
                    <Input
                        type="email"
                        label="Email"
                        variant="bordered"
                        aria-label="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />
                </div>

                {/* New Password */}
                <div>
                    <Input
                        aria-label="New Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        label='New Password'
                        labelPlacement="inside"
                        variant='bordered'
                        endContent={
                            <button
                                className="focus:outline-none"
                                type="button"
                                onClick={toggleVisibility}
                                aria-label={isVisible ? "Hide password" : "Show password"}
                            >
                                {isVisible ? (
                                    <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                ) : (
                                    <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                )}
                            </button>
                        }
                        type={isVisible ? "text" : "password"}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />
                </div>

                {/* Reset Password Button */}
                <Button
                    type="submit"
                    color="primary"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    size="lg"
                    isLoading={isLoading}
                    isDisabled={!email || !password || isLoading}
                >
                    {isLoading ? 'Resetting Password...' : 'Reset Password'}
                </Button>

                {/* Back to Login Link */}
                <div className="text-center">
                    <Link 
                        href="#" 
                        size="sm" 
                        className="text-blue-600"
                        onClick={(e) => {
                            e.preventDefault();
                            if (onBackToLogin) {
                                onBackToLogin();
                            }
                        }}
                    >
                        Back to Login
                    </Link>
                </div>
            </form>
        </div>
    );
}