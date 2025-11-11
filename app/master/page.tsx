"use client";

import { useRouter } from "next/navigation";
import { Card, CardBody } from "@heroui/card";
import { FolderTree, Package, FileText, Tag, Warehouse, Users } from "lucide-react";

export default function MasterPage() {
    const router = useRouter();

    const masterItems = [
        {
            title: "Category",
            description: "Manage product categories and subcategories",
            icon: FolderTree,
            path: "/master/category/browse",
            color: "bg-blue-500",
            hoverColor: "hover:bg-blue-600",
        },
        {
            title: "Product",
            description: "Manage products and inventory",
            icon: Package,
            path: "/master/product/browse",
            color: "bg-green-500",
            hoverColor: "hover:bg-green-600",
        },
        {
            title: "HSN",
            description: "Manage HSN codes and tax details",
            icon: FileText,
            path: "/master/hsn/browse",
            color: "bg-purple-500",
            hoverColor: "hover:bg-purple-600",
        },
        {
            title: "Brand",
            description: "Manage product brands and manufacturers",
            icon: Tag,
            path: "/master/brand/browse",
            color: "bg-orange-500",
            hoverColor: "hover:bg-orange-600",
        },
        {
            title: "Warehouse",
            description: "Manage warehouses and storage locations",
            icon: Warehouse,
            path: "/master/warehouse/browse",
            color: "bg-teal-500",
            hoverColor: "hover:bg-teal-600",
        },
        {
            title: "Vendor",
            description: "Manage product vendors and suppliers",
            icon: Users,
            path: "/master/vendor/browse",
            color: "bg-pink-500",
            hoverColor: "hover:bg-pink-600",
        },
    ];

    const handleCardClick = (path: string) => {
        router.push(path);
    };

    return (
        <div className="mx-auto px-4 py-8 w-full">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Master Data</h1>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {masterItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Card
                            key={item.title}
                            isPressable
                            onPress={() => handleCardClick(item.path)}
                            className="hover:shadow-lg transition-shadow duration-200"
                        >
                            <CardBody className="p-6">
                                <div className="flex flex-col items-center text-center space-y-4">
                                    <div
                                        className={`${item.color} ${item.hoverColor} p-4 rounded-full transition-colors duration-200`}
                                    >
                                        <Icon className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
