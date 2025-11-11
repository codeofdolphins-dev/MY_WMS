"use client";

import { useState, useEffect, useRef } from "react";
import { Input, Textarea } from "@heroui/input";
import { Button } from "@heroui/button";
import { Switch } from "@heroui/switch";
import { Select, SelectItem } from "@heroui/select";
import { apiPost, apiPut, apiGet } from '@/lib/api';
import { toast } from "@/utils/toast";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface Brand {
    id: number;
    name: string;
    description?: string;
    website?: string;
    origin_country?: string;
    isActive: boolean;
    vendor_id?: number;
    logo?: string;
    createdAt: string;
    updatedAt: string;
}

interface BrandFormProps {
    mode: "add" | "edit";
    initialData: Brand | null;
    onSuccess: () => void;
    onCancel: () => void;
}

interface FormData {
    name: string;
    description: string;
    website: string;
    origin_country: string;
    isActive: boolean;
    vendor_id: string;
    logo: File | null;
}

interface FormErrors {
    name?: string;
    description?: string;
    website?: string;
    origin_country?: string;
    vendor_id?: string;
    logo?: string;
}

interface Vendor {
    id: number;
    name: string;
}

interface VendorResponse {
    success: boolean;
    data: {
        rows: Vendor[];
    };
}

export default function BrandForm({ mode = "add", initialData = null, onSuccess, onCancel }: BrandFormProps) {
    const [formData, setFormData] = useState<FormData>({
        name: "",
        description: "",
        website: "",
        origin_country: "",
        isActive: true,
        vendor_id: "",
        logo: null,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Fetch vendors on component mount
    useEffect(() => {
        fetchVendors();
    }, []);

    useEffect(() => {
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name || "",
                description: initialData.description || "",
                website: initialData.website || "",
                origin_country: initialData.origin_country || "",
                isActive: initialData.isActive,
                vendor_id: initialData.vendor_id?.toString() || "",
                logo: null,
            });
            
            // Set logo preview if exists
            if (initialData.logo) {
                setLogoPreview(initialData.logo);
            }
        }
    }, [mode, initialData]);

    const fetchVendors = async () => {
        setLoading(true);
        try {
            const response: VendorResponse = await apiGet('/vendor/list');
            if (response.success && response.data?.rows) {
                setVendors(response.data.rows);
            }
        } catch (error) {
            console.error('Failed to fetch vendors:', error);
            toast.error('Failed to load vendors');
        } finally {
            setLoading(false);
        }
    };

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Validate name
        if (!formData.name.trim()) {
            newErrors.name = "Brand name is required";
        } else if (formData.name.trim().length < 2) {
            newErrors.name = "Brand name must be at least 2 characters";
        } else if (formData.name.trim().length > 100) {
            newErrors.name = "Brand name must not exceed 100 characters";
        }

        // Validate website (optional but validate format if provided)
        if (formData.website.trim()) {
            const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
            if (!urlPattern.test(formData.website)) {
                newErrors.website = "Please enter a valid website URL";
            }
        }

        // Validate vendor_id
        if (!formData.vendor_id) {
            newErrors.vendor_id = "Please select a vendor";
        }

        // Validate logo (only for add mode)
        if (mode === "add" && !formData.logo) {
            newErrors.logo = "Logo is required";
        }

        // Validate logo file type
        if (formData.logo) {
            const validTypes = ["image/jpeg", "image/jpg", "image/png"];
            if (!validTypes.includes(formData.logo.type)) {
                newErrors.logo = "Only JPG, JPEG, and PNG files are allowed";
            }
            // Validate file size (max 5MB)
            if (formData.logo.size > 5 * 1024 * 1024) {
                newErrors.logo = "File size must not exceed 5MB";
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
            const formDataToSend = new FormData();
            formDataToSend.append("name", formData.name.trim());
            formDataToSend.append("description", formData.description.trim());
            formDataToSend.append("website", formData.website.trim());
            formDataToSend.append("origin_country", formData.origin_country.trim());
            formDataToSend.append("vendor_id", formData.vendor_id);
            
            if (mode === "edit" && initialData) {
                formDataToSend.append("id", initialData.id.toString());
                formDataToSend.append("status", formData.isActive ? "active" : "inactive");
            } else {
                formDataToSend.append("status", "active");
            }

            // Append logo if selected
            if (formData.logo) {
                formDataToSend.append("logo", formData.logo);
            }

            const endpoint = mode === "add" ? "/brand/create" : "/brand/update";
            const apiCall = mode === "add" ? apiPost : apiPut;

            const response = await apiCall(endpoint, formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (response.succes) {
                toast.success(response.message || `Brand ${mode === "add" ? "created" : "updated"} successfully`);
                onSuccess();
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || `Failed to ${mode} brand`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (field: keyof FormData, value: string | boolean | File | null) => {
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            const validTypes = ["image/jpeg", "image/jpg", "image/png"];
            if (!validTypes.includes(file.type)) {
                setErrors(prev => ({
                    ...prev,
                    logo: "Only JPG, JPEG, and PNG files are allowed"
                }));
                return;
            }

            // Validate file size
            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({
                    ...prev,
                    logo: "File size must not exceed 5MB"
                }));
                return;
            }

            handleInputChange("logo", file);
            
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveLogo = () => {
        handleInputChange("logo", null);
        setLogoPreview(initialData?.logo || null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Brand Name Input */}
            <div>
                <Input
                    label="Brand Name"
                    placeholder="Enter brand name (e.g., Blenders Pride)"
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
            </div>

            {/* Description Textarea */}
            <div>
                <Textarea
                    label="Description"
                    placeholder="Enter brand description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    variant="bordered"
                    isInvalid={!!errors.description}
                    errorMessage={errors.description}
                    minRows={4}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Website Input */}
            <div>
                <Input
                    label="Website"
                    placeholder="Enter website URL (e.g., https://example.com)"
                    value={formData.website}
                    onChange={(e) => handleInputChange("website", e.target.value)}
                    variant="bordered"
                    isInvalid={!!errors.website}
                    errorMessage={errors.website}
                    type="url"
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Origin Country Input */}
            <div>
                <Input
                    label="Origin Country"
                    placeholder="Enter origin country (e.g., India)"
                    value={formData.origin_country}
                    onChange={(e) => handleInputChange("origin_country", e.target.value)}
                    variant="bordered"
                    isInvalid={!!errors.origin_country}
                    errorMessage={errors.origin_country}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Vendor Select */}
            <div>
                <Select
                    label="Vendor"
                    placeholder="Select a vendor"
                    selectedKeys={formData.vendor_id ? [formData.vendor_id] : []}
                    onChange={(e) => handleInputChange("vendor_id", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.vendor_id}
                    errorMessage={errors.vendor_id}
                    isLoading={loading}
                    classNames={{
                        trigger: "bg-white border-gray-300",
                        value: "text-gray-700",
                    }}
                >
                    {vendors.map((vendor) => (
                        <SelectItem key={vendor.id.toString()}>
                            {vendor.name}
                        </SelectItem>
                    ))}
                </Select>
            </div>

            {/* Logo Upload */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand Logo {mode === "add" && <span className="text-red-500">*</span>}
                </label>
                
                {/* Preview Section */}
                {logoPreview ? (
                    <div className="relative inline-block">
                        <div className="w-40 h-40 border-2 border-gray-300 rounded-lg overflow-hidden bg-gray-50">
                            <img
                                src={logoPreview}
                                alt="Logo preview"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ) : (
                    <div
                        onClick={handleBrowseClick}
                        className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                        <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-600">
                            Click to upload logo
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            JPG, JPEG or PNG (max 5MB)
                        </p>
                    </div>
                )}

                {/* Hidden File Input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleFileChange}
                    className="hidden"
                />

                {/* Browse Button */}
                {logoPreview && (
                    <Button
                        type="button"
                        variant="flat"
                        color="primary"
                        size="sm"
                        className="mt-3"
                        onPress={handleBrowseClick}
                        startContent={<Upload size={16} />}
                    >
                        Change Logo
                    </Button>
                )}

                {errors.logo && (
                    <p className="text-xs text-red-500 mt-2">{errors.logo}</p>
                )}
            </div>

            {/* Status Switch (Edit mode only) */}
            {mode === "edit" && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                        <p className="font-medium text-gray-700">Status</p>
                        <p className="text-sm text-gray-500">
                            {formData.isActive ? "Brand is active" : "Brand is inactive"}
                        </p>
                    </div>
                    <Switch
                        isSelected={formData.isActive}
                        onValueChange={(value) => handleInputChange("isActive", value)}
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
                    {mode === "add" ? "Create Brand" : "Update Brand"}
                </Button>
            </div>
        </form>
    );
}