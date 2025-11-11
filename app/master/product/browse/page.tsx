"use client";

import { useState, useEffect } from "react";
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
import { Pencil, Trash2, Plus, Package } from "lucide-react";
import { apiGet } from '@/lib/api';
import { toast } from "@/utils/toast";
import DeleteConfirmationModal from "@/components/deleteConfirmationModal";
import { formatDate } from "@/utils/formatDate";
import ProductForm from "../form/page";

interface Category {
    id: number;
    name: string;
    description: string;
    parent_id: number | null;
    status: boolean;
    createdAt: string;
    updatedAt: string;
}

interface Hsn {
    id: number;
    hsn_code: string;
    rate: string;
    status: boolean;
    createdAt: string;
    updatedAt: string;
}

interface Product {
    id: number;
    name: string;
    last_category_id: number;
    brand_id: number;
    hsn_id: number;
    sku: string;
    barcode: number;
    gst_type: string;
    product_type: string;
    package_type: string;
    measure: string;
    unit: string;
    description: string;
    selling_price: string;
    MRP: string;
    reorder_level: number;
    isActive: boolean;
    photo: string | null;
    createdAt: string;
    updatedAt: string;
    category: Category;
    hsn: Hsn;
}

interface ProductResponse {
    success: boolean;
    code: number;
    message: string;
    data: {
        count: number;
        rows: Product[];
    };
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function ProductBrowse() {
    const [productList, setProductList] = useState<Product[]>([]);
    const [filteredProductList, setFilteredProductList] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    useEffect(() => {
        fetchProductList();
    }, []);

    useEffect(() => {
        // Filter product list based on search query
        if (searchQuery.trim() === "") {
            setFilteredProductList(productList);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = productList.filter((product) =>
                product.name.toLowerCase().includes(query) ||
                product.sku.toLowerCase().includes(query) ||
                product.barcode.toString().includes(query) ||
                product.category.name.toLowerCase().includes(query) ||
                product.hsn.hsn_code.toLowerCase().includes(query)
            );
            setFilteredProductList(filtered);
        }
    }, [searchQuery, productList]);

    const fetchProductList = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<ProductResponse>(
                "/product/all-list",
            );

            if (res.success) {
                setProductList(res.data.rows);
                setFilteredProductList(res.data.rows);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch products");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddProduct = () => {
        setSelectedProduct(null);
        setIsAddModalOpen(true);
    };

    const handleEditClick = (product: Product) => {
        setSelectedProduct(product);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (product: Product) => {
        setSelectedProduct(product);
        setIsDeleteModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        setSelectedProduct(null);
        fetchProductList();
    };

    const handleAddCancel = () => {
        setIsAddModalOpen(false);
        setSelectedProduct(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedProduct(null);
        fetchProductList();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedProduct(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Products</h1>
                <p className="text-gray-600">Manage and view all products in your inventory</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by name, SKU, barcode, category, or HSN..."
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
                    onPress={handleAddProduct}
                    startContent={<Plus size={20} />}
                >
                    Add Product
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="Products table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">PRODUCT</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">SKU</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">CATEGORY</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">HSN CODE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">PRICE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">MRP</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">TYPE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">STATUS</TableColumn>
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
                                <Package className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                                <p className="text-gray-500">
                                    {searchQuery ? "No products found matching your search" : "No products found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredProductList.map((product) => (
                            <TableRow key={product.id} className="hover:bg-gray-50">
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium text-gray-900">{product.name}</span>
                                        <span className="text-xs text-gray-500">{product.measure} • {product.unit}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-gray-700 font-mono text-sm">
                                    {product.sku}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {product.category.name}
                                </TableCell>
                                <TableCell className="text-gray-700 font-mono text-sm">
                                    {product.hsn.hsn_code}
                                </TableCell>
                                <TableCell className="text-gray-900 font-semibold">
                                    ₹{parseFloat(product.selling_price).toFixed(2)}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    ₹{parseFloat(product.MRP).toFixed(2)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col gap-1">
                                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium capitalize">
                                            {product.product_type}
                                        </span>
                                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium capitalize">
                                            {product.gst_type}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        product.isActive 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {product.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => handleEditClick(product)}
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
                                            onPress={() => handleDeleteClick(product)}
                                            className="hover:bg-red-50"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Results Count */}
            {!isLoading && (
                <div className="mt-4 text-sm text-gray-600">
                    Showing {filteredProductList.length} of {productList.length} products
                </div>
            )}

            {/* Add Modal */}
            <Modal 
                isOpen={isAddModalOpen} 
                onOpenChange={setIsAddModalOpen}
                size="full"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Add New Product
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <ProductForm
                                    mode="add"
                                    initialData={null}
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
                size="2xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Edit Product
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <ProductForm
                                    mode="edit"
                                    initialData={selectedProduct}
                                    onSuccess={handleEditSuccess}
                                    onCancel={handleEditCancel}
                                />
                            </ModalBody>
                        </>
                    )}
                </ModalContent>
            </Modal>

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                onSuccess={fetchProductList}
                item={selectedProduct}
                type='product'
            />
        </div>
    );
}