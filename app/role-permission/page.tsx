"use client";

import React, { useState } from 'react';
import { Switch } from "@heroui/switch";

interface Permission {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
}

interface RolePermissions {
    Vehicle: Permission;
    Warehouse: Permission;
    Permission: Permission;
}

export default function RolePermission() {
    const [permissions, setPermissions] = useState<RolePermissions>({
        Vehicle: {
            create: false,
            read: false,
            update: false,
            delete: false,
        },
        Warehouse: {
            create: false,
            read: false,
            update: false,
            delete: false,
        },
        Permission: {
            create: false,
            read: false,
            update: false,
            delete: false,
        },
    });

    const handlePermissionChange = (
        module: keyof RolePermissions,
        permission: keyof Permission,
        value: boolean
    ) => {
        setPermissions(prev => ({
            ...prev,
            [module]: {
                ...prev[module],
                [permission]: value,
            },
        }));
    };

    const handleSave = () => {
        console.log('Saving permissions:', permissions);
        // Handle save logic here
    };

    const renderPermissionCard = (moduleName: keyof RolePermissions) => {
        const modulePermissions = permissions[moduleName];

        return (
            <div key={moduleName} className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800 mb-6">{moduleName}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Create</span>
                        <Switch
                            size="md"
                            isSelected={modulePermissions.create}
                            onValueChange={(value) => handlePermissionChange(moduleName, 'create', value)}
                            classNames={{
                                wrapper: "group-data-[selected=true]:bg-blue-600",
                            }}
                        />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Read</span>
                        <Switch
                            size="md"
                            isSelected={modulePermissions.read}
                            onValueChange={(value) => handlePermissionChange(moduleName, 'read', value)}
                            classNames={{
                                wrapper: "group-data-[selected=true]:bg-blue-600",
                            }}
                        />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Update</span>
                        <Switch
                            size="md"
                            isSelected={modulePermissions.update}
                            onValueChange={(value) => handlePermissionChange(moduleName, 'update', value)}
                            classNames={{
                                wrapper: "group-data-[selected=true]:bg-blue-600",
                            }}
                        />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Delete</span>
                        <Switch
                            size="md"
                            isSelected={modulePermissions.delete}
                            onValueChange={(value) => handlePermissionChange(moduleName, 'delete', value)}
                            classNames={{
                                wrapper: "group-data-[selected=true]:bg-blue-600",
                            }}
                        />
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div>
            <div className="max-w-6xl mx-auto pb-20">
                <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-center p-5 pb-3">
                        <h1 className="text-2xl font-bold">Product Inward</h1>
                    </div>
                </div>
                {/* Permission Cards */}
                <div className="space-y-6">
                    {renderPermissionCard('Vehicle')}
                    {renderPermissionCard('Warehouse')}
                    {renderPermissionCard('Permission')}
                </div>

                {/* Save Button */}
                <div className="flex justify-end mt-8">
                    <button
                        onClick={handleSave}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-md transition-colors duration-200 shadow-md"
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}