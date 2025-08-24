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

export default function Registration() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const togglePasswordVisibility = () => setIsPasswordVisible(!isPasswordVisible);
  const toggleConfirmPasswordVisibility = () => setIsConfirmPasswordVisible(!isConfirmPasswordVisible);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedImage(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Registration logic
    if (companyName && email && phoneNumber && password && confirmPassword && acceptTerms) {
      if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
      }
      
      // Store registration data
      const registrationData = {
        companyName,
        email,
        phoneNumber,
        timestamp: new Date().toISOString(),
        hasImage: !!uploadedImage
      };
      
      localStorage.setItem('wms_registration', JSON.stringify(registrationData));
      
      // Handle successful registration
      alert("Registration successful!");
      console.log("Registration data:", registrationData);
    }
  };

  const isFormValid = companyName && email && phoneNumber && password && confirmPassword && acceptTerms && password === confirmPassword;

  return (
    <div>
        <form className="space-y-6" onSubmit={handleSubmit}>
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
              required
            />
          </div>

          {/* Upload Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image
            </label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-gray-300 rounded-lg p-2"
              />
            </div>
            {uploadedImage && (
              <p className="text-sm text-green-600 mt-1">
                Selected: {uploadedImage.name}
              </p>
            )}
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
              required
            />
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
              required
            />
            {password && confirmPassword && password !== confirmPassword && (
              <p className="text-red-500 text-sm mt-1">Passwords do not match</p>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              By clicking on "ACCEPT & CONTINUE" you are confirming you have read and understood the guidelines above.
            </p>
            
            <Checkbox
              isSelected={acceptTerms}
              onValueChange={setAcceptTerms}
              size="sm"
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
            isDisabled={!isFormValid}
          >
            Register
          </Button>
        </form>
    </div>
  );
}