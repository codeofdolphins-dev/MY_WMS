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
import InwardForm from "./InwardForm";

// Sample data
const productData = [
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    },
    {
      id: "0001",
      productName: "12 Horses Whiskey 180 ML",
      batchNumber: "XYZ",
      barCode: "12345678",
      unit: "12345678",
      transitDamage: "12345678",
      transitStorage: "12345678"
    }
  ];

const columns = [
  { name: "SI NO.", uid: "id" },
  { name: "PRODUCT NAME", uid: "productName" },
  { name: "BATCH NUMBER", uid: "batchNumber" },
  { name: "BAR CODE", uid: "barCode" },
  { name: "UNIT", uid: "unit" },
  { name: "TRANSIT DAMAGE", uid: "transitDamage" },
  { name: "TRANSIT STORAGE", uid: "transitStorage" },
  { name: "ACTION", uid: "actions" }
];

export default function Inword() {
  const [page, setPage] = React.useState(1);
  const [searchValue, setSearchValue] = React.useState("");
  const rowsPerPage = 10;

  // ✅ Correct useDisclosure
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const filteredItems = React.useMemo(() => {
    let filteredProducts = [...productData];

    if (searchValue) {
      filteredProducts = filteredProducts.filter((product) =>
        product.productName.toLowerCase().includes(searchValue.toLowerCase()) ||
        product.batchNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
        product.barCode.includes(searchValue)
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
          <h1 className="text-2xl font-bold">Product Inward</h1>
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
          <Button
            color="primary"
            startContent={<PlusIcon className="w-4 h-4" />}
            className="bg-blue-600"
            onPress={onOpen}  // ✅ Opens modal
          >
            Add Inward
          </Button>
        </div>
      </div>
    );
  }, [searchValue, onOpen]);

  const bottomContent = React.useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center bg-white rounded-sm">
        <span className="text-default-400 text-small">
          {`1 of ${pages}`}
        </span>
        <div className="flex items-center gap-2">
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
            color="primary"
            size="sm"
            className="bg-blue-600"
          >
            Next
          </Button>
        </div>
      </div>
    );
  }, [page, pages]);

  return (
    <div className="min-h-screen">
      <div className="rounded-lg">
        <Table
          aria-label="Product inward table"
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
              <TableRow key={`${item.id}-${Math.random()}`}>
                {(columnKey) => (
                  <TableCell>{renderCell(item, columnKey)}</TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ✅ Modal is wired correctly */}
      <InwardForm isOpen={isOpen} onOpenChange={onOpenChange} />
    </div>
  );
}
