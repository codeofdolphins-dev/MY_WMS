"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Textarea } from "@heroui/react";
import {
    Autocomplete,
    AutocompleteSection,
    AutocompleteItem
} from "@heroui/autocomplete";
import { apiPost, apiPut, apiGet } from "@/lib/api";
import { toast } from "@/utils/toast";

interface ProductFormProps {
    mode: "add" | "edit";
    initialData?: any;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function ProductForm({
    mode='add',
    initialData,
    onSuccess,
    onCancel
}: ProductFormProps) {
    const [formData, setFormData] = useState({
        name: initialData?.name || "",
        category_id: initialData?.category_id || "",
        sku: initialData?.sku || "",
        gst_type: initialData?.gst_type || "include",
        hsn_code: initialData?.hsn_code || "",
        barcode: initialData?.barcode || "",
        description: initialData?.description || "",
        unit_of_measure: initialData?.unit_of_measure || "",
        cost_price: initialData?.cost_price || "",
        selling_price: initialData?.selling_price || "",
        reorder_level: initialData?.reorder_level || "",
        product_type: initialData?.product_type || "raw",
    });
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(initialData?.image || null);
    const [categories, setCategories] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingCategories, setIsFetchingCategories] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setIsFetchingCategories(true);
        try {
            const response = await apiGet("/category/all-list");
            if (response?.success) {
                setCategories(response.data.rows || []);
            }
        } catch (error: any) {
            toast.error("Failed to fetch categories");
        } finally {
            setIsFetchingCategories(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const submitData = new FormData();

            // Append all form fields
            Object.keys(formData).forEach(key => {
                submitData.append(key, formData[key as keyof typeof formData]);
            });

            // Append image if selected
            if (image) {
                submitData.append("image", image);
            }

            if (mode === "add") {
                await apiPost("/product/create", submitData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                toast.success("Product created successfully");
            } else {
                submitData.append("id", initialData?.id);
                await apiPut("/product/update", submitData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                toast.success("Product updated successfully");
            }
            onSuccess();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || `Failed to ${mode} product`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate image type
            if (!file.type.startsWith("image/")) {
                toast.error("Please select a valid image file");
                return;
            }

            setImage(file);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImage(null);
        setImagePreview(null);
    };

    // Flatten categories with subcategories
    const flattenCategories = (categories: any[]): any[] => {
        const flattened: any[] = [];
        categories.forEach(category => {
            flattened.push(category);
            if (category.subcategories && category.subcategories.length > 0) {
                category.subcategories.forEach((sub: any) => {
                    flattened.push({ ...sub, isSubcategory: true, parentName: category.name });
                });
            }
        });
        return flattened;
    };

    const flatCategories = flattenCategories(categories);
    console.log(flatCategories)

    return (
        <div className="container mx-auto px-4 py-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Product Name"
                        placeholder="Enter product name"
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        isRequired
                        variant="bordered"
                    />

                    <Autocomplete
                        label="Category"
                        placeholder="Select category"
                        selectedKey={formData.category_id ? formData.category_id.toString() : null}
                        onSelectionChange={(key) => handleChange("category_id", key)}
                        isRequired
                        variant="bordered"
                        isLoading={isFetchingCategories}
                        defaultItems={flatCategories}
                    >
                        {(cat) => (
                            <AutocompleteItem
                                key={cat.id.toString()}
                                textValue={cat.name}
                            >
                                {cat.isSubcategory ? `  ↳ ${cat.name}` : cat.name}
                            </AutocompleteItem>
                        )}
                    </Autocomplete>

                    <Input
                        label="SKU"
                        placeholder="Enter SKU"
                        value={formData.sku}
                        onChange={(e) => handleChange("sku", e.target.value)}
                        variant="bordered"
                    />

                    <Autocomplete
                        label="GST Type"
                        placeholder="Select GST type"
                        selectedKey={formData.gst_type}
                        onSelectionChange={(key) => handleChange("gst_type", key)}
                        isRequired
                        variant="bordered"
                    >
                        <AutocompleteItem key="include">Include</AutocompleteItem>
                        <AutocompleteItem key="exclude">Exclude</AutocompleteItem>
                    </Autocomplete>

                    <Input
                        label="HSN Code"
                        placeholder="Enter HSN code"
                        value={formData.hsn_code}
                        onChange={(e) => handleChange("hsn_code", e.target.value)}
                        variant="bordered"
                    />

                    <Input
                        label="Barcode"
                        placeholder="Enter barcode"
                        value={formData.barcode}
                        onChange={(e) => handleChange("barcode", e.target.value)}
                        variant="bordered"
                    />

                    <Input
                        label="Unit of Measure"
                        placeholder="e.g., pics, kg, liters"
                        value={formData.unit_of_measure}
                        onChange={(e) => handleChange("unit_of_measure", e.target.value)}
                        variant="bordered"
                    />

                    <Autocomplete
                        label="Product Type"
                        placeholder="Select product type"
                        selectedKey={formData.product_type}
                        onSelectionChange={(key) => handleChange("product_type", key)}
                        isRequired
                        variant="bordered"
                    >
                        <AutocompleteItem key="raw">Raw</AutocompleteItem>
                        <AutocompleteItem key="finished">Finished</AutocompleteItem>
                    </Autocomplete>

                    <Input
                        label="Cost Price"
                        placeholder="Enter cost price"
                        type="number"
                        step="0.01"
                        value={formData.cost_price}
                        onChange={(e) => handleChange("cost_price", e.target.value)}
                        variant="bordered"
                        startContent={
                            <div className="pointer-events-none flex items-center">
                                <span className="text-default-400 text-small">₹</span>
                            </div>
                        }
                    />

                    <Input
                        label="Selling Price"
                        placeholder="Enter selling price"
                        type="number"
                        step="0.01"
                        value={formData.selling_price}
                        onChange={(e) => handleChange("selling_price", e.target.value)}
                        variant="bordered"
                        startContent={
                            <div className="pointer-events-none flex items-center">
                                <span className="text-default-400 text-small">₹</span>
                            </div>
                        }
                    />

                    <Input
                        label="Reorder Level"
                        placeholder="Enter reorder level"
                        type="number"
                        value={formData.reorder_level}
                        onChange={(e) => handleChange("reorder_level", e.target.value)}
                        variant="bordered"
                    />
                </div>

                <Textarea
                    label="Description"
                    placeholder="Enter product description"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    variant="bordered"
                    minRows={3}
                />

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Product Image</label>
                    <div className="flex items-start gap-4">
                        {imagePreview && (
                            <div className="relative">
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
                                />
                                <Button
                                    isIconOnly
                                    size="sm"
                                    color="danger"
                                    variant="flat"
                                    className="absolute -top-2 -right-2"
                                    onPress={removeImage}
                                >
                                    ×
                                </Button>
                            </div>
                        )}
                        <div className="flex-1">
                            <Input
                                type="file"
                                accept="image/jpeg, image/png"
                                onChange={handleImageChange}
                                variant="bordered"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Accepted formats: JPG, PNG (Max 5MB)
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                    <Button
                        variant="bordered"
                        onPress={onCancel}
                        isDisabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        color="primary"
                        type="submit"
                        isLoading={isLoading}
                        isDisabled={!formData.name.trim() || !formData.category_id}
                    >
                        {mode === "add" ? "Create Product" : "Update Product"}
                    </Button>
                </div>
            </form>
        </div>
    );
}