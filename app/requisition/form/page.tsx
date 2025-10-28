"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Select, SelectItem } from "@heroui/select";
import { Textarea } from "@heroui/input";
import { apiPost, apiPut } from '@/lib/api';
import { toast } from "@/utils/toast";

interface RequisitionItem {
    id: string;
    barcode: string;
    description: string;
    quantity: string;
    uom: string;
    unit_price_estimate: string;
}

interface RequisitionFormProps {
    mode?: 'create' | 'edit';
    initialData?: any;
    onSuccess?: () => void;
    onCancel?: () => void;
}

const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "submitted", label: "Submitted" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "pending", label: "Pending" },
];

const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "normal", label: "Normal" },
    { value: "high", label: "High" },
];

const uomOptions = [
    { value: "pics", label: "Pieces" },
    { value: "liter", label: "Liter" },
    { value: "kg", label: "Kilogram" },
    { value: "meter", label: "Meter" },
    { value: "box", label: "Box" },
    { value: "carton", label: "Carton" },
    { value: "dozen", label: "Dozen" },
];

export default function RequisitionForm({ 
    mode = 'create', 
    initialData, 
    onSuccess, 
    onCancel 
}: RequisitionFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    
    // Form fields
    const [title, setTitle] = useState("");
    const [status, setStatus] = useState("submitted");
    const [priority, setPriority] = useState("normal");
    const [requiredBy, setRequiredBy] = useState("");
    const [notes, setNotes] = useState("");
    
    // Items array
    const [items, setItems] = useState<RequisitionItem[]>([
        {
            id: crypto.randomUUID(),
            barcode: "",
            description: "",
            quantity: "",
            uom: "pics",
            unit_price_estimate: "",
        },
    ]);

    // Initialize form with data in edit mode
    useEffect(() => {
        if (mode === 'edit' && initialData) {
            setTitle(initialData.title || "");
            setStatus(initialData.status || "submitted");
            setPriority(initialData.priority || "normal");
            setRequiredBy(initialData.required_by ? initialData.required_by.split('T')[0] : "");
            setNotes(initialData.notes || "");
            
            if (initialData.items && initialData.items.length > 0) {
                setItems(initialData.items.map((item: any) => ({
                    id: item.id || crypto.randomUUID(),
                    barcode: item.barcode || "",
                    description: item.description || "",
                    quantity: item.quantity?.toString() || "",
                    uom: item.uom || "pics",
                    unit_price_estimate: item.unit_price_estimate?.toString() || "",
                })));
            }
        }
    }, [mode, initialData]);

    const addItem = () => {
        setItems([
            ...items,
            {
                id: crypto.randomUUID(),
                barcode: "",
                description: "",
                quantity: "",
                uom: "pics",
                unit_price_estimate: "",
            },
        ]);
    };

    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter((item) => item.id !== id));
        } else {
            toast.error("At least one item is required");
        }
    };

    const updateItem = (id: string, field: keyof RequisitionItem, value: string) => {
        setItems(
            items.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    const calculateTotal = () => {
        return items.reduce((total, item) => {
            const quantity = parseFloat(item.quantity) || 0;
            const price = parseFloat(item.unit_price_estimate) || 0;
            return total + (quantity * price);
        }, 0);
    };

    const validateForm = () => {
        if (!title.trim()) {
            toast.error("Title is required");
            return false;
        }
        if (!requiredBy) {
            toast.error("Required by date is required");
            return false;
        }
        if (items.length === 0) {
            toast.error("At least one item is required");
            return false;
        }
        
        // Validate all items
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (!item.barcode.trim()) {
                toast.error(`Item ${i + 1}: Barcode is required`);
                return false;
            }
            if (!item.description.trim()) {
                toast.error(`Item ${i + 1}: Description is required`);
                return false;
            }
            if (!item.quantity || parseFloat(item.quantity) <= 0) {
                toast.error(`Item ${i + 1}: Valid quantity is required`);
                return false;
            }
            if (!item.unit_price_estimate || parseFloat(item.unit_price_estimate) <= 0) {
                toast.error(`Item ${i + 1}: Valid unit price is required`);
                return false;
            }
        }
        
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const payload:any = {
                title,
                status,
                priority,
                required_by: requiredBy,
                notes,
                items: items.map(({ id, ...item }) => item),
            };

            let res;
            if (mode === 'edit' && initialData?.id) {
                payload['id'] = initialData?.id;
                res = await apiPut<any>(`/requisition/update`, payload);
            } else {
                res = await apiPost<any>("/requisition/create", payload);
            }

            if (res.success) {
                toast.success(`Requisition ${mode === 'edit' ? 'updated' : 'created'} successfully`);
                
                if (onSuccess) {
                    onSuccess();
                } else {
                    router.push('/requisition/browse');
                }
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error?.response?.data?.message || `Failed to ${mode === 'edit' ? 'update' : 'create'} requisition`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        } else {
            router.push('/requisition/browse');
        }
    };

    return (
        <div className={mode === 'edit' ? '' : 'container mx-auto px-4 py-8 max-w-6xl'}>
            {/* Header - Only show in create mode */}
            {mode === 'create' && (
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Add New Requisition</h1>
                    <p className="text-gray-600">Create a new requisition with items</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information Card */}
                <div className={mode === 'edit' ? 'space-y-6' : 'bg-white rounded-lg shadow-sm border border-gray-200 p-6'}>
                    {mode === 'create' && (
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Basic Information</h2>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Title */}
                        <div className="md:col-span-2">
                            <Input
                                type="text"
                                label="Title"
                                placeholder="Enter requisition title"
                                variant="bordered"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                isRequired
                                classNames={{
                                    input: "bg-white",
                                    inputWrapper: "bg-white border-gray-300",
                                }}
                            />
                        </div>

                        {/* Status */}
                        <div>
                            <Select
                                label="Status"
                                placeholder="Select status"
                                variant="bordered"
                                selectedKeys={[status]}
                                onSelectionChange={(keys) => {
                                    const selected = Array.from(keys)[0] as string;
                                    setStatus(selected);
                                }}
                                classNames={{
                                    trigger: "bg-white border-gray-300",
                                }}
                            >
                                {statusOptions.map((option) => (
                                    <SelectItem key={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </Select>
                        </div>

                        {/* Priority */}
                        <div>
                            <Select
                                label="Priority"
                                placeholder="Select priority"
                                variant="bordered"
                                selectedKeys={[priority]}
                                onSelectionChange={(keys) => {
                                    const selected = Array.from(keys)[0] as string;
                                    setPriority(selected);
                                }}
                                classNames={{
                                    trigger: "bg-white border-gray-300",
                                }}
                            >
                                {priorityOptions.map((option) => (
                                    <SelectItem key={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </Select>
                        </div>

                        {/* Required By */}
                        <div>
                            <Input
                                type="date"
                                label="Required By"
                                variant="bordered"
                                value={requiredBy}
                                onChange={(e) => setRequiredBy(e.target.value)}
                                isRequired
                                classNames={{
                                    input: "bg-white",
                                    inputWrapper: "bg-white border-gray-300",
                                }}
                            />
                        </div>

                        {/* Notes */}
                        <div className="md:col-span-2">
                            <Textarea
                                label="Notes"
                                placeholder="Enter any additional notes"
                                variant="bordered"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                minRows={3}
                                classNames={{
                                    input: "bg-white",
                                    inputWrapper: "bg-white border-gray-300",
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Items Card */}
                <div className={mode === 'edit' ? 'space-y-4' : 'bg-white rounded-lg shadow-sm border border-gray-200 p-6'}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">Items</h2>
                        <Button
                            type="button"
                            color="primary"
                            variant="flat"
                            onClick={addItem}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                            + Add Item
                        </Button>
                    </div>

                    <div className="space-y-6">
                        {items.map((item, index) => (
                            <div
                                key={item.id}
                                className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                            >
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-medium text-gray-700">Item {index + 1}</h3>
                                    {items.length > 1 && (
                                        <Button
                                            type="button"
                                            color="danger"
                                            variant="light"
                                            size="sm"
                                            onClick={() => removeItem(item.id)}
                                        >
                                            Remove
                                        </Button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {/* Barcode */}
                                    <div>
                                        <Input
                                            type="text"
                                            label="Barcode"
                                            placeholder="Enter barcode"
                                            variant="bordered"
                                            value={item.barcode}
                                            onChange={(e) =>
                                                updateItem(item.id, "barcode", e.target.value)
                                            }
                                            isRequired
                                            classNames={{
                                                input: "bg-white",
                                                inputWrapper: "bg-white border-gray-300",
                                            }}
                                        />
                                    </div>

                                    {/* Description */}
                                    <div className="md:col-span-2">
                                        <Input
                                            type="text"
                                            label="Description"
                                            placeholder="Enter description"
                                            variant="bordered"
                                            value={item.description}
                                            onChange={(e) =>
                                                updateItem(item.id, "description", e.target.value)
                                            }
                                            isRequired
                                            classNames={{
                                                input: "bg-white",
                                                inputWrapper: "bg-white border-gray-300",
                                            }}
                                        />
                                    </div>

                                    {/* Quantity */}
                                    <div>
                                        <Input
                                            type="number"
                                            label="Quantity"
                                            placeholder="0"
                                            variant="bordered"
                                            value={item.quantity}
                                            onChange={(e) =>
                                                updateItem(item.id, "quantity", e.target.value)
                                            }
                                            isRequired
                                            min="0"
                                            step="0.01"
                                            classNames={{
                                                input: "bg-white",
                                                inputWrapper: "bg-white border-gray-300",
                                            }}
                                        />
                                    </div>

                                    {/* UOM */}
                                    <div>
                                        <Select
                                            label="Unit of Measure"
                                            placeholder="Select UOM"
                                            variant="bordered"
                                            selectedKeys={[item.uom]}
                                            onChange={(e) =>
                                                updateItem(item.id, "uom", e.target.value)
                                            }
                                            classNames={{
                                                trigger: "bg-white border-gray-300",
                                            }}
                                        >
                                            {uomOptions.map((option) => (
                                                <SelectItem key={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </Select>
                                    </div>

                                    {/* Unit Price Estimate */}
                                    <div>
                                        <Input
                                            type="number"
                                            label="Unit Price Estimate"
                                            placeholder="0.00"
                                            variant="bordered"
                                            value={item.unit_price_estimate}
                                            onChange={(e) =>
                                                updateItem(item.id, "unit_price_estimate", e.target.value)
                                            }
                                            isRequired
                                            min="0"
                                            step="0.01"
                                            startContent={
                                                <div className="pointer-events-none flex items-center">
                                                    <span className="text-default-400 text-small">₹</span>
                                                </div>
                                            }
                                            classNames={{
                                                input: "bg-white",
                                                inputWrapper: "bg-white border-gray-300",
                                            }}
                                        />
                                    </div>

                                    {/* Item Total */}
                                    <div className="md:col-span-2 lg:col-span-3">
                                        <div className="flex justify-end items-center pt-2">
                                            <span className="text-sm text-gray-600 mr-2">Item Total:</span>
                                            <span className="text-lg font-semibold text-gray-800">
                                            ₹{((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price_estimate) || 0)).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Total Summary */}
                <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
                    <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-800">Estimated Total:</span>
                        <span className="text-2xl font-bold text-blue-600">
                        ₹{calculateTotal().toFixed(2)}
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 justify-end">
                    <Button
                        type="button"
                        variant="bordered"
                        size="lg"
                        onClick={handleCancel}
                        isDisabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        color="primary"
                        size="lg"
                        isLoading={isLoading}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {isLoading ? (mode === 'edit' ? 'Updating...' : 'Creating...') : 
                        (mode === 'edit' ? 'Update         Requisition' : 'Create Requisition')}
                    </Button>
                </div>
            </form>
        </div>
    );
}