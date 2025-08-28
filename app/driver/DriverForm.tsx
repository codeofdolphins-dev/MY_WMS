"use client";
import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input
} from "@heroui/react";

interface DriverFormProps {
  isOpen: boolean;
  onOpenChange: () => void;
}

export default function DriverForm({ isOpen, onOpenChange }: DriverFormProps) {
  // Form state
  const [formData, setFormData] = React.useState({
    driverName: "",
    licenseNo: "",
    contactNumber: "",
    address: ""
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Handle form submission here
    console.log("Driver form data:", formData);
    onOpenChange();
    // Reset form
    setFormData({
      driverName: "",
      licenseNo: "",
      contactNumber: "",
      address: ""
    });
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      size="2xl"
      classNames={{
        base: "bg-white",
        header: "border-b border-gray-200",
        body: "py-6",
        footer: "border-t border-gray-200"
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex justify-between items-center text-xl font-semibold">
              ADD NEW DRIVER
            </ModalHeader>
            <ModalBody>
              <div className="grid grid-cols-2 gap-6">
                {/* Driver Name */}
                <div>
                  <Input
                    label="Driver Name"
                    placeholder="Enter driver name"
                    variant="underlined"
                    value={formData.driverName}
                    onValueChange={(value) => handleInputChange("driverName", value)}
                  />
                </div>

                {/* License Number */}
                <div>
                  <Input
                    label="License No"
                    placeholder="Enter license number"
                    variant="underlined"
                    value={formData.licenseNo}
                    onValueChange={(value) => handleInputChange("licenseNo", value)}
                  />
                </div>

                {/* Contact Number */}
                <div>
                  <Input
                    label="Contact Number"
                    placeholder="Enter contact number"
                    variant="underlined"
                    value={formData.contactNumber}
                    onValueChange={(value) => handleInputChange("contactNumber", value)}
                  />
                </div>

                {/* Address */}
                <div>
                  <Input
                    label="Address"
                    placeholder="Enter address"
                    variant="underlined"
                    value={formData.address}
                    onValueChange={(value) => handleInputChange("address", value)}
                  />
                </div>
                
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-end">
              <Button
                color="primary"
                className="bg-blue-600 px-8 py-2 text-white font-medium"
                onPress={handleSubmit}
              >
                ADD DRIVER
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}