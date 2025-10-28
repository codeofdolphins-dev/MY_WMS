// components/Province.tsx
import { useState, useEffect, useMemo } from 'react';
import { Input } from "@heroui/input";
import { apiGet } from '@/lib/api';

interface Province {
  id: string | number;
  name: string;
  code?: string;
  // Add other fields as per your API response
}

interface ProvinceProps {
  onSelect?: (province: Province | null) => void;
  selectedId?: string | number;
  label?: string;
  placeholder?: string;
}

export default function Province({ 
  onSelect, 
  selectedId,
  label = "Province",
  placeholder = "Search provinces..."
}: ProvinceProps) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Load provinces from API
  const loadProvinces = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Province[]>('/location/state');
      setProvinces(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load provinces');
      console.error('Error loading provinces:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProvinces();
  }, []);

  // Filter provinces based on search query
  const filteredProvinces = useMemo(() => {
    if (!searchQuery.trim()) return provinces;
    
    const query = searchQuery.toLowerCase();
    return provinces.filter(province => 
      province.name.toLowerCase().includes(query) ||
      province.code?.toLowerCase().includes(query)
    );
  }, [provinces, searchQuery]);

  // Get selected province name for display
  const selectedProvince = useMemo(() => {
    return provinces.find(p => p.id === selectedId);
  }, [provinces, selectedId]);

  const handleSelect = (province: Province) => {
    setSearchQuery(province.name);
    setShowDropdown(false);
    onSelect?.(province);
  };

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    setShowDropdown(true);
    if (!value.trim()) {
      onSelect?.(null);
    }
  };

  return (
    <div className="relative w-full">
      <Input
        type="text"
        label={label}
        variant="bordered"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => setShowDropdown(true)}
        isDisabled={loading}
        classNames={{
          input: "bg-white",
          inputWrapper: "bg-white border-gray-300",
        }}
        aria-label={label}
        description={error ? error : undefined}
        errorMessage={error}
        isInvalid={!!error}
      />

      {/* Dropdown List */}
      {showDropdown && !loading && filteredProvinces.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredProvinces.map((province) => (
            <div
              key={province.id}
              onClick={() => handleSelect(province)}
              className={`px-4 py-2 cursor-pointer hover:bg-gray-100 transition-colors ${
                selectedId === province.id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{province.name}</span>
                {province.code && (
                  <span className="text-sm text-gray-500">{province.code}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {showDropdown && !loading && searchQuery && filteredProvinces.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500">
          No provinces found
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500">
          Loading provinces...
        </div>
      )}

      {/* Click outside to close */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
}