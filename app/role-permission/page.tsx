"use client";

import React, { useState } from 'react';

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

interface Role {
    id: string;
    name: string;
}

export default function RolePermission() {
    const [roles] = useState<Role[]>([
        { id: '1', name: 'Admin' },
        { id: '2', name: 'Manager' },
        { id: '3', name: 'Employee' },
        { id: '4', name: 'Viewer' },
    ]);

    const [selectedRoleId, setSelectedRoleId] = useState<string>('1');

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
        const selectedRole = roles.find(role => role.id === selectedRoleId);
        console.log('Saving permissions for role:', selectedRole?.name, permissions);
        // Handle save logic here
    };

    const renderSwitch = (isSelected: boolean, onChange: (value: boolean) => void) => (
        <label className="relative inline-flex items-center cursor-pointer">
            <input
                type="checkbox"
                className="sr-only peer"
                checked={isSelected}
                onChange={(e) => onChange(e.target.checked)}
            />
            <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
    );

    const renderPermissionCard = (moduleName: keyof RolePermissions) => {
        const modulePermissions = permissions[moduleName];

        return (
            <div key={moduleName} className="bg-white rounded-lg shadow-sm p-6 mb-4 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">{moduleName}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Create</span>
                        {renderSwitch(
                            modulePermissions.create,
                            (value) => handlePermissionChange(moduleName, 'create', value)
                        )}
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Read</span>
                        {renderSwitch(
                            modulePermissions.read,
                            (value) => handlePermissionChange(moduleName, 'read', value)
                        )}
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Update</span>
                        {renderSwitch(
                            modulePermissions.update,
                            (value) => handlePermissionChange(moduleName, 'update', value)
                        )}
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <span className="text-gray-700 font-medium">Delete</span>
                        {renderSwitch(
                            modulePermissions.delete,
                            (value) => handlePermissionChange(moduleName, 'delete', value)
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const selectedRole = roles.find(role => role.id === selectedRoleId);

    return (
        <div className="max-w-7xl mx-auto p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Role Permissions</h1>
                <p className="text-gray-600 mt-2">Manage permissions for different roles</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Left Column - Role List */}
                <div className="lg:w-1/3">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Roles</h2>
                        <div className="space-y-2">
                            {roles.map((role) => (
                                <button
                                    key={role.id}
                                    onClick={() => setSelectedRoleId(role.id)}
                                    className={
                                        `w-full text-left px-4 py-3 rounded-md transition-colors duration-200                                         ${selectedRoleId === role.id
                                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-transparent'
                                        }`}
                                >
                                    <span className="font-medium">{role.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column - Permissions */}
                <div className="lg:w-2/3">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-gray-800">
                                Permissions for {selectedRole?.name}
                            </h2>
                        </div>

                        {/* Permission Cards */}
                        <div className="space-y-4">
                            {renderPermissionCard('Vehicle')}
                            {renderPermissionCard('Warehouse')}
                            {renderPermissionCard('Permission')}
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end mt-6 pt-4 border-t border-gray-200">
                            <button
                                onClick={handleSave}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-md transition-colors duration-200 shadow-md"
                            >
                                Save Permissions
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}