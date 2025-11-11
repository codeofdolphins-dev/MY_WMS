"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Textarea } from "@heroui/react";
import {
    Autocomplete,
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
        last_category_id: initialData?.last_category_id || "",
        brand_id: initialData?.brand_id || "",
        hsn_code: initialData?.hsn_code || "",
        sku: initialData?.sku || "",
        barcode: initialData?.barcode || "",
        gst_type: initialData?.gst_type || "include",
        package_type: initialData?.package_type || "",
        measure: initialData?.measure || "",
        measure_unit: initialData?.measure_unit || "ml",
        unit: initialData?.unit || "",
        description: initialData?.description || "",
        selling_price: initialData?.selling_price || "",
        MRP: initialData?.MRP || "",
        reorder_level: initialData?.reorder_level || "",
    });
    
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(initialData?.image || null);
    const [categories, setCategories] = useState<any[]>([]);
    const [subcategories, setSubcategories] = useState<any[]>([]);
    const [brands, setBrands] = useState<any[]>([]);
    const [hsnCodes, setHsnCodes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingCategories, setIsFetchingCategories] = useState(false);
    const [isFetchingBrands, setIsFetchingBrands] = useState(false);
    const [isFetchingHsn, setIsFetchingHsn] = useState(false);

    const measureUnits = [
        { key: "kg", label: "kg" },
        { key: "ml", label: "ml" },
        { key: "lt", label: "lt" },
        { key: "bottle", label: "bottle" },
        { key: "gm", label: "gm" },
        { key: "piece", label: "piece" }
    ];

    const unitOptions = [
        { key: "box", label: "Box" },
        { key: "case", label: "Case" },
        { key: "pack", label: "Pack" },
        { key: "carton", label: "Carton" },
        { key: "piece", label: "Piece" }
    ];

    const packageTypeOptions = [
        { key: "plastic", label: "Plastic" },
        { key: "glass", label: "Glass" },
        { key: "tetra_pack", label: "Tetra Pack" },
        { key: "can", label: "Can" },
        { key: "bottle", label: "Bottle" },
        { key: "pouch", label: "Pouch" },
        { key: "box", label: "Box" },
        { key: "carton", label: "Carton" }
    ];

    useEffect(() => {
        fetchCategories();
        fetchBrands();
        fetchHsnCodes();
    }, []);

    useEffect(() => {
        if (formData.category_id) {
            const selectedCategory = categories.find(cat => cat.id.toString() === formData.category_id.toString());
            if (selectedCategory && selectedCategory.subcategories) {
                setSubcategories(selectedCategory.subcategories);
            } else {
                setSubcategories([]);
                setFormData(prev => ({ ...prev, last_category_id: "" }));
            }
        } else {
            setSubcategories([]);
        }
    }, [formData.category_id, categories]);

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

    const fetchBrands = async () => {
        setIsFetchingBrands(true);
        try {
            const response = await apiGet("/brand/all");
            if (response?.success) {
                setBrands(response.data || []);
            }
        } catch (error: any) {
            toast.error("Failed to fetch brands");
        } finally {
            setIsFetchingBrands(false);
        }
    };

    const fetchHsnCodes = async () => {
        setIsFetchingHsn(true);
        try {
            const response = await apiGet("/hsn/all");
            if (response?.success) {
                setHsnCodes(response.data.rows || []);
            }
        } catch (error: any) {
            toast.error("Failed to fetch HSN codes");
        } finally {
            setIsFetchingHsn(false);
        }
    };

    const handleSubmit = async () => {
        setIsLoading(true);

        try {
            const submitData = new FormData();

            // Append all form fields
            Object.keys(formData).forEach(key => {
                const value = formData[key as keyof typeof formData];
                if (value !== "" && value !== null && value !== undefined) {
                    submitData.append(key, value.toString());
                }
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
            if (!file.type.startsWith("image/")) {
                toast.error("Please select a valid image file");
                return;
            }

            setImage(file);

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

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="space-y-6">
                {/* Image Upload Section */}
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
                        defaultItems={categories}
                    >
                        {(cat) => (
                            <AutocompleteItem
                                key={cat.id.toString()}
                                textValue={cat.name}
                            >
                                {cat.name}
                            </AutocompleteItem>
                        )}
                    </Autocomplete>

                    <Autocomplete
                        label="Subcategory"
                        placeholder="Select subcategory"
                        selectedKey={formData.last_category_id ? formData.last_category_id.toString() : null}
                        onSelectionChange={(key) => handleChange("last_category_id", key)}
                        variant="bordered"
                        defaultItems={subcategories}
                        isDisabled={subcategories.length === 0}
                    >
                        {(subcat) => (
                            <AutocompleteItem
                                key={subcat.id.toString()}
                                textValue={subcat.name}
                            >
                                {subcat.name}
                            </AutocompleteItem>
                        )}
                    </Autocomplete>

                    <Autocomplete
                        label="Brand"
                        placeholder="Select brand"
                        selectedKey={formData.brand_id ? formData.brand_id.toString() : null}
                        onSelectionChange={(key) => handleChange("brand_id", key)}
                        isRequired
                        variant="bordered"
                        isLoading={isFetchingBrands}
                        defaultItems={brands}
                    >
                        {(brand) => (
                            <AutocompleteItem
                                key={brand.id.toString()}
                                textValue={brand.name}
                            >
                                {brand.name}
                            </AutocompleteItem>
                        )}
                    </Autocomplete>

                    <Autocomplete
                        label="HSN Code"
                        placeholder="Select HSN code"
                        selectedKey={formData.hsn_code}
                        onSelectionChange={(key) => handleChange("hsn_code", key)}
                        isRequired
                        variant="bordered"
                        isLoading={isFetchingHsn}
                        defaultItems={hsnCodes}
                    >
                        {(hsn) => (
                            <AutocompleteItem
                                key={hsn.hsn_code}
                                textValue={`${hsn.hsn_code} (${hsn.rate}%)`}
                            >
                                {hsn.hsn_code} - GST {hsn.rate}%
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

                    <Input
                        label="Barcode"
                        placeholder="Enter barcode"
                        value={formData.barcode}
                        onChange={(e) => handleChange("barcode", e.target.value)}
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

                    <Autocomplete
                        label="Package Type"
                        placeholder="Select package type"
                        selectedKey={formData.package_type}
                        onSelectionChange={(key) => handleChange("package_type", key)}
                        variant="bordered"
                        defaultItems={packageTypeOptions}
                    >
                        {(pkg) => (
                            <AutocompleteItem key={pkg.key}>
                                {pkg.label}
                            </AutocompleteItem>
                        )}
                    </Autocomplete>

                    <div className="flex gap-2">
                        <Input
                            label="Measure"
                            placeholder="Enter measure"
                            type="number"
                            step="0.01"
                            value={formData.measure}
                            onChange={(e) => handleChange("measure", e.target.value)}
                            variant="bordered"
                            className="flex-1"
                        />
                        <Autocomplete
                            label="Unit"
                            placeholder="Unit"
                            selectedKey={formData.measure_unit}
                            onSelectionChange={(key) => handleChange("measure_unit", key)}
                            variant="bordered"
                            className="w-32"
                            defaultItems={measureUnits}
                        >
                            {(unit) => (
                                <AutocompleteItem key={unit.key}>
                                    {unit.label}
                                </AutocompleteItem>
                            )}
                        </Autocomplete>
                    </div>

                    <Autocomplete
                        label="Unit Type"
                        placeholder="Select unit type"
                        selectedKey={formData.unit}
                        onSelectionChange={(key) => handleChange("unit", key)}
                        variant="bordered"
                        defaultItems={unitOptions}
                    >
                        {(unit) => (
                            <AutocompleteItem key={unit.key}>
                                {unit.label}
                            </AutocompleteItem>
                        )}
                    </Autocomplete>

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
                        label="MRP"
                        placeholder="Enter MRP"
                        type="number"
                        step="0.01"
                        value={formData.MRP}
                        onChange={(e) => handleChange("MRP", e.target.value)}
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
                        onPress={handleSubmit}
                        isLoading={isLoading}
                        isDisabled={!formData.name.trim() || !formData.category_id || !formData.brand_id || !formData.hsn_code}
                    >
                        {mode === "add" ? "Create Product" : "Update Product"}
                    </Button>
                </div>
            </div>
        </div>
    );
}   