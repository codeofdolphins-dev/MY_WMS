"use client";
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
  SelectItem,
  Textarea
} from "@heroui/react";

interface ProductFormProps {
  isOpen: boolean;
  onOpenChange: () => void;
}

export default function ProductForm({ isOpen, onOpenChange }: ProductFormProps) {
  // Form state
  const [formData, setFormData] = React.useState({
    itemName: "",
    hsnCode: "",
    barCode: "",
    itemCode: "",
    category: "",
    subCategory: "",
    brand: "",
    manufacture: "",
    description: "",
    itemMRP: "",
    landingCost: "",
    aed: "",
    status: "",
    packSize: "",
    brandOwner: "",
    liquorKind: "",
    distributor: "",
    measure: "",
    productPhoto: ""
  });

  // Sample dropdown options
  const categories = [
    { key: "electronics", label: "Electronics" },
    { key: "clothing", label: "Clothing" },
    { key: "food", label: "Food & Beverages" },
    { key: "books", label: "Books" }
  ];

  const subCategories = [
    { key: "mobiles", label: "Mobile Phones" },
    { key: "laptops", label: "Laptops" },
    { key: "mens", label: "Men's Clothing" },
    { key: "womens", label: "Women's Clothing" }
  ];

  const brands = [
    { key: "apple", label: "Apple" },
    { key: "samsung", label: "Samsung" },
    { key: "nike", label: "Nike" },
    { key: "adidas", label: "Adidas" }
  ];

  const statusOptions = [
    { key: "active", label: "Active" },
    { key: "inactive", label: "Inactive" }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Handle form submission here
    console.log("Product form data:", formData);
    onOpenChange();
    // Reset form
    setFormData({
      itemName: "",
      hsnCode: "",
      barCode: "",
      itemCode: "",
      category: "",
      subCategory: "",
      brand: "",
      manufacture: "",
      description: "",
      itemMRP: "",
      landingCost: "",
      aed: "",
      status: "",
      packSize: "",
      brandOwner: "",
      liquorKind: "",
      distributor: "",
      measure: "",
      productPhoto: ""
    });
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      size="4xl"
      classNames={{
        base: "bg-white max-h-[90vh]",
        wrapper: "overflow-y-auto",
        header: "border-b border-gray-200 sticky top-0 bg-white z-10",
        body: "py-6 overflow-y-auto",
        footer: "border-t border-gray-200 sticky bottom-0 bg-white z-10"
      }}
      scrollBehavior="inside"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex justify-between items-center text-xl font-semibold">
              Product Entry
            </ModalHeader>
            <ModalBody>
              <div className="grid grid-cols-2 gap-6">
                {/* Item Name */}
                <div>
                  <Input
                    label="Item Name *"
                    placeholder="Enter item name"
                    variant="underlined"
                    value={formData.itemName}
                    onValueChange={(value) => handleInputChange("itemName", value)}
                  />
                </div>

                {/* HSN Code */}
                <div>
                  <Input
                    label="HSN Code (number) *"
                    placeholder="Enter HSN code"
                    variant="underlined"
                    value={formData.hsnCode}
                    onValueChange={(value) => handleInputChange("hsnCode", value)}
                  />
                </div>

                {/* Bar Code */}
                <div>
                  <Input
                    label="Bar Code (number) *"
                    placeholder="Enter bar code"
                    variant="underlined"
                    value={formData.barCode}
                    onValueChange={(value) => handleInputChange("barCode", value)}
                  />
                </div>

                {/* Item Code */}
                <div>
                  <Input
                    label="Item Code"
                    placeholder="Enter item code"
                    variant="underlined"
                    value={formData.itemCode}
                    onValueChange={(value) => handleInputChange("itemCode", value)}
                  />
                </div>

                {/* Category Dropdown */}
                <div>
                  <Select
                    label="Category"
                    placeholder="Select Category"
                    variant="underlined"
                    selectedKeys={formData.category ? [formData.category] : []}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string;
                      handleInputChange("category", selected || "");
                    }}
                  >
                    {categories.map((category) => (
                      <SelectItem key={category.key}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </Select>
                </div>

                {/* Sub Category Dropdown */}
                <div>
                  <Select
                    label="Sub Category"
                    placeholder="Select Sub Category"
                    variant="underlined"
                    selectedKeys={formData.subCategory ? [formData.subCategory] : []}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string;
                      handleInputChange("subCategory", selected || "");
                    }}
                  >
                    {subCategories.map((subCategory) => (
                      <SelectItem key={subCategory.key}>
                        {subCategory.label}
                      </SelectItem>
                    ))}
                  </Select>
                </div>

                {/* Brand Dropdown */}
                <div>
                  <Select
                    label="Brand"
                    placeholder="Select Brand"
                    variant="underlined"
                    selectedKeys={formData.brand ? [formData.brand] : []}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string;
                      handleInputChange("brand", selected || "");
                    }}
                  >
                    {brands.map((brand) => (
                      <SelectItem key={brand.key}>
                        {brand.label}
                      </SelectItem>
                    ))}
                  </Select>
                </div>

                {/* Manufacture */}
                <div>
                  <Input
                    label="Manufacture"
                    placeholder="Enter manufacture"
                    variant="underlined"
                    value={formData.manufacture}
                    onValueChange={(value) => handleInputChange("manufacture", value)}
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <Textarea
                    label="Description"
                    placeholder="Enter description"
                    variant="underlined"
                    value={formData.description}
                    onValueChange={(value) => handleInputChange("description", value)}
                  />
                </div>

                {/* Item MRP */}
                <div>
                  <Input
                    label="Item MRP"
                    placeholder="Enter item MRP"
                    variant="underlined"
                    value={formData.itemMRP}
                    onValueChange={(value) => handleInputChange("itemMRP", value)}
                  />
                </div>

                {/* Landing Cost */}
                <div>
                  <Input
                    label="Landing Cost (number)"
                    placeholder="Enter landing cost"
                    variant="underlined"
                    value={formData.landingCost}
                    onValueChange={(value) => handleInputChange("landingCost", value)}
                  />
                </div>

                {/* AED */}
                <div>
                  <Input
                    label="AED"
                    placeholder="Enter AED"
                    variant="underlined"
                    value={formData.aed}
                    onValueChange={(value) => handleInputChange("aed", value)}
                  />
                </div>

                {/* Status Dropdown */}
                <div>
                  <Select
                    label="Status"
                    placeholder="Select Status"
                    variant="underlined"
                    selectedKeys={formData.status ? [formData.status] : []}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string;
                      handleInputChange("status", selected || "");
                    }}
                  >
                    {statusOptions.map((status) => (
                      <SelectItem key={status.key}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </Select>
                </div>

                {/* Pack Size */}
                <div>
                  <Input
                    label="Pack Size"
                    placeholder="Enter pack size"
                    variant="underlined"
                    value={formData.packSize}
                    onValueChange={(value) => handleInputChange("packSize", value)}
                  />
                </div>

                {/* Brand Owner */}
                <div>
                  <Input
                    label="Brand Owner"
                    placeholder="Enter brand owner"
                    variant="underlined"
                    value={formData.brandOwner}
                    onValueChange={(value) => handleInputChange("brandOwner", value)}
                  />
                </div>

                {/* Liquor Kind */}
                <div>
                  <Input
                    label="Liquor Kind"
                    placeholder="Enter liquor kind"
                    variant="underlined"
                    value={formData.liquorKind}
                    onValueChange={(value) => handleInputChange("liquorKind", value)}
                  />
                </div>

                {/* Distributor */}
                <div>
                  <Input
                    label="Distributor"
                    placeholder="Enter distributor"
                    variant="underlined"
                    value={formData.distributor}
                    onValueChange={(value) => handleInputChange("distributor", value)}
                  />
                </div>

                {/* Measure */}
                <div>
                  <Input
                    label="Measure"
                    placeholder="Enter measure"
                    variant="underlined"
                    value={formData.measure}
                    onValueChange={(value) => handleInputChange("measure", value)}
                  />
                </div>

                {/* Product Photo */}
                <div>
                  <div className="flex flex-col">
                    <label className="text-sm text-gray-500">Product Photo</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Button
                        variant="bordered"
                        className="border-gray-300"
                        onPress={() => document.getElementById('productPhoto')?.click()}
                      >
                        Choose File
                      </Button>
                      <span className="text-sm text-gray-400">
                        {formData.productPhoto || "No file chosen"}
                      </span>
                      <input
                        id="productPhoto"
                        type="file"
                        className="hidden"
                        onChange={(e) => handleInputChange("productPhoto", e.target.files?.[0]?.name || "")}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-end">
              <Button
                color="primary"
                className="bg-blue-600 px-8 py-2 text-white font-medium"
                onPress={handleSubmit}
              >
                Submit
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}