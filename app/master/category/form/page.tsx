"use client";

import { useState } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Textarea } from "@heroui/react";
import { Switch } from "@heroui/switch";
import { apiPost, apiPut } from "@/lib/api";
import { toast } from "@/utils/toast";

interface CategoryFormProps {
    mode: "add" | "edit";
    initialData?: any;
    parent?: any | null;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function CategoryForm({ 
    mode, 
    initialData, 
    parent = null,
    onSuccess, 
    onCancel 
}: CategoryFormProps) {
    const [formData, setFormData] = useState({
        name: initialData?.name || "",
        description: initialData?.description || "",
        status: initialData?.status ?? true,
        parent_id: parent?.id || null,
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (mode === "add") {
                await apiPost("/category/create", formData);
                toast.success(parent ? "Subcategory created successfully" : "Category created successfully");
            } else {
                await apiPut(`/category/update`, {
                    id: initialData?.id,
                    ...formData,
                });
                toast.success("Category updated successfully");
            }
            onSuccess();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || `Failed to ${mode} category`);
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

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {parent && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                        <span className="font-semibold">Creating subcategory</span> under the selected parent category  
                         <strong> {parent.name} </strong>
                    </p>
                </div>
            )}
            
            <div className="space-y-4">
                <Input
                    label="Category Name"
                    placeholder="Enter category name"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    isRequired
                    variant="bordered"
                />
                
                <Textarea
                    label="Description"
                    placeholder="Enter category description"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    variant="bordered"
                    minRows={3}
                />
                
                <div className="flex items-center gap-2">
                    <Switch
                        isSelected={formData.status}
                        onValueChange={(value) => handleChange("status", value)}
                    />
                    <span className="text-sm text-gray-700">
                        {formData.status ? "Active" : "Inactive"}
                    </span>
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
                    isDisabled={!formData.name.trim()}
                >
                    {mode === "add" ? (parent ? "Create Subcategory" : "Create Category") : "Update Category"}
                </Button>
            </div>
        </form>
    );
}