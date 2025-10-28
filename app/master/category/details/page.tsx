"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@heroui/button";
import { ArrowLeft, Pencil, Trash2, X,Plus } from "lucide-react";
import { apiGet } from "@/lib/api";
import { toast } from "@/utils/toast";
import { formatDate } from "@/utils/formatDate";
import DeleteConfirmationModal from "@/components/deleteConfirmationModal";

interface Category {
    id: number;
    name: string;
    description: string;
    parent_id: number | null;
    status: boolean;
    createdAt: string;
    updatedAt: string;
    subcategories: Category[];
    parent?: Category;
}

interface CategoryDetailsProps {
    categoryData?: Category;
    isModal?: boolean;
    onClose?: () => void;
    onRefresh?: () => void;
}

export default function CategoryDetails({ 
    categoryData, 
    isModal = false, 
    onClose,
    onRefresh 
}: CategoryDetailsProps) {
    const params = useParams();
    const router = useRouter();
    const [category, setCategory] = useState<Category | null>(categoryData || null);
    const [isLoading, setIsLoading] = useState(!categoryData);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const categoryId = categoryData?.id || (params?.id as string);

    useEffect(() => {
        if (!categoryData && categoryId) {
            //fetchCategory();
        }
    }, [categoryId, categoryData]);

    const fetchCategory = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<{ success: boolean; data: Category }>(
                `/category/${categoryId}`,
            );

            if (res.success) {
                setCategory(res.data);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch category details");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = () => {
        if (isModal && onClose) {
            onClose();
        }
        router.push(`/category/edit/${categoryId}`);
    };

    const handleDeleteSuccess = () => {
        if (isModal) {
            if (onClose) onClose();
            if (onRefresh) onRefresh();
        } else {
            router.push("/category");
        }
    };

    if (isLoading) {
        return (
            <div className={isModal ? "p-8" : "container mx-auto px-4 py-8"}>
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </div>
        );
    }

    if (!category) {
        return (
            <div className={isModal ? "p-8" : "container mx-auto px-4 py-8"}>
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Category not found</h2>
                    {!isModal && (
                        <Button onPress={() => router.push("/category")}>
                            Back to Categories
                        </Button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={isModal ? "p-6" : "container mx-auto px-4 py-8"}>
            {/* Header */}
            <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                    {!isModal && (
                        <Button
                            isIconOnly
                            variant="light"
                            onPress={() => router.push("/category")}
                            className="hover:bg-gray-100"
                        >
                            <ArrowLeft size={20} />
                        </Button>
                    )}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">{category.name}</h1>
                        <p className="text-gray-600">Category Details</p>
                    </div>
                </div>
                {isModal && onClose && (
                    <Button
                        isIconOnly
                        variant="light"
                        onPress={onClose}
                        className="hover:bg-gray-100"
                    >
                        <X size={20} />
                    </Button>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
            <Button
                    color="primary"
                    onPress={handleEdit}
                    startContent={<Plus size={16} />}
                >
                    Add subcategory
                </Button>
                <Button
                    color="primary"
                    variant="bordered"
                    onPress={handleEdit}
                    startContent={<Pencil size={16} />}
                >
                    Edit Category
                </Button>
                <Button
                    color="danger"
                    variant="bordered"
                    onPress={() => setIsDeleteModalOpen(true)}
                    startContent={<Trash2 size={16} />}
                >
                    Delete Category
                </Button>
            </div>

            {/* Details Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Name</h3>
                        <p className="text-lg text-gray-900">{category.name}</p>
                    </div>
                    
                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            category.status 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                        }`}>
                            {category.status ? 'Active' : 'Inactive'}
                        </span>
                    </div>

                    <div className="md:col-span-2">
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Description</h3>
                        <p className="text-gray-900 whitespace-pre-wrap">
                            {category.description || 'No description provided'}
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Parent Category</h3>
                        <p className="text-gray-900">
                            {category.parent ? category.parent.name : 'None (Main Category)'}
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Subcategories</h3>
                        <p className="text-gray-900">
                            {category.subcategories.length} subcategories
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Created At</h3>
                        <p className="text-gray-900">{formatDate(category.createdAt)}</p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Updated At</h3>
                        <p className="text-gray-900">{formatDate(category.updatedAt)}</p>
                    </div>
                </div>
            </div>

            {/* Subcategories Section */}
            {category.subcategories.length > 0 && (
                <div className="mt-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Subcategories</h2>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Name
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Created At
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {category.subcategories.map((subcategory) => (
                                        <tr key={subcategory.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {subcategory.name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    subcategory.status 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {subcategory.status ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatDate(subcategory.createdAt)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                onSuccess={handleDeleteSuccess}
                item={category}
                type='category'
            />
        </div>
    );
}