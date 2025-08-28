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
  useDisclosure,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Select,
  SelectItem
} from "@heroui/react";
import { SearchIcon, EditIcon, DeleteIcon, PlusIcon } from "lucide-react";
import VehicleForm from "./VehicleForm";

// Sample vehicle data
const vehicleData = [
  {
    id: 1,
    vehicleNumber: "KL07AB1234",
    rcNumber: "KL12345678901234",
    chassisNumber: "MAJ3P2E30CL000001",
    engineNumber: "D13A200001",
    vehicleType: "Truck"
  },
  {
    id: 2,
    vehicleNumber: "KL07CD5678",
    rcNumber: "KL56789012345678",
    chassisNumber: "MAJ3P2E30CL000002",
    engineNumber: "D13A200002",
    vehicleType: "Van"
  },
  {
    id: 3,
    vehicleNumber: "KL07EF9012",
    rcNumber: "KL90123456789012",
    chassisNumber: "MAJ3P2E30CL000003",
    engineNumber: "D13A200003",
    vehicleType: "Car"
  },
  {
    id: 4,
    vehicleNumber: "KL07GH3456",
    rcNumber: "KL34567890123456",
    chassisNumber: "MAJ3P2E30CL000004",
    engineNumber: "D13A200004",
    vehicleType: "Bus"
  }
];

const columns = [
  { name: "SL.no", uid: "id" },
  { name: "Vehicle Number", uid: "vehicleNumber" },
  { name: "RC Number", uid: "rcNumber" },
  { name: "Chassis Number", uid: "chassisNumber" },
  { name: "Engine Number", uid: "engineNumber" },
  { name: "Vehicle Type", uid: "vehicleType" },
  { name: "Action", uid: "actions" }
];

const vehicleTypes = [
  { key: "truck", label: "Truck" },
  { key: "van", label: "Van" },
  { key: "car", label: "Car" },
  { key: "bus", label: "Bus" },
  { key: "motorcycle", label: "Motorcycle" }
];

interface VehicleFormProps {
  isOpen: boolean;
  onOpenChange: () => void;
}

export default function Vehicles() {
  const [page, setPage] = React.useState(1);
  const [searchValue, setSearchValue] = React.useState("");
  const rowsPerPage = 10;
  
  // Modal control
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const filteredItems = React.useMemo(() => {
    let filteredVehicles = [...vehicleData];

    if (searchValue) {
      filteredVehicles = filteredVehicles.filter((vehicle) =>
        vehicle.vehicleNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
        vehicle.rcNumber.includes(searchValue) ||
        vehicle.chassisNumber.includes(searchValue)
      );
    }
    return filteredVehicles;
  }, [searchValue]);

  const pages = Math.ceil(filteredItems.length / rowsPerPage);

  const items = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredItems.slice(start, end);
  }, [page, filteredItems]);

  const renderCell = React.useCallback((vehicle: any, columnKey: React.Key) => {
    const cellValue = vehicle[columnKey as keyof typeof vehicle];
    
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
          <h1 className="text-2xl font-bold">Vehicle List</h1>
          <Button
            color="primary"
            startContent={<PlusIcon className="w-4 h-4" />}
            className="bg-blue-600"
            onPress={onOpen}
          >
            Add Vehicle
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
          aria-label="Vehicles table"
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

      {/* Vehicle Form Modal */}
      <VehicleForm isOpen={isOpen} onOpenChange={onOpenChange} />
    </div>
  );
}