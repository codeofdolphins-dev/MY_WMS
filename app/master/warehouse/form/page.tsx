"use client";

import { useState, useEffect, useRef } from "react";
import { Input, Textarea } from "@heroui/input";
import { Button } from "@heroui/button";
import { Switch } from "@heroui/switch";
import { Select, SelectItem } from "@heroui/select";
import { apiPost, apiPut, apiGet } from '@/lib/api';
import { toast } from "@/utils/toast";
import { Upload, X, Image as ImageIcon, MapPin } from "lucide-react";
import Province from "@/components/province";
import District from "@/components/district";
import { 
    Warehouse, 
    WarehouseFormProps, 
    WarehouseFormData, 
    WarehouseFormErrors 
} from './interfaces';
import { validateWarehouseForm, validateFile } from './validator';

interface Category {
    id: number;
    name: string;
    description: string;
    parent_id: number | null;
    status: boolean;
    createdAt: string;
    updatedAt: string;
    subcategories: Category[];
}

export default function WarehouseForm({ mode = "add", initialData = null, onSuccess, onCancel }: WarehouseFormProps) {
    const [formData, setFormData] = useState<WarehouseFormData>({
        email: "",
        password: "",
        full_name: "",
        ph_number: "",
        address: "",
        state_id: "",
        district_id: "",
        pincode: "",
        gst_no: "",
        license_no: "",
        lat: "",
        long: "",
        cat_id: "",
        profile_image: null,
        isActive: true,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDetectingLocation, setIsDetectingLocation] = useState(false);
    const [isLoadingCategories, setIsLoadingCategories] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [errors, setErrors] = useState<WarehouseFormErrors>({});
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (mode === "edit" && initialData) {
            setFormData({
                email: initialData.email || "",
                password: "",
                full_name: initialData.full_name || "",
                ph_number: initialData.ph_number || "",
                address: initialData.address || "",
                state_id: initialData.state_id?.toString() || "",
                district_id: initialData.district_id?.toString() || "",
                pincode: initialData.pincode || "",
                gst_no: initialData.gst_no || "",
                license_no: initialData.license_no || "",
                lat: initialData.lat || "",
                long: initialData.long || "",
                cat_id: initialData.cat_id?.toString() || "",
                profile_image: null,
                isActive: initialData.isActive,
            });
            
            if (initialData.profile_image) {
                setImagePreview(initialData.profile_image);
            }
        }
    }, [mode, initialData]);

    // Fetch categories on component mount
    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setIsLoadingCategories(true);
        try {
            const response = await apiGet('/category/all-list');
            if (response.success) {
                // Access categories from response.data.rows
                setCategories(response.data?.rows || []);
            } else {
                toast.error("Failed to load categories");
                setCategories([]);
            }
        } catch (error: any) {
            console.error('Error fetching categories:', error);
            toast.error("Failed to load categories");
            setCategories([]);
        } finally {
            setIsLoadingCategories(false);
        }
    };

    // Helper function to flatten categories including subcategories
    const flattenCategories = (cats: Category[]): Category[] => {
        let flattened: Category[] = [];
        cats.forEach(category => {
            flattened.push(category);
            if (category.subcategories && category.subcategories.length > 0) {
                flattened = flattened.concat(flattenCategories(category.subcategories));
            }
        });
        return flattened;
    };

    // Get all categories including subcategories
    const allCategories = flattenCategories(categories);

    const validateForm = (): boolean => {
        const newErrors = validateWarehouseForm(formData, mode);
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
            formDataToSend.append("email", formData.email.trim());
            if (formData.password) {
                formDataToSend.append("password", formData.password);
            }
            formDataToSend.append("full_name", formData.full_name.trim());
            formDataToSend.append("ph_number", formData.ph_number.trim());
            formDataToSend.append("address", formData.address.trim());
            formDataToSend.append("state_id", formData.state_id);
            formDataToSend.append("district_id", formData.district_id);
            formDataToSend.append("pincode", formData.pincode.trim());
            formDataToSend.append("gst_no", formData.gst_no.trim());
            formDataToSend.append("license_no", formData.license_no.trim());
            formDataToSend.append("lat", formData.lat.trim());
            formDataToSend.append("long", formData.long.trim());
            formDataToSend.append("cat_id", formData.cat_id);
            
            if (mode === "edit" && initialData) {
                formDataToSend.append("id", initialData.id.toString());
                formDataToSend.append("status", formData.isActive ? "active" : "inactive");
            } else {
                formDataToSend.append("status", "active");
            }

            if (formData.profile_image) {
                formDataToSend.append("profile_image", formData.profile_image);
            }

            const endpoint = mode === "add" ? "/warehouse/add" : "/warehouse/edit";
            const apiCall = mode === "add" ? apiPost : apiPut;

            const response = await apiCall(endpoint, formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.success) {
                toast.success(response.message || `Warehouse ${mode === "add" ? "created" : "updated"} successfully`);
                onSuccess();
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || `Failed to ${mode} warehouse`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (field: keyof WarehouseFormData, value: string | boolean | File | null) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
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
            const fileError = validateFile(file);
            if (fileError) {
                setErrors(prev => ({
                    ...prev,
                    profile_image: fileError
                }));
                return;
            }

            handleInputChange("profile_image", file);
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        handleInputChange("profile_image", null);
        setImagePreview(initialData?.profile_image || null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    const detectLocation = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by this browser.");
            return;
        }

        setIsDetectingLocation(true);
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                handleInputChange("lat", latitude.toString());
                handleInputChange("long", longitude.toString());
                setIsDetectingLocation(false);
                toast.success("Location detected successfully!");
            },
            (error) => {
                setIsDetectingLocation(false);
                let errorMessage = "Failed to detect location.";
                
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = "Location access denied. Please allow location access and try again.";
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = "Location information unavailable.";
                        break;
                    case error.TIMEOUT:
                        errorMessage = "Location request timed out.";
                        break;
                    default:
                        errorMessage = "An unknown error occurred while detecting location.";
                        break;
                }
                
                toast.error(errorMessage);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    };

    // Helper function to get category display name with indentation for subcategories
    const getCategoryDisplayName = (category: Category): string => {
        if (category.parent_id) {
            return `  └─ ${category.name}`; // Indentation for subcategories
        }
        return category.name;
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
                <Input
                    label="Email"
                    placeholder="Enter email address"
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
            </div>

            {/* Password Input */}
            <div>
                <Input
                    label="Password"
                    placeholder={mode === "edit" ? "Leave blank to keep current password" : "Enter password"}
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    isRequired={mode === "add"}
                    variant="bordered"
                    type="password"
                    isInvalid={!!errors.password}
                    errorMessage={errors.password}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Full Name Input */}
            <div>
                <Input
                    label="Full Name"
                    placeholder="Enter full name"
                    value={formData.full_name}
                    onChange={(e) => handleInputChange("full_name", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.full_name}
                    errorMessage={errors.full_name}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Phone Number Input */}
            <div>
                <Input
                    label="Phone Number"
                    placeholder="Enter 10-digit phone number"
                    value={formData.ph_number}
                    onChange={(e) => handleInputChange("ph_number", e.target.value)}
                    isRequired
                    variant="bordered"
                    type="tel"
                    maxLength={10}
                    isInvalid={!!errors.ph_number}
                    errorMessage={errors.ph_number}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Address Textarea */}
            <div>
                <Textarea
                    label="Address"
                    placeholder="Enter warehouse address"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.address}
                    errorMessage={errors.address}
                    minRows={3}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* State Selection */}
            <div>
                <Province
                    label="State"
                    placeholder="Search and select state"
                    selectedId={formData.state_id}
                    onSelect={(province) => {
                        handleInputChange("state_id", province?.id.toString() || "");
                        // Reset district when state changes
                        handleInputChange("district_id", "");
                    }}
                />
                {errors.state_id && (
                    <p className="text-xs text-red-500 mt-1">{errors.state_id}</p>
                )}
            </div>

            {/* District Selection */}
            <div>
                <District
                    label="District"
                    placeholder="Search and select district"
                    selectedId={formData.district_id}
                    stateId={formData.state_id}
                    onSelect={(district) => {
                        handleInputChange("district_id", district?.id.toString() || "");
                    }}
                />
                {errors.district_id && (
                    <p className="text-xs text-red-500 mt-1">{errors.district_id}</p>
                )}
            </div>

            {/* Pincode Input */}
            <div>
                <Input
                    label="Pincode"
                    placeholder="Enter 6-digit pincode"
                    value={formData.pincode}
                    onChange={(e) => handleInputChange("pincode", e.target.value)}
                    isRequired
                    variant="bordered"
                    maxLength={6}
                    isInvalid={!!errors.pincode}
                    errorMessage={errors.pincode}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* GST Number Input */}
            <div>
                <Input
                    label="GST Number"
                    placeholder="Enter GST number"
                    value={formData.gst_no}
                    onChange={(e) => handleInputChange("gst_no", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.gst_no}
                    errorMessage={errors.gst_no}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* License Number Input */}
            <div>
                <Input
                    label="License Number"
                    placeholder="Enter license number"
                    value={formData.license_no}
                    onChange={(e) => handleInputChange("license_no", e.target.value)}
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.license_no}
                    errorMessage={errors.license_no}
                    classNames={{
                        input: "bg-white",
                        inputWrapper: "bg-white border-gray-300",
                    }}
                />
            </div>

            {/* Latitude and Longitude */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700">
                        Location Coordinates
                    </label>
                    <Button
                        type="button"
                        color="secondary"
                        variant="flat"
                        size="sm"
                        onPress={detectLocation}
                        isLoading={isDetectingLocation}
                        startContent={!isDetectingLocation && <MapPin size={16} />}
                        className="bg-blue-100 text-blue-700 hover:bg-blue-200"
                    >
                        {isDetectingLocation ? "Detecting..." : "Detect Location"}
                    </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Input
                            label="Latitude"
                            placeholder="Enter latitude"
                            value={formData.lat}
                            onChange={(e) => handleInputChange("lat", e.target.value)}
                            isRequired
                            variant="bordered"
                            type="text"
                            isInvalid={!!errors.lat}
                            errorMessage={errors.lat}
                            classNames={{
                                input: "bg-white",
                                inputWrapper: "bg-white border-gray-300",
                            }}
                        />
                    </div>
                    <div>
                        <Input
                            label="Longitude"
                            placeholder="Enter longitude"
                            value={formData.long}
                            onChange={(e) => handleInputChange("long", e.target.value)}
                            isRequired
                            variant="bordered"
                            type="text"
                            isInvalid={!!errors.long}
                            errorMessage={errors.long}
                            classNames={{
                                input: "bg-white",
                                inputWrapper: "bg-white border-gray-300",
                            }}
                        />
                    </div>
                </div>
                
                <p className="text-xs text-gray-500">
                    Click "Detect Location" to automatically get your current coordinates using GPS
                </p>
            </div>

            {/* Category Selection */}
            <div>
                <Select
                    label="Category"
                    placeholder="Select a category"
                    selectedKeys={formData.cat_id ? [formData.cat_id] : []}
                    onSelectionChange={(keys) => {
                        const selectedKey = Array.from(keys)[0] as string;
                        handleInputChange("cat_id", selectedKey || "");
                    }}
                    isRequired
                    variant="bordered"
                    isLoading={isLoadingCategories}
                    isInvalid={!!errors.cat_id}
                    errorMessage={errors.cat_id}
                    classNames={{
                        trigger: "bg-white border-gray-300",
                        value: "bg-white",
                        listbox: "bg-white",
                    }}
                >
                    {allCategories.map((category) => (
                        <SelectItem 
                            key={category.id.toString()} 
                            textValue={category.name}
                        >
                            {getCategoryDisplayName(category)}
                        </SelectItem>
                    ))}
                </Select>
            </div>

            {/* Profile Image Upload */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Image {mode === "add" && <span className="text-red-500">*</span>}
                </label>
                
                {imagePreview ? (
                    <div className="relative inline-block">
                        <div className="w-40 h-40 border-2 border-gray-300 rounded-lg overflow-hidden bg-gray-50">
                            <img
                                src={imagePreview}
                                alt="Profile preview"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleRemoveImage}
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
                            Click to upload profile image
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            JPG, JPEG or PNG (max 5MB)
                        </p>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleFileChange}
                    className="hidden"
                />

                {imagePreview && (
                    <Button
                        type="button"
                        variant="flat"
                        color="primary"
                        size="sm"
                        className="mt-3"
                        onPress={handleBrowseClick}
                        startContent={<Upload size={16} />}
                    >
                        Change Image
                    </Button>
                )}

                {errors.profile_image && (
                    <p className="text-xs text-red-500 mt-2">{errors.profile_image}</p>
                )}
            </div>

            {/* Status Switch (Edit mode only) */}
            {mode === "edit" && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                        <p className="font-medium text-gray-700">Status</p>
                        <p className="text-sm text-gray-500">
                            {formData.isActive ? "Warehouse is active" : "Warehouse is inactive"}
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
                    {mode === "add" ? "Create Warehouse" : "Update Warehouse"}
                </Button>
            </div>
        </form>
    );
}