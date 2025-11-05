"use client";

import { useState, useEffect } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Switch } from "@heroui/switch";
import { apiPost, apiPut } from '@/lib/api';
import { toast } from "@/utils/toast";

interface Hsn {
    id: number;
    hsn_code: number;
    rate: string;
    status: boolean;
    createdAt: string;
    updatedAt: string;
}

interface HsnFormProps {
    mode: "add" | "edit";
    initialData: Hsn | null;
    onSuccess: () => void;
    onCancel: () => void;
}

interface FormData {
    code: string;
    rate: string;
    status: boolean;
}

interface FormErrors {
    code?: string;
    rate?: string;
}

export default function HsnForm({ mode = "add", initialData = null, onSuccess, onCancel }: HsnFormProps) {
    const [formData, setFormData] = useState<FormData>({
        code: "",
        rate: "",
        status: true,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});

    useEffect(() => {
        if (mode === "edit" && initialData) {
            setFormData({
                code: initialData.hsn_code.toString(),
                rate: initialData.rate.toString(),
                status: initialData.status,
            });
        }
    }, [mode, initialData]);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Validate HSN code
        if (!formData.code.trim()) {
            newErrors.code = "HSN code is required";
        } else if (!/^\d+$/.test(formData.code)) {
            newErrors.code = "HSN code must contain only numbers";
        } else if (formData.code.length < 4 || formData.code.length > 10) {
            newErrors.code = "HSN code must be between 4 and 10 digits";
        }

        // Validate rate
        if (!formData.rate.trim()) {
            newErrors.rate = "Rate is required";
        } else {
            const rateValue = parseFloat(formData.rate);
            if (isNaN(rateValue)) {
                newErrors.rate = "Rate must be a valid number";
            } else if (rateValue < 0 || rateValue > 100) {
                newErrors.rate = "Rate must be between 0 and 100";
            }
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
                code: formData.code,
                rate: formData.rate,
            };

            if (mode === "edit" && initialData) {
                payload.id = initialData.id.toString();
                payload.status = formData.status;
            }

            const endpoint = mode === "add" ? "/hsn/create" : "/hsn/update";
            const apiCall = mode === "add" ? apiPost : apiPut;

            const response = await apiCall(endpoint, payload);

            if (response.success) {
                toast.success(response.message || `HSN code ${mode === "add" ? "created" : "updated"} successfully`);
                onSuccess();
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || `Failed to ${mode} HSN code`);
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
            {/* HSN Code Input */}
            <div>
                <Input
                    label="HSN Code"
                    placeholder="Enter HSN code (e.g., 1155228800)"
                    value={formData.code}
                    onChange={(e) => handleInputChange("code", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.code}
                    errorMessage={errors.code}
                    isDisabled={mode === "edit"}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
                <p className="text-xs text-gray-500 mt-1">
                    Enter a valid HSN code (4-10 digits)
                </p>
            </div>

            {/* Rate Input */}
            <div>
                <Input
                    label="Tax Rate (%)"
                    placeholder="Enter tax rate (e.g., 18)"
                    value={formData.rate}
                    onChange={(e) => handleInputChange("rate", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.rate}
                    errorMessage={errors.rate}
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                    endContent={
                        <div className="pointer-events-none flex items-center">
                            <span className="text-gray-400 text-sm">%</span>
                        </div>
                    }
                />
                <p className="text-xs text-gray-500 mt-1">
                    Enter the GST/tax rate percentage (0-100)
                </p>
            </div>

            {/* Status Switch (Edit mode only) */}
            {mode === "edit" && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                        <p className="font-medium text-gray-700">Status</p>
                        <p className="text-sm text-gray-500">
                            {formData.status ? "HSN code is active" : "HSN code is inactive"}
                        </p>
                    </div>
                    <Switch
                        isSelected={formData.status}
                        onValueChange={(value) => handleInputChange("status", value)}
                        color="success"
                    />
                </div>
            )}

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
                    {mode === "add" ? "Create HSN Code" : "Update HSN Code"}
                </Button>
            </div>
        </form>
    );
}