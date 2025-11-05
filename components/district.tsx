// components/District.tsx
import { useState, useEffect } from 'react';
import {
  Autocomplete,
  AutocompleteItem
} from "@heroui/autocomplete";
import { apiGet } from '@/lib/api';

interface District {
  id: string | number;
  name: string;
  code?: string;
}

interface DistrictProps {
  onSelect?: (district: District | null) => void;
  selectedId?: string | number;
  stateId?: string | number;
  label?: string;
  placeholder?: string;
}

export default function District({ 
  onSelect, 
  selectedId,
  stateId,
  label = "District",
  placeholder = "Search districts..."
}: DistrictProps) {
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load districts from API based on selected state
  const loadDistricts = async (sId: string | number) => {
    if (!sId) {
      setDistricts([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiGet(`/location/district?s_id=${sId}`);
      
      // Handle different response structures
      let districtData: District[] = [];
      
      if (Array.isArray(response)) {
        // Direct array response
        districtData = response;
      } else if (response?.data) {
        // Nested in data property
        if (Array.isArray(response.data)) {
          districtData = response.data;
        } else if (response.data?.rows && Array.isArray(response.data.rows)) {
          // Nested in data.rows
          districtData = response.data.rows;
        }
      } else if (response?.rows && Array.isArray(response.rows)) {
        // Directly in rows property
        districtData = response.rows;
      }
      
      setDistricts(districtData);
    } catch (err: any) {
      setError(err?.message || 'Failed to load districts');
      console.error('Error loading districts:', err);
      setDistricts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (stateId) {
      loadDistricts(stateId);
    } else {
      setDistricts([]);
      setError(null);
    }
  }, [stateId]);

  const handleSelectionChange = (key: React.Key | null) => {
    if (key === null) {
      onSelect?.(null);
      return;
    }
    
    const selectedDistrict = districts.find(d => String(d.id) === String(key));
    onSelect?.(selectedDistrict || null);
  };

  return (
    <div className="w-full">
      <Autocomplete
        label={label}
        placeholder={stateId ? placeholder : "Please select a state first"}
        variant="bordered"
        selectedKey={selectedId ? String(selectedId) : null}
        onSelectionChange={handleSelectionChange}
        isLoading={loading}
        isDisabled={!stateId || loading}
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
      >
        {districts.map((district) => (
          <AutocompleteItem 
            key={String(district.id)} 
            textValue={district.name}
          >
            <div className="flex justify-between items-center w-full">
              <span className="font-medium">{district.name}</span>
              {district.code && (
                <span className="text-sm text-gray-500">{district.code}</span>
              )}
            </div>
          </AutocompleteItem>
        ))}
      </Autocomplete>
    </div>
  );
}