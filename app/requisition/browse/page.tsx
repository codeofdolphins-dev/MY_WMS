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
import { Pencil, Trash2 } from "lucide-react";
import { apiGet, apiDelete } from '@/lib/api';
import { toast } from "@/utils/toast";
import { setColor } from '@/utils/colorHelper';
import RequisitionForm from "../form/page";
import DeleteConfirmationModal from "@/components/deleteConfirmationModal";
import { formatDate } from "@/utils/formatDate";

interface CreatedBy {
    id: number;
    email: string;
}

interface RequisitionItem {
    id?: string;
    barcode: string;
    description: string;
    quantity: string;
    uom: string;
    unit_price_estimate: string;
}

interface Requisition {
    id: number;
    title: string;
    status: string;
    priority: string;
    required_by: string;
    notes: string;
    total: string;
    createdAt: string;
    updatedAt: string;
    createdBy: CreatedBy;
    items: RequisitionItem[];
}

interface RequisitionResponse {
    success: boolean;
    code: number;
    message: string;
    data: {
        count: number;
        rows: Requisition[];
    };
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}

export default function RequisitionBrowse() {
    const router = useRouter();
    const [requisitions, setRequisitions] = useState<Requisition[]>([]);
    const [filteredRequisitions, setFilteredRequisitions] = useState<Requisition[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    // Modal states
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedRequisition, setSelectedRequisition] = useState<Requisition | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchRequisitions();
    }, []);

    useEffect(() => {
        // Filter requisitions based on search query
        if (searchQuery.trim() === "") {
            setFilteredRequisitions(requisitions);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = requisitions.filter((req) =>
                req.title.toLowerCase().includes(query) ||
                req.status.toLowerCase().includes(query) ||
                req.priority.toLowerCase().includes(query) ||
                req.notes.toLowerCase().includes(query) ||
                req.createdBy.email.toLowerCase().includes(query)
            );
            setFilteredRequisitions(filtered);
        }
    }, [searchQuery, requisitions]);

    const fetchRequisitions = async () => {
        setIsLoading(true);
        try {
            const res = await apiGet<RequisitionResponse>(
                "/requisition/all-list",
            );

            if (res.success) {
                setRequisitions(res.data.rows);
                setFilteredRequisitions(res.data.rows);
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to fetch requisitions");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddRequisition = () => {
        router.push('/requisition/add');
    };

    const handleEditClick = (requisition: Requisition) => {
        setSelectedRequisition(requisition);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (requisition: Requisition) => {
        setSelectedRequisition(requisition);
        setIsDeleteModalOpen(true);
    };

    const handleEditSuccess = () => {
        setIsEditModalOpen(false);
        setSelectedRequisition(null);
        fetchRequisitions();
    };

    const handleEditCancel = () => {
        setIsEditModalOpen(false);
        setSelectedRequisition(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Requisitions</h1>
                <p className="text-gray-600">Manage and view all requisitions</p>
            </div>

            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                    <Input
                        type="text"
                        placeholder="Search by title, status, priority, notes, or email..."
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
                    onPress={handleAddRequisition}
                >
                    Add Requisition
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <Table
                    aria-label="Requisitions table"
                    classNames={{
                        wrapper: "rounded-lg",
                    }}
                >
                    <TableHeader>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">TITLE</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">STATUS</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">PRIORITY</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">REQUIRED BY</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">NOTES</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">TOTAL</TableColumn>
                        <TableColumn className="bg-gray-50 text-gray-700 font-semibold">CREATED BY</TableColumn>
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
                                    {searchQuery ? "No requisitions found matching your search" : "No requisitions found"}
                                </p>
                            </div>
                        }
                    >
                        {filteredRequisitions.map((requisition) => (
                            <TableRow key={requisition.id} className="hover:bg-gray-50">
                                <TableCell className="font-medium text-gray-900">
                                    {requisition.title}
                                </TableCell>
                                <TableCell>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${setColor(requisition.status)}`}>
                                        {requisition.status.charAt(0).toUpperCase() + requisition.status.slice(1)}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${setColor(requisition.priority)}`}>
                                        {requisition.priority.charAt(0).toUpperCase() + requisition.priority.slice(1)}
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {formatDate(requisition.required_by)}
                                </TableCell>
                                <TableCell className="text-gray-600 max-w-xs truncate">
                                    {requisition.notes}
                                </TableCell>
                                <TableCell className="font-medium text-gray-900">
                                    ₹{parseFloat(requisition.total).toFixed(2)}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                    {requisition.createdBy.email}
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => handleEditClick(requisition)}
                                            className="hover:bg-blue-50"
                                        >
                                            <Pencil size={16} />
                                        </Button>
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="light"
                                            color="danger"
                                            onPress={() => handleDeleteClick(requisition)}
                                            className="hover:bg-red-50"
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
                    Showing {filteredRequisitions.length} of {requisitions.length} requisitions
                </div>
            )}

            {/* Edit Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                size="5xl"
                scrollBehavior="inside"
                isDismissable={false}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                Edit Requisition
                            </ModalHeader>
                            <ModalBody className="p-6">
                                {selectedRequisition && (
                                    <RequisitionForm
                                        mode="edit"
                                        initialData={selectedRequisition}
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
                onSuccess={fetchRequisitions}
                item={selectedRequisition}
                type='requisition'
            />
        </div>
    );
}