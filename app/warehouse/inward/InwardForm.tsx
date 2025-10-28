import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Autocomplete,
  AutocompleteItem
} from "@heroui/react";
import { Search, Calendar } from "lucide-react";

// Brand options for dropdown
const brandOptions = [
  { key: "12-horses", label: "12 Horses" },
  { key: "royal-stag", label: "Royal Stag" },
  { key: "mcDowell", label: "McDowell's" },
  { key: "officers-choice", label: "Officer's Choice" },
  { key: "imperial-blue", label: "Imperial Blue" }
];

interface InwardFormProps {
  isOpen: boolean;
  onOpenChange: () => void;
}

export default function InwardForm({ isOpen, onOpenChange }: InwardFormProps) {
  // Form state
  const [formData, setFormData] = React.useState({
    barcode: "",
    batchNumber: "",
    quantity: "",
    brand: "",
    damageQuantity: "",
    storageQuantity: "",
    expiryDate: ""
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Handle form submission here
    console.log("Form data:", formData);
    onOpenChange();
    // Reset form
    setFormData({
      barcode: "",
      batchNumber: "",
      quantity: "",
      brand: "",
      damageQuantity: "",
      storageQuantity: "",
      expiryDate: ""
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
              ADD NEW INWARD
            </ModalHeader>
            <ModalBody>
              <div className="grid grid-cols-2 gap-6">
                {/* Barcode */}
                <div>
                  <Input
                    label="Barcode"
                    placeholder="99999999999"
                    variant="underlined"
                    value={formData.barcode}
                    onValueChange={(value) => handleInputChange("barcode", value)}
                    startContent={
                      <div className="flex items-center">
                        <div className="text-blue-500 text-sm mr-2">||||</div>
                      </div>
                    }
                    endContent={
                      <Search className="w-4 h-4 text-blue-500 cursor-pointer" />
                    }
                  />
                </div>

                {/* Batch Number */}
                <div>
                  <Input
                    label="Batch Number"
                    placeholder="99999999999"
                    variant="underlined"
                    value={formData.batchNumber}
                    onValueChange={(value) => handleInputChange("batchNumber", value)}
                  />
                </div>

                {/* Enter Quantity */}
                <div>
                  <Input
                    label="Enter Quantity"
                    placeholder="999999999999"
                    variant="underlined"
                    value={formData.quantity}
                    onValueChange={(value) => handleInputChange("quantity", value)}
                  />
                </div>

                {/* Brand - Now Searchable */}
                <div>
                  <Autocomplete
                    label="Brand"
                    placeholder="Search or select brand"
                    variant="underlined"
                    selectedKey={formData.brand}
                    onSelectionChange={(key) => {
                      handleInputChange("brand", key as string || "");
                    }}
                  >
                    {brandOptions.map((brand) => (
                      <AutocompleteItem key={brand.key}>
                        {brand.label}
                      </AutocompleteItem>
                    ))}
                  </Autocomplete>
                </div>

                {/* Enter Damage Quantity */}
                <div>
                  <Input
                    label="Enter Damage Quantity"
                    placeholder="999999999999"
                    variant="underlined"
                    value={formData.damageQuantity}
                    onValueChange={(value) => handleInputChange("damageQuantity", value)}
                  />
                </div>

                {/* Enter Storage Quantity */}
                <div>
                  <Input
                    label="Enter Storage Quantity"
                    placeholder="999999999999"
                    variant="underlined"
                    value={formData.storageQuantity}
                    onValueChange={(value) => handleInputChange("storageQuantity", value)}
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <Input
                    label="Expiry Date"
                    placeholder="dd-mm-yyyy"
                    variant="underlined"
                    value={formData.expiryDate}
                    onValueChange={(value) => handleInputChange("expiryDate", value)}
                    endContent={
                      <Calendar className="w-4 h-4 text-gray-400 cursor-pointer" />
                    }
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
                ADD ITEM
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}