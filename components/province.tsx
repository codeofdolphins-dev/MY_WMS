// components/Province.tsx
import { useState, useEffect } from 'react';
import {
  Autocomplete,
  AutocompleteItem
} from "@heroui/autocomplete";
import { apiGet } from '@/lib/api';

interface Province {
  id: string | number;
  name: string;
  code?: string;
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load provinces from API
  const loadProvinces = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiGet('/location/state');
      
      // Handle different response structures
      let provinceData: Province[] = [];
      
      if (Array.isArray(response)) {
        // Direct array response
        provinceData = response;
      } else if (response?.data) {
        // Nested in data property
        if (Array.isArray(response.data)) {
          provinceData = response.data;
        } else if (response.data?.rows && Array.isArray(response.data.rows)) {
          // Nested in data.rows
          provinceData = response.data.rows;
        }
      } else if (response?.rows && Array.isArray(response.rows)) {
        // Directly in rows property
        provinceData = response.rows;
      }
      
      setProvinces(provinceData);
    } catch (err: any) {
      setError(err?.message || 'Failed to load provinces');
      console.error('Error loading provinces:', err);
      setProvinces([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProvinces();
  }, []);

  const handleSelectionChange = (key: React.Key | null) => {
    if (key === null) {
      onSelect?.(null);
      return;
    }
    
    const selectedProvince = provinces.find(p => String(p.id) === String(key));
    onSelect?.(selectedProvince || null);
  };

  return (
    <div className="w-full">
      <Autocomplete
        label={label}
        placeholder={placeholder}
        variant="bordered"
        selectedKey={selectedId ? String(selectedId) : null}
        onSelectionChange={handleSelectionChange}
        isLoading={loading}
        isDisabled={loading}
        errorMessage={error}
        isInvalid={!!error}
        classNames={{
          base: "w-full",
          listboxWrapper: "max-h-[320px]",
        }}
        inputProps={{
          classNames: {
            input: "bg-white",
            inputWrapper: "bg-white border-gray-300",
          }
        }}
        aria-label={label}
        allowsCustomValue={false}
        id="province-autocomplete"
      >
        {provinces.map((province) => (
          <AutocompleteItem 
            key={String(province.id)} 
            textValue={province.name}
          >
            <div className="flex justify-between items-center w-full">
              <span className="font-medium">{province.name}</span>
              {province.code && (
                <span className="text-sm text-gray-500">{province.code}</span>
              )}
            </div>
          </AutocompleteItem>
        ))}
      </Autocomplete>
    </div>
  );
}