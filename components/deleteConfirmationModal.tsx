import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter
} from "@heroui/modal";
import { Button } from "@heroui/button";
import { useState } from "react";
import { apiDelete } from "@/lib/api";
import { toast } from "@/utils/toast";

interface DeleteConfirmationModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
    item: any;
    confirmButtonText?: string;
    cancelButtonText?: string;
    type: string;
}

export default function DeleteConfirmationModal({
    isOpen,
    onOpenChange,
    onSuccess,
    item,
    confirmButtonText = "Delete",
    cancelButtonText = "Cancel",
    type
}: DeleteConfirmationModalProps) {
    const [isLoading, setIsLoading] = useState(false);

    const getEndpoint = () => {
        switch (type) {
            case 'requisition':
                return `/requisition/delete/${item.id}`;
            case 'category':
                return `/category/delete/${item.id}`;
            case 'hsn':
                return `/hsn/delete/${item.id}`
            case 'brand':
                return `/brand/delete/${item.id}`
            default:
                throw new Error(`Unknown delete type: ${type}`);
        }
    };

    const deleteItem = async () => {
        setIsLoading(true);
        try {
            const endpoint = getEndpoint();
            const res = await apiDelete<any>(endpoint);

            if (res.success) {
                toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully`);
                onOpenChange(false);
                if (onSuccess) {
                    onSuccess();
                }
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || `Failed to delete ${type}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader>Confirm Delete</ModalHeader>
                        <ModalBody>
                            <p>Are you sure you want to delete <strong>{item?.title || 'this item'}</strong>?</p>
                            <p className="text-sm text-gray-600 mt-2">
                                This action cannot be undone.
                            </p>
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onClose} disabled={isLoading}>
                                {cancelButtonText}
                            </Button>
                            <Button
                                color="danger"
                                onPress={deleteItem}
                                isLoading={isLoading}
                            >
                                {confirmButtonText}
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    );
}