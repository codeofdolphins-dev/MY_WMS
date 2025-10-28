// components/Registration.tsx
"use client";

import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Checkbox } from "@heroui/checkbox";
import { Link } from "@heroui/link";
import { Card, CardBody } from "@heroui/card";
import { EyeFilledIcon, EyeSlashFilledIcon } from "@heroui/shared-icons";
import { useState } from "react";
import Image from "next/image";
// Removed apiPost import as we'll use fetch directly
import { useRouter } from "next/navigation";

export default function Registration() {
  const router = useRouter();
  
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePasswordVisibility = () => setIsPasswordVisible(!isPasswordVisible);
  const toggleConfirmPasswordVisibility = () => setIsConfirmPasswordVisible(!isConfirmPasswordVisible);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (e.g., max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
        return;
      }
      
      setUploadedImage(file);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Client-side validation
    if (!companyName || !email || !phoneNumber || !password || !confirmPassword || !acceptTerms) {
      setError("Please fill in all required fields");
      return;
    }
    
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    // Validate password strength
    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^\d{10,15}$/;
    if (!phoneRegex.test(phoneNumber.replace(/[\s\-\+\(\)]/g, ''))) {
      setError("Please enter a valid phone number");
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Create FormData for multipart/form-data submission
      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);
      formData.append('c_name', companyName);
      formData.append('ph_no', phoneNumber);
      
      if (uploadedImage) {
        formData.append('image', uploadedImage);
      }
      
      // Make API call using full URL from environment variable
      const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;
      
      if (!baseURL) {
        throw new Error('API URL is not configured. Please check your environment variables.');
      }

      console.log('Making API call to:', `${baseURL}/auth/register-company`);
      
      const response = await fetch(`${baseURL}/auth/register-company`, {
        method: 'POST',
        body: formData,
        credentials: 'include', // Include cookies if needed
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.detail || `Registration failed with status ${response.status}`);
      }

      const data = await response.json();
      
      // Handle successful registration
      console.log("Registration successful:", data);
      
      // Show success message
      alert("Registration successful! Please check your email for verification.");
      
      // Redirect to login page or dashboard
      router.push('/login');
      
    } catch (err: any) {
      console.error("Registration error:", err);
      
      // Handle specific error messages from backend
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = companyName && email && phoneNumber && password && confirmPassword && acceptTerms && password === confirmPassword;

  return (
    <div>
      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Company Name */}
        <div>
          <Input
            type="text"
            label="Company Name"
            variant="bordered"
            aria-label="Company Name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            classNames={{
              input: "bg-white",
              inputWrapper: "bg-white border-gray-300",
            }}
            isDisabled={isLoading}
            required
          />
        </div>

        {/* Upload Image */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Company Logo
          </label>
          <div className="relative">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isLoading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-gray-300 rounded-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          {uploadedImage && (
            <div className="flex items-center gap-2 mt-2">
              <p className="text-sm text-green-600">
                Selected: {uploadedImage.name}
              </p>
              <button
                type="button"
                onClick={() => setUploadedImage(null)}
                className="text-sm text-red-600 hover:text-red-800"
                disabled={isLoading}
              >
                Remove
              </button>
            </div>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Max size: 5MB. Formats: JPEG, PNG, GIF, WebP
          </p>
        </div>

        {/* Email Address */}
        <div>
          <Input
            type="email"
            label="Email Address"
            variant="bordered"
            aria-label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            classNames={{
              input: "bg-white",
              inputWrapper: "bg-white border-gray-300",
            }}
            isDisabled={isLoading}
            required
          />
        </div>

        {/* Phone Number */}
        <div>
          <Input
            type="tel"
            label="Phone Number"
            variant="bordered"
            aria-label="Phone Number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            classNames={{
              input: "bg-white",
              inputWrapper: "bg-white border-gray-300",
            }}
            isDisabled={isLoading}
            required
          />
        </div>

        {/* Password */}
        <div>
          <Input
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            label="Password"
            labelPlacement="inside"
            variant="bordered"
            endContent={
              <button
                className="focus:outline-none"
                type="button"
                onClick={togglePasswordVisibility}
                aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                disabled={isLoading}
              >
                {isPasswordVisible ? (
                  <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                ) : (
                  <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                )}
              </button>
            }
            type={isPasswordVisible ? "text" : "password"}
            classNames={{
              input: "bg-white",
              inputWrapper: "bg-white border-gray-300",
            }}
            isDisabled={isLoading}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Password must be at least 8 characters long
          </p>
        </div>

        {/* Confirm Password */}
        <div>
          <Input
            aria-label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            label="Confirm Password"
            labelPlacement="inside"
            variant="bordered"
            endContent={
              <button
                className="focus:outline-none"
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                aria-label={isConfirmPasswordVisible ? "Hide password" : "Show password"}
                disabled={isLoading}
              >
                {isConfirmPasswordVisible ? (
                  <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                ) : (
                  <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                )}
              </button>
            }
            type={isConfirmPasswordVisible ? "text" : "password"}
            classNames={{
              input: "bg-white",
              inputWrapper: "bg-white border-gray-300",
            }}
            isDisabled={isLoading}
            required
          />
          {password && confirmPassword && password !== confirmPassword && (
            <p className="text-red-500 text-sm mt-1">Passwords do not match</p>
          )}
        </div>

        {/* Terms and Conditions */}
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            By clicking on "Register" you are confirming you have read and understood the guidelines above.
          </p>
          
          <Checkbox
            isSelected={acceptTerms}
            onValueChange={setAcceptTerms}
            size="sm"
            isDisabled={isLoading}
          >
            <span className="text-sm">
              I accept the{" "}
              <Link href="#" size="sm" className="text-blue-600">
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link href="#" size="sm" className="text-blue-600">
                Privacy Policy
              </Link>
            </span>
          </Checkbox>
        </div>

        {/* Register Button */}
        <Button
          type="submit"
          color="primary"
          className="w-full bg-blue-600 hover:bg-blue-700"
          size="lg"
          isDisabled={!isFormValid || isLoading}
          isLoading={isLoading}
        >
          {isLoading ? "Registering..." : "Register"}
        </Button>
      </form>
    </div>
  );
}