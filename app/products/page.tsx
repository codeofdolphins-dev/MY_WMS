"use client";
import React from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Input,
  Pagination,
  useDisclosure
} from "@heroui/react";
import { SearchIcon, EditIcon, DeleteIcon, PlusIcon } from "lucide-react";
import ProductForm from "./ProductForm";

// Sample data based on the image
const productData = [
  {
    id: 1,
    name: "asdfas",
    item: "333333322",
    category: "",
    subCategory: "",
    brand: "",
    mrp: "0.00",
    barcode: "32I4312",
    lcost: "0.00",
    aed: "0.00",
    hsn: ""
  },
  {
    id: 2,
    name: "soap",
    item: "1111123",
    category: "",
    subCategory: "",
    brand: "",
    mrp: "0.00",
    barcode: "11111",
    lcost: "0.00",
    aed: "0.00",
    hsn: ""
  },
  {
    id: 3,
    name: "Sunflower",
    item: "12345678",
    category: "",
    subCategory: "",
    brand: "",
    mrp: "0.00",
    barcode: "12345678",
    lcost: "0.00",
    aed: "0.00",
    hsn: ""
  },
  {
    id: 4,
    name: "Dry Fruit",
    item: "87653421",
    category: "",
    subCategory: "",
    brand: "",
    mrp: "15800.00",
    barcode: "8765432321",
    lcost: "0.00",
    aed: "0.00",
    hsn: ""
  }
];

const columns = [
  { name: "SL.no", uid: "id" },
  { name: "Name", uid: "name" },
  { name: "Item", uid: "item" },
  { name: "Category", uid: "category" },
  { name: "Sub Category", uid: "subCategory" },
  { name: "Brand", uid: "brand" },
  { name: "MRP", uid: "mrp" },
  { name: "Barcode", uid: "barcode" },
  { name: "L.Cost AED", uid: "lcost" },
  { name: "Action", uid: "actions" },
  { name: "HSN", uid: "hsn" }
];

export default function Products() {
  const [page, setPage] = React.useState(1);
  const [searchValue, setSearchValue] = React.useState("");
  const rowsPerPage = 10;
  
  // Modal control
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const filteredItems = React.useMemo(() => {
    let filteredProducts = [...productData];

    if (searchValue) {
      filteredProducts = filteredProducts.filter((product) =>
        product.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        product.barcode.includes(searchValue) ||
        product.item.includes(searchValue)
      );
    }
    return filteredProducts;
  }, [searchValue]);

  const pages = Math.ceil(filteredItems.length / rowsPerPage);

  const items = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredItems.slice(start, end);
  }, [page, filteredItems]);

  const renderCell = React.useCallback((product: any, columnKey: React.Key) => {
    const cellValue = product[columnKey as keyof typeof product];
    
    switch (columnKey) {
      case "actions":
        return (
          <div className="relative flex items-center gap-2">
            <Button
              isIconOnly
              size="sm"
              variant="light"
              className="text-blue-600"
              aria-label="Edit"
            >
              <EditIcon className="w-4 h-4" />
            </Button>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              className="text-red-600"
              aria-label="Delete"
            >
              <DeleteIcon className="w-4 h-4" />
            </Button>
          </div>
        );
      default:
        return cellValue;
    }
  }, []);

  const topContent = React.useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex justify-between items-center p-5 pb-0">
          <h1 className="text-2xl font-bold">Product List</h1>
          <Button
            color="primary"
            startContent={<PlusIcon className="w-4 h-4" />}
            className="bg-blue-600"
            onPress={onOpen}
          >
            Add Product
          </Button>
        </div>
        
        {/* Search and Export Buttons */}
        <div className="flex justify-between items-center p-5 pt-0">
          <div className="flex gap-2">
            <Button variant="bordered" className="border-gray-300">
              Copy
            </Button>
            <Button variant="bordered" className="border-gray-300">
              CSV
            </Button>
            <Button variant="bordered" className="border-gray-300">
              Excel
            </Button>
            <Button variant="bordered" className="border-gray-300">
              PDF
            </Button>
            <Button variant="bordered" className="border-gray-300">
              Print
            </Button>
          </div>
          
          <Input
            isClearable
            className="w-full sm:max-w-[44%] rounded-md"
            placeholder="Search..."
            startContent={<SearchIcon className="w-4 h-4" />}
            value={searchValue}
            onClear={() => setSearchValue("")}
            onValueChange={setSearchValue}
            classNames={{
              base: "bg-white",
              mainWrapper: "bg-white rounded-lg",
              input: "bg-white rounded-lg",
              inputWrapper: "bg-white border border-black data-[hover=true]:border-gray-700 rounded-lg"
            }}
          />
        </div>
      </div>
    );
  }, [searchValue, onOpen]);

  const bottomContent = React.useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center bg-white rounded-sm">
        <span className="text-default-400 text-small">
          {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(page * rowsPerPage, filteredItems.length)} of ${filteredItems.length} entries`}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="bordered"
            size="sm"
            onPress={() => setPage(page - 1)}
            isDisabled={page === 1}
          >
            Previous
          </Button>
          <Pagination
            isCompact
            showControls
            showShadow
            color="primary"
            page={page}
            total={pages}
            onChange={setPage}
          />
          <Button
            variant="bordered"
            size="sm"
            onPress={() => setPage(page + 1)}
            isDisabled={page === pages}
          >
            Next
          </Button>
        </div>
      </div>
    );
  }, [page, pages, filteredItems.length]);

  return (
    <div className="min-h-screen p-4">
      <div className="rounded-lg bg-white shadow">
        <Table
          aria-label="Products table"
          isHeaderSticky
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          classNames={{
            wrapper: "max-h-[450px]",
          }}
          topContent={topContent}
          topContentPlacement="outside"
        >
          <TableHeader columns={columns}>
            {(column) => (
              <TableColumn
                key={column.uid}
                align={column.uid === "actions" ? "center" : "start"}
                className="bg-gray-50 text-gray-700 font-medium"
              >
                {column.name}
              </TableColumn>
            )}
          </TableHeader>
          <TableBody items={items}>
            {(item) => (
              <TableRow key={item.id}>
                {(columnKey) => (
                  <TableCell>{renderCell(item, columnKey)}</TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Product Form Modal */}
      <ProductForm isOpen={isOpen} onOpenChange={onOpenChange} />
    </div>
  );
}