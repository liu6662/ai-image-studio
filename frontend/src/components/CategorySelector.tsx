import { Palette, Camera, Wand2, Scissors } from 'lucide-react';
import type { Category } from '../services/api';

const iconMap: Record<string, typeof Palette> = {
  'style-transfer': Palette,
  'photo-enhancement': Camera,
  'creative-generation': Wand2,
  'smart-edit': Scissors,
};

interface Props {
  categories: Record<string, Category>;
  activeCategory: string;
  activeSubcategory: string;
  onCategoryChange: (id: string) => void;
  onSubcategoryChange: (id: string) => void;
}

export default function CategorySelector({
  categories,
  activeCategory,
  activeSubcategory,
  onCategoryChange,
  onSubcategoryChange,
}: Props) {
  const entries = Object.entries(categories);
  const current = categories[activeCategory];

  return (
    <div className="space-y-2.5">
      {/* Main category chips — horizontal scroll with fade edges */}
      <div className="chip-fade-container">
        <div className="chip-row">
          {entries.map(([key, cat], i) => {
            const Icon = iconMap[key] || Wand2;
            const isActive = activeCategory === key;
            return (
              <button
                key={key}
                onClick={() => {
                  onCategoryChange(key);
                  const first = cat.subcategories[0];
                  if (first) onSubcategoryChange(first.id);
                }}
                className={`chip flex items-center gap-2 ${
                  isActive ? 'active' : ''
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors duration-250 ${
                    isActive ? 'text-amber-400' : ''
                  }`}
                  strokeWidth={1.8}
                />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subcategory row */}
      {current && (
        <div className="chip-row">
          {current.subcategories.map((sub, i) => {
            const isActive = activeSubcategory === sub.id;
            return (
              <button
                key={sub.id}
                onClick={() => onSubcategoryChange(sub.id)}
                className={`subchip ${
                  isActive ? 'active' : ''
                }`}
              >
                {sub.name}
                {sub.supports_image && (
                  <span className="ml-1.5 text-[10px] opacity-40 font-normal">+图</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
