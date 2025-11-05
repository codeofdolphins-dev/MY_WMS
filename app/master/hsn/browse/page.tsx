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
import HsnForm from "../form/page";

interface Hsn {
    id: number;
    hsn_code: number;
    rate: string;
    status: boolean;
    createdAt: string;
    updatedAt: string;
}

interface HsnResponse {
    success: boolean;
    code: number;
    message: string;
    data: {
        count: number;
        rows: Hsn[];
    };
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function HsnBrowse() {
    const [hsnList, setHsnList] = useState<Hsn[]>([]);
    const [filteredHsnList, setFilteredHsnList] = useState<Hsn[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedHsn, setSelectedHsn] = useState<Hsn | null>(null);

    useEffect(() => {
        fetchHsnList();
    }, []);

    useEffect(() => {
        // Filter HSN list based on search query
        if (searchQuery.trim() === "") {
            setFilteredHsnList(hsnList);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = hsnList.filter((hsn) =>
                hsn.hsn_code.toString().includes(query) ||
                hsn.rate.toString().includes(query)
            );
            setFilteredHsnList(filtered);
        }
    }, [searchQuery, hsnList]);

    const fetchHsnList = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<HsnResponse>(
                "/hsn/all-list",
            );

            if (res.success) {
                setHsnList(res.data.rows);
                setFilteredHsnList(res.data.rows);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch HSN codes");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddHsn = () => {
        setSelectedHsn(null);
        setIsAddModalOpen(true);
    };

    const handleEditClick = (hsn: Hsn) => {
        setSelectedHsn(hsn);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (hsn: Hsn) => {
        setSelectedHsn(hsn);
        setIsDeleteModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        setSelectedHsn(null);
        fetchHsnList();
    };

    const handleAddCancel = () => {
        setIsAddModalOpen(false);
        setSelectedHsn(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedHsn(null);
        fetchHsnList();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedHsn(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">HSN Codes</h1>
                <p className="text-gray-600">Manage and view all HSN codes with tax rates</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by HSN code or rate..."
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
                    onPress={handleAddHsn}
                    startContent={<Plus size={20} />}
                >
                    Add HSN Code
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="HSN codes table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">HSN CODE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">RATE (%)</TableColumn>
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
                                    {searchQuery ? "No HSN codes found matching your search" : "No HSN codes found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredHsnList.map((hsn) => (
                            <TableRow key={hsn.id} className="hover:bg-gray-50">
                                <TableCell className="font-medium text-gray-900">
                                    {hsn.hsn_code}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                        {hsn.rate}%
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        hsn.status 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {hsn.status ? 'Active' : 'Inactive'}
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(hsn.createdAt)}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(hsn.updatedAt)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => handleEditClick(hsn)}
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
                                            onPress={() => handleDeleteClick(hsn)}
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
                    Showing {filteredHsnList.length} of {hsnList.length} HSN codes
                </div>
            )}

            {/* Add Modal */}
            <Modal 
                isOpen={isAddModalOpen} 
                onOpenChange={setIsAddModalOpen}
                size="2xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Add New HSN Code
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <HsnForm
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
                                Edit HSN Code
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <HsnForm
                                    mode="edit"
                                    initialData={selectedHsn}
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
                onSuccess={fetchHsnList}
                item={selectedHsn}
                type='hsn'
            />
        </div>
    );
}