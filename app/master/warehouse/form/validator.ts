import { WarehouseFormData, WarehouseFormErrors } from './interfaces';

export const validateWarehouseForm = (formData: WarehouseFormData, mode: "add" | "edit" = "add"): WarehouseFormErrors => {
    const newErrors: WarehouseFormErrors = {};

    // Email validation
    if (!formData.email.trim()) {
        newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
    }

    // Password validation (only for add mode)
    if (mode === "add" && !formData.password) {
        newErrors.password = "Password is required";
    } else if (formData.password && formData.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
    }

    // Full name validation
    if (!formData.full_name.trim()) {
        newErrors.full_name = "Full name is required";
    } else if (formData.full_name.trim().length < 2) {
        newErrors.full_name = "Full name must be at least 2 characters";
    }

    // Phone number validation
    if (!formData.ph_number.trim()) {
        newErrors.ph_number = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.ph_number.replace(/\s/g, ""))) {
        newErrors.ph_number = "Please enter a valid 10-digit phone number";
    }

    // Address validation
    if (!formData.address.trim()) {
        newErrors.address = "Address is required";
    }

    // State validation
    if (!formData.state_id) {
        newErrors.state_id = "Please select a state";
    }

    // District validation
    if (!formData.district_id) {
        newErrors.district_id = "Please select a district";
    }

    // Pincode validation
    if (!formData.pincode.trim()) {
        newErrors.pincode = "Pincode is required";
    } else if (!/^\d{6}$/.test(formData.pincode)) {
        newErrors.pincode = "Please enter a valid 6-digit pincode";
    }

    // GST number validation
    if (!formData.gst_no.trim()) {
        newErrors.gst_no = "GST number is required";
    }

    // License number validation
    if (!formData.license_no.trim()) {
        newErrors.license_no = "License number is required";
    }

    // Latitude validation
    if (!formData.lat.trim()) {
        newErrors.lat = "Latitude is required";
    } else if (isNaN(Number(formData.lat))) {
        newErrors.lat = "Please enter a valid latitude";
    }

    // Longitude validation
    if (!formData.long.trim()) {
        newErrors.long = "Longitude is required";
    } else if (isNaN(Number(formData.long))) {
        newErrors.long = "Please enter a valid longitude";
    }

    // Category validation
    if (!formData.cat_id) {
        newErrors.cat_id = "Category is required";
    }

    // Profile image validation (only for add mode)
    if (mode === "add" && !formData.profile_image) {
        newErrors.profile_image = "Profile image is required";
    }

    // Validate image file type
    if (formData.profile_image) {
        const validTypes = ["image/jpeg", "image/jpg", "image/png"];
        if (!validTypes.includes(formData.profile_image.type)) {
            newErrors.profile_image = "Only JPG, JPEG, and PNG files are allowed";
        }
        if (formData.profile_image.size > 5 * 1024 * 1024) {
            newErrors.profile_image = "File size must not exceed 5MB";
        }
    }

    return newErrors;
};

export const validateFile = (file: File | null): string | null => {
    if (!file) return null;

    const validTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!validTypes.includes(file.type)) {
        return "Only JPG, JPEG, and PNG files are allowed";
    }
    if (file.size > 5 * 1024 * 1024) {
        return "File size must not exceed 5MB";
    }

    return null;
};