"use client";

import { useState, useEffect } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Switch } from "@heroui/switch";
import { Textarea } from "@heroui/input";
import { apiPost, apiPut } from '@/lib/api';
import { toast } from "@/utils/toast";

interface BankDetails {
    id: number;
    account_holder_name: string;
    bank_name: string;
    bank_branch: string;
    account_number: string;
    account_type: string;
    ifsc_code: string;
    createdAt: string;
    updatedAt: string;
}

interface Vendor {
    id: number;
    name: string;
    primary_phone: string;
    secondary_phone: string;
    email: string;
    address: string;
    gst_number: string;
    status: boolean;
    createdAt: string;
    updatedAt: string;
    BankDetails: BankDetails;
}

interface VendorFormProps {
    mode: "add" | "edit";
    initialData: Vendor | null;
    onSuccess: () => void;
    onCancel: () => void;
}

interface FormData {
    name: string;
    primary_phone: string;
    secondary_phone: string;
    email: string;
    address: string;
    gst_number: string;
    account_holder_name: string;
    bank_name: string;
    bank_branch: string;
    account_number: string;
    account_type: string;
    ifsc_code: string;
    status: boolean;
}

interface FormErrors {
    name?: string;
    primary_phone?: string;
    secondary_phone?: string;
    email?: string;
    address?: string;
    gst_number?: string;
    account_holder_name?: string;
    bank_name?: string;
    bank_branch?: string;
    account_number?: string;
    account_type?: string;
    ifsc_code?: string;
}

export default function VendorForm({ mode = "add", initialData = null, onSuccess, onCancel }: VendorFormProps) {
    const [formData, setFormData] = useState<FormData>({
        name: "",
        primary_phone: "",
        secondary_phone: "",
        email: "",
        address: "",
        gst_number: "",
        account_holder_name: "",
        bank_name: "",
        bank_branch: "",
        account_number: "",
        account_type: "",
        ifsc_code: "",
        status: true,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});

    useEffect(() => {
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name,
                primary_phone: initialData.primary_phone,
                secondary_phone: initialData.secondary_phone,
                email: initialData.email,
                address: initialData.address,
                gst_number: initialData.gst_number,
                account_holder_name: initialData.BankDetails?.account_holder_name || "",
                bank_name: initialData.BankDetails?.bank_name || "",
                bank_branch: initialData.BankDetails?.bank_branch || "",
                account_number: initialData.BankDetails?.account_number || "",
                account_type: initialData.BankDetails?.account_type || "",
                ifsc_code: initialData.BankDetails?.ifsc_code || "",
                status: initialData.status,
            });
        }
    }, [mode, initialData]);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Validate name
        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        } else if (formData.name.trim().length < 2) {
            newErrors.name = "Name must be at least 2 characters";
        }

        // Validate primary phone
        if (!formData.primary_phone.trim()) {
            newErrors.primary_phone = "Primary phone is required";
        } else if (!/^\d{10}$/.test(formData.primary_phone.trim())) {
            newErrors.primary_phone = "Primary phone must be 10 digits";
        }

        // Validate secondary phone (optional, but if provided must be valid)
        if (formData.secondary_phone.trim() && !/^\d{10}$/.test(formData.secondary_phone.trim())) {
            newErrors.secondary_phone = "Secondary phone must be 10 digits";
        }

        // Validate email
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = "Invalid email format";
        }

        // Validate address
        if (!formData.address.trim()) {
            newErrors.address = "Address is required";
        }

        // Validate GST number
        if (!formData.gst_number.trim()) {
            newErrors.gst_number = "GST number is required";
        } else if (formData.gst_number.trim().length < 5) {
            newErrors.gst_number = "GST number must be at least 5 characters";
        }

        // Validate bank details
        if (!formData.account_holder_name.trim()) {
            newErrors.account_holder_name = "Account holder name is required";
        }

        if (!formData.bank_name.trim()) {
            newErrors.bank_name = "Bank name is required";
        }

        if (!formData.bank_branch.trim()) {
            newErrors.bank_branch = "Bank branch is required";
        }

        if (!formData.account_number.trim()) {
            newErrors.account_number = "Account number is required";
        } else if (!/^\d+$/.test(formData.account_number.trim())) {
            newErrors.account_number = "Account number must contain only digits";
        }

        if (!formData.account_type.trim()) {
            newErrors.account_type = "Account type is required";
        }

        if (!formData.ifsc_code.trim()) {
            newErrors.ifsc_code = "IFSC code is required";
        } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifsc_code.trim().toUpperCase())) {
            newErrors.ifsc_code = "Invalid IFSC code format";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const payload: any = {
                name: formData.name.trim(),
                primary_phone: formData.primary_phone.trim(),
                secondary_phone: formData.secondary_phone.trim(),
                email: formData.email.trim(),
                address: formData.address.trim(),
                gst_number: formData.gst_number.trim(),
                account_holder_name: formData.account_holder_name.trim(),
                bank_name: formData.bank_name.trim(),
                bank_branch: formData.bank_branch.trim(),
                account_number: formData.account_number.trim(),
                account_type: formData.account_type.trim(),
                ifsc_code: formData.ifsc_code.trim().toUpperCase(),
            };

            if (mode === "edit" && initialData) {
                payload.vendor_id = initialData.id.toString();
            }

            const endpoint = mode === "add" ? "/vendor/create" : "/vendor/update-bank";
            const apiCall = mode === "add" ? apiPost : apiPut;

            const response = await apiCall(endpoint, payload);

            if (response.success) {
                toast.success(response.message || `Vendor ${mode === "add" ? "created" : "updated"} successfully`);
                onSuccess();
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || `Failed to ${mode} vendor`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (field: keyof FormData, value: string | boolean) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        // Clear error for this field when user starts typing
        if (field in errors) {
            setErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Vendor Information Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Vendor Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <Input
                        label="Vendor Name"
                        placeholder="Enter vendor name"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.name}
                        errorMessage={errors.name}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Email */}
                    <Input
                        label="Email"
                        placeholder="vendor@example.com"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        isRequired
                        variant="bordered"
                        type="email"
                        isInvalid={!!errors.email}
                        errorMessage={errors.email}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Primary Phone */}
                    <Input
                        label="Primary Phone"
                        placeholder="Enter 10-digit phone number"
                        value={formData.primary_phone}
                        onChange={(e) => handleInputChange("primary_phone", e.target.value)}
                        isRequired
                        variant="bordered"
                        maxLength={10}
                        isInvalid={!!errors.primary_phone}
                        errorMessage={errors.primary_phone}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Secondary Phone */}
                    <Input
                        label="Secondary Phone"
                        placeholder="Enter 10-digit phone number (optional)"
                        value={formData.secondary_phone}
                        onChange={(e) => handleInputChange("secondary_phone", e.target.value)}
                        variant="bordered"
                        maxLength={10}
                        isInvalid={!!errors.secondary_phone}
                        errorMessage={errors.secondary_phone}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* GST Number */}
                    <Input
                        label="GST Number"
                        placeholder="Enter GST number"
                        value={formData.gst_number}
                        onChange={(e) => handleInputChange("gst_number", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.gst_number}
                        errorMessage={errors.gst_number}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />
                </div>

                {/* Address */}
                <Textarea
                    label="Address"
                    placeholder="Enter complete address"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    isRequired
                    variant="bordered"
                    minRows={3}
                    isInvalid={!!errors.address}
                    errorMessage={errors.address}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Bank Details Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Bank Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Account Holder Name */}
                    <Input
                        label="Account Holder Name"
                        placeholder="Enter account holder name"
                        value={formData.account_holder_name}
                        onChange={(e) => handleInputChange("account_holder_name", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.account_holder_name}
                        errorMessage={errors.account_holder_name}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Bank Name */}
                    <Input
                        label="Bank Name"
                        placeholder="Enter bank name"
                        value={formData.bank_name}
                        onChange={(e) => handleInputChange("bank_name", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.bank_name}
                        errorMessage={errors.bank_name}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Bank Branch */}
                    <Input
                        label="Bank Branch"
                        placeholder="Enter bank branch"
                        value={formData.bank_branch}
                        onChange={(e) => handleInputChange("bank_branch", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.bank_branch}
                        errorMessage={errors.bank_branch}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Account Number */}
                    <Input
                        label="Account Number"
                        placeholder="Enter account number"
                        value={formData.account_number}
                        onChange={(e) => handleInputChange("account_number", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.account_number}
                        errorMessage={errors.account_number}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* Account Type */}
                    <Input
                        label="Account Type"
                        placeholder="e.g., savings, current"
                        value={formData.account_type}
                        onChange={(e) => handleInputChange("account_type", e.target.value)}
                        isRequired
                        variant="bordered"
                        isInvalid={!!errors.account_type}
                        errorMessage={errors.account_type}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />

                    {/* IFSC Code */}
                    <Input
                        label="IFSC Code"
                        placeholder="Enter IFSC code"
                        value={formData.ifsc_code}
                        onChange={(e) => handleInputChange("ifsc_code", e.target.value.toUpperCase())}
                        isRequired
                        variant="bordered"
                        maxLength={11}
                        isInvalid={!!errors.ifsc_code}
                        errorMessage={errors.ifsc_code}
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                    />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end pt-4 border-t">
                <Button
                    color="default"
                    variant="flat"
                    onPress={onCancel}
                    isDisabled={isSubmitting}
                >
                    Cancel
                </Button>
                <Button
                    color="primary"
                    type="submit"
                    isLoading={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700"
                >
                    {mode === "add" ? "Create Vendor" : "Update Vendor"}
                </Button>
            </div>
        </form>
    );
}