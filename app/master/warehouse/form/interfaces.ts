export interface Warehouse {
    id: number;
    email: string;
    full_name: string;
    ph_number: string;
    address: string;
    state_id: number;
    district_id: number;
    pincode: string;
    gst_no: string;
    license_no: string;
    lat: string;
    long: string;
    cat_id: number;
    profile_image?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface WarehouseFormProps {
    mode: "add" | "edit";
    initialData: Warehouse | null;
    onSuccess: () => void;
    onCancel: () => void;
}

export interface WarehouseFormData {
    email: string;
    password: string;
    full_name: string;
    ph_number: string;
    address: string;
    state_id: string;
    district_id: string;
    pincode: string;
    gst_no: string;
    license_no: string;
    lat: string;
    long: string;
    cat_id: string;
    profile_image: File | null;
    isActive: boolean;
}

export interface WarehouseFormErrors {
    email?: string;
    password?: string;
    full_name?: string;
    ph_number?: string;
    address?: string;
    state_id?: string;
    district_id?: string;
    pincode?: string;
    gst_no?: string;
    license_no?: string;
    lat?: string;
    long?: string;
    cat_id?: string;
    profile_image?: string;
}