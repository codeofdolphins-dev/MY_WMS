// components/Login.tsx
"use client";

import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Select, SelectItem } from "@heroui/select";
import { Checkbox } from "@heroui/checkbox";
import { Link } from "@heroui/link";
import { Card, CardBody } from "@heroui/card";
import { EyeFilledIcon, EyeSlashFilledIcon } from "@heroui/shared-icons";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Login() {
    const [isVisible, setIsVisible] = useState(false);
    const [selectedRole, setSelectedRole] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [acceptTerms, setAcceptTerms] = useState(false);
    const router = useRouter();
    const toggleVisibility = () => setIsVisible(!isVisible);

    const roles = [
        { key: "admin", label: "Admin" },
        { key: "manager", label: "Manager" },
        { key: "employee", label: "Employee" },
        { key: "viewer", label: "Viewer" },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Simple login logic - you can replace this with your actual authentication
        if (email && password && selectedRole && acceptTerms) {
            // Store user data in localStorage
            const userData = {
                email,
                role: selectedRole,
                timestamp: new Date().toISOString()
            };

            localStorage.setItem('wms_user', JSON.stringify(userData));

            // Redirect or refresh to show the navbar
            router.push('/dashboard')
        }
    };

    return (
        <div>
            <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Role Selection */}
                <div>
                    <Select
                        label="Select your role"
                        aria-label="Select your role"
                        variant="bordered"
                        selectedKeys={selectedRole ? [selectedRole] : []}
                        onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string;
                            setSelectedRole(key);
                        }}
                        classNames={{
                            trigger: "bg-white border-gray-300",
                        }}
                    >
                        {roles.map((role) => (
                            <SelectItem key={role.key}>
                                {role.label}
                            </SelectItem>
                        ))}
                    </Select>
                </div>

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
                        <Link href="#" size="sm" className="text-blue-600">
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
                    isDisabled={!acceptTerms || !email || !password || !selectedRole}
                >
                    Log in
                </Button>
            </form>
        </div>
    );
}