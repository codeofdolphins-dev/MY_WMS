import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Select,
  SelectItem
} from "@heroui/react";

// Vehicle type options for dropdown
const vehicleTypes = [
  { key: "truck", label: "Truck" },
  { key: "van", label: "Van" },
  { key: "car", label: "Car" },
  { key: "bus", label: "Bus" },
  { key: "motorcycle", label: "Motorcycle" },
  { key: "suv", label: "SUV" },
  { key: "minivan", label: "Minivan" },
  { key: "pickup", label: "Pickup Truck" }
];

interface VehicleFormProps {
  isOpen: boolean;
  onOpenChange: () => void;
}

export default function VehicleForm({ isOpen, onOpenChange }: VehicleFormProps) {
  // Form state
  const [formData, setFormData] = React.useState({
    vehicleNumber: "",
    rcNumber: "",
    chassisNumber: "",
    engineNumber: "",
    vehicleType: ""
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Handle form submission here
    console.log("Vehicle data:", formData);
    onOpenChange();
    // Reset form
    setFormData({
      vehicleNumber: "",
      rcNumber: "",
      chassisNumber: "",
      engineNumber: "",
      vehicleType: ""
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
              ADD VEHICLE
            </ModalHeader>
            <ModalBody>
              <div className="grid grid-cols-2 gap-6">
                {/* Vehicle Number */}
                <div>
                  <Input
                    label="Vehicle Number"
                    placeholder="KL07AB1234"
                    variant="underlined"
                    value={formData.vehicleNumber}
                    onValueChange={(value) => handleInputChange("vehicleNumber", value)}
                  />
                </div>

                {/* RC Number */}
                <div>
                  <Input
                    label="RC Number"
                    placeholder="KL12345678901234"
                    variant="underlined"
                    value={formData.rcNumber}
                    onValueChange={(value) => handleInputChange("rcNumber", value)}
                  />
                </div>

                {/* Chassis Number */}
                <div>
                  <Input
                    label="Chassis Number"
                    placeholder="MAJ3P2E30CL000001"
                    variant="underlined"
                    value={formData.chassisNumber}
                    onValueChange={(value) => handleInputChange("chassisNumber", value)}
                  />
                </div>

                {/* Engine Number */}
                <div>
                  <Input
                    label="Engine Number"
                    placeholder="D13A200001"
                    variant="underlined"
                    value={formData.engineNumber}
                    onValueChange={(value) => handleInputChange("engineNumber", value)}
                  />
                </div>

                {/* Vehicle Type */}
                <div className="col-span-2">
                  <Select
                    label="Vehicle Type"
                    placeholder="Select Vehicle Type"
                    variant="underlined"
                    selectedKeys={formData.vehicleType ? [formData.vehicleType] : []}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string;
                      handleInputChange("vehicleType", selected || "");
                    }}
                  >
                    {vehicleTypes.map((type) => (
                      <SelectItem key={type.key}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </Select>
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-end">
              <Button
                color="primary"
                className="bg-blue-600 px-8 py-2 text-white font-medium"
                onPress={handleSubmit}
              >
                SUBMIT
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}