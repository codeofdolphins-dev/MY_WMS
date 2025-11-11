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
import { Pencil, Trash2, Plus, MapPin, Phone, Mail } from "lucide-react";
import { apiGet } from '@/lib/api';
import { toast } from "@/utils/toast";
import DeleteConfirmationModal from "@/components/deleteConfirmationModal";
import { formatDate } from "@/utils/formatDate";
import WarehouseForm from "../form/page";

interface WarehouseData {
    id: number;
    full_name: string;
    f_name: string;
    l_name: string;
    ph_number: string;
    profile_image: string;
    address: string;
    state_id: number;
    district_id: number;
    pincode: string;
    gst_no: string;
    license_no: string;
    lat: string;
    long: string;
    createdAt: string;
    updatedAt: string;
    state?: {
        name: string;
    };
    district?: {
        name: string;
    };
}

interface Warehouse {
    id: number;
    email: string;
    warehouse: WarehouseData;
}

interface WarehouseResponse {
    success: boolean;
    code: number;
    message: string;
    data: {
        count: number;
        rows: Warehouse[];
    };
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function WarehouseBrowse() {
    const [warehouseList, setWarehouseList] = useState<Warehouse[]>([]);
    const [filteredWarehouseList, setFilteredWarehouseList] = useState<Warehouse[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedWarehouse, setSelectedWarehouse] = useState<any | null>(null);

    useEffect(() => {
        fetchWarehouseList();
    }, []);

    useEffect(() => {
        // Filter warehouse list based on search query
        if (searchQuery.trim() === "") {
            setFilteredWarehouseList(warehouseList);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = warehouseList.filter((warehouse) =>
                warehouse.warehouse.full_name.toLowerCase().includes(query) ||
                warehouse.warehouse.address.toLowerCase().includes(query) ||
                warehouse.warehouse.state?.name?.toLowerCase().includes(query) ||
                warehouse.warehouse.district?.name?.toLowerCase().includes(query) ||
                warehouse.email.toLowerCase().includes(query) ||
                warehouse.warehouse.ph_number.includes(query)
            );
            setFilteredWarehouseList(filtered);
        }
    }, [searchQuery, warehouseList]);

    const fetchWarehouseList = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<WarehouseResponse>(
                "/warehouse/all",
            );

            if (res.success) {
                // Normalize data to ensure consistent structure
                const normalizedData = res.data.rows.map(warehouse => ({
                    ...warehouse,
                    warehouse: {
                        ...warehouse.warehouse,
                        state: warehouse.warehouse.state || { name: 'N/A' },
                        district: warehouse.warehouse.district || { name: 'N/A' }
                    }
                }));
                
                setWarehouseList(normalizedData);
                setFilteredWarehouseList(normalizedData);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch warehouses");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddWarehouse = () => {
        setSelectedWarehouse(null);
        setIsAddModalOpen(true);
    };

    const handleEditClick = (warehouse: Warehouse) => {
        setSelectedWarehouse(warehouse);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (warehouse: Warehouse) => {
        setSelectedWarehouse(warehouse);
        setIsDeleteModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        setSelectedWarehouse(null);
        fetchWarehouseList();
    };

    const handleAddCancel = () => {
        setIsAddModalOpen(false);
        setSelectedWarehouse(null);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedWarehouse(null);
        fetchWarehouseList();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedWarehouse(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Warehouses</h1>
                <p className="text-gray-600">Manage and view all warehouses</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by name, email, location, or phone..."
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
                    onPress={handleAddWarehouse}
                    startContent={<Plus size={20} />}
                >
                    Add Warehouse
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="Warehouses table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">IMAGE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">NAME</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">CONTACT</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">LOCATION</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">GST NO</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">LICENSE NO</TableColumn>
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
                                    {searchQuery ? "No warehouses found matching your search" : "No warehouses found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredWarehouseList.map((warehouse) => (
                            <TableRow key={warehouse.id} className="hover:bg-gray-50">
                                <TableCell>
                                    <img 
                                        src={warehouse.warehouse.profile_image 
                                            ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${warehouse.warehouse.profile_image}`
                                            : '/placeholder-warehouse.png'
                                        }
                                        alt={warehouse.warehouse.full_name}
                                        className="w-12 h-12 object-cover rounded-full"
                                    />
                                </TableCell>
                                <TableCell>
                                    <div className="font-medium text-gray-900">
                                        {warehouse.warehouse.full_name}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1 text-sm text-gray-700">
                                            <Phone size={14} className="text-gray-400" />
                                            {warehouse.warehouse.ph_number}
                                        </div>
                                        <div className="flex items-center gap-1 text-sm text-gray-700">
                                            <Mail size={14} className="text-gray-400" />
                                            {warehouse.email}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="space-y-1">
                                        <div className="flex items-start gap-1 text-sm text-gray-700">
                                            <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <div>{warehouse.warehouse.address}</div>
                                                <div className="text-xs text-gray-500">
                                                    {warehouse.warehouse.district?.name || 'N/A'}, {warehouse.warehouse.state?.name || 'N/A'} - {warehouse.warehouse.pincode}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {warehouse.warehouse.gst_no}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {warehouse.warehouse.license_no}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(warehouse.warehouse.createdAt)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => handleEditClick(warehouse)}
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
                                            onPress={() => handleDeleteClick(warehouse)}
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
                    Showing {filteredWarehouseList.length} of {warehouseList.length} warehouses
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
                                Add New Warehouse
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <WarehouseForm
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
                                Edit Warehouse
                            </ModalHeader>
                            <ModalBody className="p-6">
                                <WarehouseForm
                                    mode="edit"
                                    initialData={selectedWarehouse}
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
                onSuccess={fetchWarehouseList}
                item={selectedWarehouse}
                type='warehouse'
            />
        </div>
    );
}