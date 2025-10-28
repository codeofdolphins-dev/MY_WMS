"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
} from "@heroui/table";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
} from "@heroui/modal";
import { Pencil, Trash2, Plus, ChevronDown, ChevronRight } from "lucide-react";
import { apiGet } from '@/lib/api';
import { toast } from "@/utils/toast";
import CategoryForm from "../form/page";
import DeleteConfirmationModal from "@/components/deleteConfirmationModal";
import { formatDate } from "@/utils/formatDate";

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

interface CategoryResponse {
    success: boolean;
    code: number;
    message: string;
    data: {
        count: number;
        rows: Category[];
    };
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function CategoryBrowse() {
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
    
    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        // Filter categories based on search query
        if (searchQuery.trim() === "") {
            setFilteredCategories(categories);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = categories.filter((cat) =>
                cat.name.toLowerCase().includes(query) ||
                cat.description.toLowerCase().includes(query)
            );
            setFilteredCategories(filtered);
        }
    }, [searchQuery, categories]);

    const fetchCategories = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<CategoryResponse>(
                "/category/all-list",
            );

            if (res.success) {
                setCategories(res.data.rows);
                setFilteredCategories(res.data.rows);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch categories");
        } finally {
            setIsLoading(false);
        }
    };

    const toggleRowExpansion = (categoryId: number) => {
        setExpandedRows(prev => {
            const newSet = new Set(prev);
            if (newSet.has(categoryId)) {
                newSet.delete(categoryId);
            } else {
                newSet.add(categoryId);
            }
            return newSet;
        });
    };

    const handleAddCategory = () => {
        setSelectedCategory(null);
        setIsAddModalOpen(true);
    };

    const handleAddSubcategory = (category:any) => {
        setSelectedCategory(category);
        setIsAddModalOpen(true);
    };

    const handleEditClick = (category: Category) => {
        setSelectedCategory(category);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (category: Category) => {
        setSelectedCategory(category);
        setIsDeleteModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        setSelectedCategory(null);
        fetchCategories();
    };

    const handleAddCancel = () => {
        setIsAddModalOpen(false);
        setSelectedCategory(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedCategory(null);
        fetchCategories();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedCategory(null);
    };

    const renderSubcategoryRow = (subcategory: Category, parentId: number) => (
        <TableRow key={`sub-${subcategory.id}`} className="bg-gray-50">
            <TableCell className="font-medium text-gray-900 pl-12">
                <div className="flex items-center gap-2">
                    <span className="text-gray-400">↳</span>
                    {subcategory.name}
                </div>
            </TableCell>
            <TableCell className="text-gray-600 max-w-xs truncate">
                {subcategory.description || '-'}
            </TableCell>
            <TableCell className="text-gray-700">
                <span className="px-2 py-1 text-xs font-medium">
                    -
                </span>
            </TableCell>
            <TableCell>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    subcategory.status 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                }`}>
                    {subcategory.status ? 'Active' : 'Inactive'}
                </span>
            </TableCell>
            <TableCell className="text-gray-700">
                {formatDate(subcategory.createdAt)}
            </TableCell>
            <TableCell>
                <div className="flex gap-2">
                    <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        color="primary"
                        onPress={() => handleEditClick(subcategory)}
                        className="hover:bg-blue-50"
                        title="Edit"
                    >
                        <Pencil size={16} />
                    </Button>
                    <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        color="danger"
                        onPress={() => handleDeleteClick(subcategory)}
                        className="hover:bg-red-50"
                        title="Delete"
                    >
                        <Trash2 size={16} />
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Categories</h1>
                <p className="text-gray-600">Manage and view all categories</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by name or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        variant="bordered"
                        classNames={{
                            input: "bg-white",
                            inputWrapper: "bg-white border-gray-300",
                        }}
                        isClearable
                        onClear={() => setSearchQuery("")}
                    />
                </div>
                <Button
                    color="primary"
                    className="bg-blue-600 hover:bg-blue-700"
                    size="lg"
                    onPress={handleAddCategory}
                    startContent={<Plus size={20} />}
                >
                    Add Category
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="Categories table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">NAME</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">DESCRIPTION</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">SUBCATEGORIES</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">STATUS</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">CREATED AT</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">ACTIONS</TableColumn>
                    </TableHeader>
                    <TableBody
                        isLoading={isLoading}
                        loadingContent={
                            <div className="flex items-center justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                        }
                        emptyContent={
                            <div className="text-center py-8">
                                <p className="text-gray-500">
                                    {searchQuery ? "No categories found matching your search" : "No categories found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredCategories.map((category) => (
                            <>
                                <TableRow key={category.id} className="hover:bg-gray-50">
                                    <TableCell className="font-medium text-gray-900">
                                        <div className="flex items-center gap-2">
                                            {category.subcategories.length > 0 && (
                                                <Button
                                                    isIconOnly
                                                    size="sm"
                                                    variant="light"
                                                    onPress={() => toggleRowExpansion(category.id)}
                                                    className="min-w-6 w-6 h-6"
                                                >
                                                    {expandedRows.has(category.id) ? (
                                                        <ChevronDown size={16} />
                                                    ) : (
                                                        <ChevronRight size={16} />
                                                    )}
                                                </Button>
                                            )}
                                            <span className={category.subcategories.length === 0 ? "ml-8" : ""}>
                                                {category.name}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-gray-600 max-w-xs truncate">
                                        {category.description || '-'}
                                    </TableCell>
                                    <TableCell className="text-gray-700">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font- 
                                             medium">
                                                {category.subcategories.length}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            category.status 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {category.status ? 'Active' : 'Inactive'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-gray-700">
                                        {formatDate(category.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="light"
                                                color="success"
                                                onPress={() => handleAddSubcategory(category)}
                                                className="hover:bg-green-50"
                                                title="Add Subcategory"
                                            >
                                                <Plus size={16} />
                                            </Button>
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="light"
                                                color="primary"
                                                onPress={() => handleEditClick(category)}
                                                className="hover:bg-blue-50"
                                                title="Edit"
                                            >
                                                <Pencil size={16} />
                                            </Button>
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="light"
                                                color="danger"
                                                onPress={() => handleDeleteClick(category)}
                                                className="hover:bg-red-50"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                                {expandedRows.has(category.id) && category.subcategories.map((subcategory) => 
                                    renderSubcategoryRow(subcategory, category.id)
                                )}
                            </>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Results Count */}
            {!isLoading && (
                <div className="mt-4 text-sm text-gray-600">
                    Showing {filteredCategories.length} of {categories.length} categories
                </div>
            )}

            {/* Add Modal */}
            <Modal 
                isOpen={isAddModalOpen} 
                onOpenChange={setIsAddModalOpen}
                size="3xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                {selectedCategory ? 'Add Subcategory' : 'Add New Category'}
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <CategoryForm
                                    mode="add"
                                    parent={selectedCategory}
                                    onSuccess={handleAddSuccess}
                                    onCancel={handleAddCancel}
                                />
                            </ModalBody>
                        </>
                    )}
                </ModalContent>
            </Modal>

            {/* Edit Modal */}
            <Modal 
                isOpen={isEditModalOpen} 
                onOpenChange={setIsEditModalOpen}
                size="3xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Edit Category
                            </ModalHeader>
                            <ModalBody className="p-6">
                                {selectedCategory && (
                                    <CategoryForm
                                        mode="edit"
                                        initialData={selectedCategory}
                                        onSuccess={handleEditSuccess}
                                        onCancel={handleEditCancel}
                                    />
                                )}
                            </ModalBody>
                        </>
                    )}
                </ModalContent>
            </Modal>

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                onSuccess={fetchCategories}
                item={selectedCategory}
                type='category'
            />
        </div>
    );
}