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
import VendorForm from "../form/page";

interface BankDetails {
    id: number;
    account_holder_name: string;
    bank_name: string;
    bank_branch: string;
    account_number: string;
    account_type: string;
    ifsc_code: string;
    createdAt: string;
    updatedAt: string;
}

interface Vendor {
    id: number;
    name: string;
    primary_phone: string;
    secondary_phone: string;
    email: string;
    address: string;
    gst_number: string;
    status: boolean;
    createdAt: string;
    updatedAt: string;
    BankDetails: BankDetails;
}

interface VendorResponse {
    success: boolean;
    code: number;
    message: string;
    data: {
        count: number;
        rows: Vendor[];
    };
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function VendorBrowse() {
    const [vendorList, setVendorList] = useState<Vendor[]>([]);
    const [filteredVendorList, setFilteredVendorList] = useState<Vendor[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

    useEffect(() => {
        fetchVendorList();
    }, []);

    useEffect(() => {
        // Filter vendor list based on search query
        if (searchQuery.trim() === "") {
            setFilteredVendorList(vendorList);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = vendorList.filter((vendor) =>
                vendor.name.toLowerCase().includes(query) ||
                vendor.email.toLowerCase().includes(query) ||
                vendor.primary_phone.includes(query) ||
                vendor.gst_number.toLowerCase().includes(query)
            );
            setFilteredVendorList(filtered);
        }
    }, [searchQuery, vendorList]);

    const fetchVendorList = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<VendorResponse>("/vendor/list");

            if (res.success) {
                setVendorList(res.data.rows);
                setFilteredVendorList(res.data.rows);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch vendors");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddVendor = () => {
        setSelectedVendor(null);
        setIsAddModalOpen(true);
    };

    const handleEditClick = (vendor: Vendor) => {
        setSelectedVendor(vendor);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (vendor: Vendor) => {
        setSelectedVendor(vendor);
        setIsDeleteModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        setSelectedVendor(null);
        fetchVendorList();
    };

    const handleAddCancel = () => {
        setIsAddModalOpen(false);
        setSelectedVendor(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedVendor(null);
        fetchVendorList();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedVendor(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Vendors</h1>
                <p className="text-gray-600">Manage and view all vendors with their details</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by name, email, phone, or GST number..."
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
                    onPress={handleAddVendor}
                    startContent={<Plus size={20} />}
                >
                    Add Vendor
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="Vendors table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">NAME</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">EMAIL</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">PRIMARY PHONE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">GST NUMBER</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">BANK NAME</TableColumn>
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
                                    {searchQuery ? "No vendors found matching your search" : "No vendors found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredVendorList.map((vendor) => (
                            <TableRow key={vendor.id} className="hover:bg-gray-50">
                                <TableCell className="font-medium text-gray-900">
                                    {vendor.name}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {vendor.email}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {vendor.primary_phone}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                                        {vendor.gst_number}
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {vendor.BankDetails?.bank_name || "N/A"}
                                </TableCell>
                                <TableCell>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        vendor.status 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {vendor.status ? 'Active' : 'Inactive'}
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(vendor.createdAt)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => handleEditClick(vendor)}
                                            className="hover:bg-blue-50"
                                            title="Edit"
                                        >
                                            <Pencil size={16} />
                                        </Button>
                                        {/* <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="danger"
                                            onPress={() => handleDeleteClick(vendor)}
                                            className="hover:bg-red-50"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </Button> */}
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
                    Showing {filteredVendorList.length} of {vendorList.length} vendors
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
                                Add New Vendor
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <VendorForm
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
                size="3xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Edit Vendor
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <VendorForm
                                    mode="edit"
                                    initialData={selectedVendor}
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
                onSuccess={fetchVendorList}
                item={selectedVendor}
                type='vendor'
            />
        </div>
    );
}