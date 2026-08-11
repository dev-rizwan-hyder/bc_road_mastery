import React from 'react';
import { Link } from '@inertiajs/react';
import { PUBLIC_PROVINCES } from '@/data/public-provinces';

interface ProvinceSelectorProps {
  className?: string;
  showAll?: boolean;
}

const ProvinceSelector: React.FC<ProvinceSelectorProps> = ({ 
  className = '',
  showAll = false 
}) => {
  // BC-only: Show only British Columbia
  const displayProvinces = PUBLIC_PROVINCES;

  return (
    <div className={`province-selector ${className}`}>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {displayProvinces.map((province) => (
          <Link
            key={province.slug}
            href={`/courses`}
            className="group relative bg-white border-2 border-gray-200 rounded-xl p-6 text-center hover:border-blue-500 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <span className="text-blue-600 font-bold text-sm">{province.code}</span>
              </div>
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                {province.name}
              </h3>
              <p className="text-xs text-gray-500">Driver Test Prep</p>
            </div>
            <div className="absolute inset-0 rounded-xl bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ProvinceSelector;
