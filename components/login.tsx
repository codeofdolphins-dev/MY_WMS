"use client";

import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Checkbox } from "@heroui/checkbox";
import { Link } from "@heroui/link";
import { EyeFilledIcon, EyeSlashFilledIcon } from "@heroui/shared-icons";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { apiPost } from '@/lib/api';
import { toast } from "@/utils/toast";

interface LoginProps {
    onForgotPassword?: () => void;
}

export default function Login({ onForgotPassword }: LoginProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();
    const { login, isLoggedIn } = useAuth();

    const toggleVisibility = () => setIsVisible(!isVisible);

    // Handle redirect in useEffect instead of during render
    useEffect(() => {
        if (isLoggedIn) {
            router.push('/dashboard');
        }
    }, [isLoggedIn, router]);

    // Show loading or nothing while redirecting
    if (isLoggedIn) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-gray-600">Redirecting...</p>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (!email || !password || !acceptTerms) {
            alert("Please fill in all fields and accept the terms");
            setIsLoading(false);
            return;
        }

        try {
            // 🔹 API call to backend
            const res = await apiPost<any>(
                "/auth/login",
                {
                    email,
                    password,
                }
            );

            if (res.success) {
                login(res);
            }

        } catch (error: any) {
            console.log(error?.response?.data?.message)
            toast.error(error?.response?.data?.message || "Login failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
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

                {/* Password */}
                <div>
                    <Input
                        aria-label="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        label='Password'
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
                    <div className="text-right mt-2">
                        <Link
                            href="#"
                            size="sm"
                            className="text-blue-600"
                            onClick={(e) => {
                                e.preventDefault();
                                if (onForgotPassword) {
                                    onForgotPassword();
                                }
                            }}
                        >
                            Forgot Password?
                        </Link>
                    </div>
                </div>

                {/* Terms and Conditions */}
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        By clicking on "ACCEPT & CONTINUE" you are confirming you have read and understood the guidelines above.
                    </p>

                    <Checkbox
                        isSelected={acceptTerms}
                        onValueChange={setAcceptTerms}
                        size="sm"
                    >
                        <span className="text-sm">
                            I accept the{" "}
                            <Link href="#" size="sm" className="text-blue-600">
                                Terms and Conditions
                            </Link>{" "}
                            and{" "}
                            <Link href="#" size="sm" className="text-blue-600">
                                Privacy Policy
                            </Link>
                        </span>
                    </Checkbox>
                </div>

                {/* Login Button */}
                <Button
                    type="submit"
                    color="primary"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    size="lg"
                    isLoading={isLoading}
                    isDisabled={!acceptTerms || !email || !password || isLoading}
                >
                    {isLoading ? 'Logging in...' : 'Log in'}
                </Button>
            </form>
        </div>
    );
}