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
import { Pencil, Trash2, Plus } from "lucide-react";
import { apiGet } from '@/lib/api';
import { toast } from "@/utils/toast";
import DeleteConfirmationModal from "@/components/deleteConfirmationModal";
import { formatDate } from "@/utils/formatDate";
import BrandForm from "../form/page";

interface Brand {
    id: number;
    name: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    logo:string;
}

interface BrandResponse {
    success: boolean;
    code: number;
    message: string;
    data: any;
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function BrandBrowse() {
    const [brandList, setBrandList] = useState<Brand[]>([]);
    const [filteredBrandList, setFilteredBrandList] = useState<Brand[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);

    useEffect(() => {
        fetchBrandList();
    }, []);

    useEffect(() => {
        // Filter brand list based on search query
        if (searchQuery.trim() === "") {
            setFilteredBrandList(brandList);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = brandList.filter((brand) =>
                brand.name.toLowerCase().includes(query) ||
                brand.description?.toLowerCase().includes(query)
            );
            setFilteredBrandList(filtered);
        }
    }, [searchQuery, brandList]);

    const fetchBrandList = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<BrandResponse>(
                "/brand/all",
            );

            if (res.success) {
                setBrandList(res.data);
                setFilteredBrandList(res.data);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch brands");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddBrand = () => {
        setSelectedBrand(null);
        setIsAddModalOpen(true);
    };

    const handleEditClick = (brand: Brand) => {
        setSelectedBrand(brand);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (brand: Brand) => {
        setSelectedBrand(brand);
        setIsDeleteModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        setSelectedBrand(null);
        fetchBrandList();
    };

    const handleAddCancel = () => {
        setIsAddModalOpen(false);
        setSelectedBrand(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedBrand(null);
        fetchBrandList();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedBrand(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Brands</h1>
                <p className="text-gray-600">Manage and view all brands</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by brand name or description..."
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
                    onPress={handleAddBrand}
                    startContent={<Plus size={20} />}
                >
                    Add Brand
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="Brands table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">Logo</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">BRAND NAME</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">STATUS</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">CREATED AT</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">UPDATED AT</TableColumn>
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
                                    {searchQuery ? "No brands found matching your search" : "No brands found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredBrandList.map((brand) => (
                            <TableRow key={brand.id} className="hover:bg-gray-50">
                                <TableCell>
                                <img 
        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${brand.logo}`}
        alt={brand.name}
        className="w-12 h-12 object-contain rounded"
    />
                                </TableCell>
                                <TableCell className="font-medium text-gray-900">
                                    {brand.name}
                                </TableCell>
                                <TableCell>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        brand.isActive 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {brand.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(brand.createdAt)}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(brand.updatedAt)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => handleEditClick(brand)}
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
                                            onPress={() => handleDeleteClick(brand)}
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
                    Showing {filteredBrandList.length} of {brandList.length} brands
                </div>
            )}

            {/* Add Modal */}
            <Modal 
                isOpen={isAddModalOpen} 
                onOpenChange={setIsAddModalOpen}
                size="4xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Add New Brand
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <BrandForm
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
                                Edit Brand
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <BrandForm
                                    mode="edit"
                                    initialData={selectedBrand}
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
                onSuccess={fetchBrandList}
                item={selectedBrand}
                type='brand'
            />
        </div>
    );
}