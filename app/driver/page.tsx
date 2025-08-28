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
import DriverForm from "./DriverForm";

// Sample data based on the image
const driverData = [
    {
        id: "1",
        driverName: "abc",
        licenseNo: "342",
        contactNo: "8616516516",
        address: "312312"
    },
    {
        id: "2",
        driverName: "John Doe",
        licenseNo: "DL123456",
        contactNo: "9876543210",
        address: "123 Main Street, City"
    },
    {
        id: "3",
        driverName: "Jane Smith",
        licenseNo: "DL789012",
        contactNo: "8765432109",
        address: "456 Oak Avenue, Town"
    },
    {
        id: "4",
        driverName: "Mike Johnson",
        licenseNo: "DL345678",
        contactNo: "7654321098",
        address: "789 Pine Road, Village"
    },
    {
        id: "5",
        driverName: "Sarah Wilson",
        licenseNo: "DL901234",
        contactNo: "6543210987",
        address: "321 Elm Street, County"
    },
    {
        id: "6",
        driverName: "David Brown",
        licenseNo: "DL567890",
        contactNo: "5432109876",
        address: "654 Maple Drive, State"
    },
    {
        id: "7",
        driverName: "Emily Davis",
        licenseNo: "DL234567",
        contactNo: "4321098765",
        address: "987 Cedar Lane, District"
    },
    {
        id: "8",
        driverName: "Robert Miller",
        licenseNo: "DL890123",
        contactNo: "3210987654",
        address: "147 Birch Court, Region"
    },
    {
        id: "9",
        driverName: "Lisa Garcia",
        licenseNo: "DL456789",
        contactNo: "2109876543",
        address: "258 Spruce Way, Area"
    },
    {
        id: "10",
        driverName: "James Martinez",
        licenseNo: "DL012345",
        contactNo: "1098765432",
        address: "369 Willow Path, Zone"
    }
];

const columns = [
    { name: "SRL NO.", uid: "id" },
    { name: "DRIVER NAME", uid: "driverName" },
    { name: "LICENSE NO.", uid: "licenseNo" },
    { name: "CONTACT NO.", uid: "contactNo" },
    { name: "ADDRESS", uid: "address" },
    { name: "ACTIONS", uid: "actions" }
];

export default function Driver() {
    const [page, setPage] = React.useState(1);
    const [searchValue, setSearchValue] = React.useState("");
    const rowsPerPage = 10;

    // Modal controls
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const filteredItems = React.useMemo(() => {
        let filteredDrivers = [...driverData];

        if (searchValue) {
            filteredDrivers = filteredDrivers.filter((driver) =>
                driver.driverName.toLowerCase().includes(searchValue.toLowerCase()) ||
                driver.licenseNo.toLowerCase().includes(searchValue.toLowerCase()) ||
                driver.contactNo.includes(searchValue) ||
                driver.address.toLowerCase().includes(searchValue.toLowerCase())
            );
        }
        return filteredDrivers;
    }, [searchValue]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage);

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems]);

    const renderCell = React.useCallback((driver: any, columnKey: React.Key) => {
        const cellValue = driver[columnKey as keyof typeof driver];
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
                    <h1 className="text-2xl font-bold text-gray-800">Driver List</h1>
                    <div className="flex gap-4 items-center">
                        {/* Export Buttons */}
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="bordered"
                                className="border-gray-300 text-gray-600"
                            >
                                Copy
                            </Button>
                            <Button
                                size="sm"
                                variant="bordered"
                                className="border-gray-300 text-gray-600"
                            >
                                CSV
                            </Button>
                            <Button
                                size="sm"
                                variant="bordered"
                                className="border-gray-300 text-gray-600"
                            >
                                Excel
                            </Button>
                            <Button
                                size="sm"
                                variant="bordered"
                                className="border-gray-300 text-gray-600"
                            >
                                PDF
                            </Button>
                            <Button
                                size="sm"
                                variant="bordered"
                                className="border-gray-300 text-gray-600"
                            >
                                Print
                            </Button>
                        </div>

                        {/* Search */}
                        <Input
                            isClearable
                            className="w-full sm:max-w-[300px] rounded-md"
                            placeholder="Search..."
                            startContent={<SearchIcon className="w-4 h-4" />}
                            value={searchValue}
                            onClear={() => setSearchValue("")}
                            onValueChange={setSearchValue}
                            classNames={{
                                base: "bg-white",
                                mainWrapper: "bg-white rounded-lg",
                                input: "bg-white rounded-lg",
                                inputWrapper: "bg-white border border-gray-300 data-[hover=true]:border-gray-400 rounded-lg"
                            }}
                        />

                        {/* Add Driver Button */}
                        <Button
                            color="primary"
                            startContent={<PlusIcon className="w-4 h-4" />}
                            className="bg-cyan-500 hover:bg-cyan-600 text-white px-10"
                            onPress={onOpen}
                        >
                            Add Driver
                        </Button>
                    </div>
                </div>
            </div>
        );
    }, [searchValue, onOpen]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="py-4 px-4 flex justify-between items-center bg-white">
                <span className="text-gray-600 text-sm">
                    Showing {items.length > 0 ? (page - 1) * rowsPerPage + 1 : 0} to {Math.min(page * rowsPerPage, filteredItems.length)} of {filteredItems.length} entries
                </span>
                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        variant="bordered"
                        className="border-gray-300 text-gray-600"
                        isDisabled={page === 1}
                        onPress={() => setPage(page - 1)}
                    >
                        Previous
                    </Button>
                    <Pagination
                        isCompact
                        showControls={false}
                        showShadow
                        color="primary"
                        page={page}
                        total={pages}
                        onChange={setPage}
                        classNames={{
                            item: "bg-white border border-gray-300",
                            cursor: "bg-blue-600 text-white"
                        }}
                    />
                    <Button
                        size="sm"
                        variant="bordered"
                        className="border-gray-300 text-gray-600"
                        isDisabled={page === pages}
                        onPress={() => setPage(page + 1)}
                    >
                        Next
                    </Button>
                </div>
            </div>
        );
    }, [page, pages, items.length, filteredItems.length]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="bg-white rounded-lg shadow-sm">
                <Table
                    aria-label="Driver list table"
                    isHeaderSticky
                    bottomContent={bottomContent}
                    bottomContentPlacement="outside"
                    classNames={{
                        wrapper: "max-h-[420px] shadow-none",
                        table: "min-h-[350px]",
                    }}
                    topContent={topContent}
                    topContentPlacement="outside"
                >
                    <TableHeader columns={columns}>
                        {(column) => (
                            <TableColumn
                                key={column.uid}
                                align={column.uid === "actions" ? "center" : "start"}
                                className="bg-gray-100 text-gray-700 font-semibold text-sm border-b-1 border-gray-200"
                            >
                                {column.name}
                            </TableColumn>
                        )}
                    </TableHeader>
                    <TableBody items={items} emptyContent="No drivers found">
                        {(item) => (
                            <TableRow
                                key={item.id}
                                className="hover:bg-gray-50 border-b-1 border-gray-100"
                            >
                                {(columnKey) => (
                                    <TableCell className="py-3 text-gray-700">
                                        {renderCell(item, columnKey)}
                                    </TableCell>
                                )}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Driver Form Modal */}
            <DriverForm isOpen={isOpen} onOpenChange={onOpenChange} />
        </div>
    );
}