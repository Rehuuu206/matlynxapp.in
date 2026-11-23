import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { Material, MaterialUnit } from '@/types';
import { MATERIAL_CATEGORIES, FALLBACK_CATEGORY, UNIT_OPTIONS } from '@/lib/catalog';
import { getMaterialCategory, getMaterialImages } from '@/lib/material';
import { readImageAsDataUrl, validateImageFile } from '@/lib/image';
import { notifyError } from '@/lib/toast';

export interface MaterialFormValues {
  name: string;
  category: string;
  brand?: string;
  price: number;
  quantity: number;
  unit: MaterialUnit;
  description: string;
  isActive: boolean;
  imageUrls: string[];
  priceValidUntil?: string;
}

interface MaterialFormProps {
  material?: Material | null;
  onSubmit: (values: MaterialFormValues) => void;
  onCancel: () => void;
}

const labelClasses = 'mb-1.5 block text-sm font-medium text-slate-700';
const fieldClasses =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';
const errorClasses = 'mt-1 text-xs font-medium text-red-600';

const MaterialForm: React.FC<MaterialFormProps> = ({ material, onSubmit, onCancel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(MATERIAL_CATEGORIES[0]);
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState<MaterialUnit>('bags');
  const [quantity, setQuantity] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [priceValidUntil, setPriceValidUntil] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!material) return;
    setName(material.name);
    setCategory(getMaterialCategory(material) || FALLBACK_CATEGORY);
    setBrand(material.brand || '');
    setPrice(String(material.price));
    setUnit(material.unit);
    setQuantity(String(material.quantity));
    setDescription(material.description || '');
    setIsActive(material.isActive);
    setPriceValidUntil(material.priceValidUntil || '');
    setImageUrls(getMaterialImages(material));
  }, [material]);

  const handleImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const accepted: File[] = [];
    Array.from(files).forEach((file) => {
      const result = validateImageFile(file);
      if (!result.ok) {
        notifyError(`${file.name}: ${result.error}`);
        return;
      }
      accepted.push(file);
    });

    if (accepted.length === 0) return;

    try {
      const dataUrls = await Promise.all(accepted.map(readImageAsDataUrl));
      setImageUrls((current) => [...current, ...dataUrls].slice(0, 6));
    } catch {
      notifyError('Could not read those images');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Material name is required';
    if (!category) nextErrors.category = 'Select a category';
    if (!price || Number.isNaN(Number(price)) || Number(price) <= 0) {
      nextErrors.price = 'Enter a price above zero';
    }
    if (!quantity || Number.isNaN(Number(quantity)) || Number(quantity) <= 0) {
      nextErrors.quantity = 'Enter a quantity above zero';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      name: name.trim(),
      category,
      brand: brand.trim() || undefined,
      price: Number(price),
      quantity: Number(quantity),
      unit,
      description: description.trim(),
      isActive,
      imageUrls,
      priceValidUntil: priceValidUntil || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="material-name" className={labelClasses}>
          Material Name
        </label>
        <input
          id="material-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. OPC 53 Grade Cement"
          aria-invalid={Boolean(errors.name)}
          className={fieldClasses}
        />
        {errors.name && <p className={errorClasses}>{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="material-category" className={labelClasses}>
          Category
        </label>
        <select
          id="material-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={fieldClasses}
        >
          {MATERIAL_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        {errors.category && <p className={errorClasses}>{errors.category}</p>}
      </div>

      <div>
        <label htmlFor="material-brand" className={labelClasses}>
          Brand <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="material-brand"
          value={brand}
          onChange={(event) => setBrand(event.target.value)}
          placeholder="e.g. UltraTech"
          className={fieldClasses}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="material-price" className={labelClasses}>
            Price (₹)
          </label>
          <input
            id="material-price"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="385"
            aria-invalid={Boolean(errors.price)}
            className={`${fieldClasses} tabular-nums`}
          />
          {errors.price && <p className={errorClasses}>{errors.price}</p>}
        </div>
        <div>
          <label htmlFor="material-unit" className={labelClasses}>
            Unit
          </label>
          <select
            id="material-unit"
            value={unit}
            onChange={(event) => setUnit(event.target.value as MaterialUnit)}
            className={fieldClasses}
          >
            {UNIT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="material-quantity" className={labelClasses}>
          Quantity Available
        </label>
        <input
          id="material-quantity"
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          placeholder="450"
          aria-invalid={Boolean(errors.quantity)}
          className={`${fieldClasses} tabular-nums`}
        />
        {errors.quantity && <p className={errorClasses}>{errors.quantity}</p>}
      </div>

      <fieldset>
        <legend className={labelClasses}>Availability Status</legend>
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {[
            { value: true, label: 'Active' },
            { value: false, label: 'Paused' },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setIsActive(option.value)}
              aria-pressed={isActive === option.value}
              className={`h-11 flex-1 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive === option.value
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Paused listings stay in your dashboard but never appear in contractor search.
        </p>
      </fieldset>

      <div>
        <label htmlFor="material-description" className={labelClasses}>
          Description <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          id="material-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          placeholder="Grade, size, quality notes or delivery terms."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        />
      </div>

      <div>
        <label htmlFor="material-price-validity" className={labelClasses}>
          Price Valid Until <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="material-price-validity"
          type="date"
          value={priceValidUntil}
          onChange={(event) => setPriceValidUntil(event.target.value)}
          className={`${fieldClasses} tabular-nums`}
        />
      </div>

      <div>
        <span className={labelClasses}>Images</span>
        <label
          htmlFor="material-images"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2"
        >
          <ImagePlus className="mb-2 h-6 w-6 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700">Click to upload images</span>
          <span className="mt-0.5 text-xs text-slate-500">JPG, PNG, or WebP • Max 5MB per image</span>
          <input
            ref={fileInputRef}
            id="material-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(event) => handleImages(event.target.files)}
            className="sr-only"
          />
        </label>

        {imageUrls.length > 0 && (
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {imageUrls.map((image, index) => (
              <li key={`${index}-${image.slice(-10)}`} className="relative">
                <img
                  src={image}
                  alt={`Listing image ${index + 1}`}
                  className="h-20 w-full rounded-lg border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrls((current) => current.filter((_, i) => i !== index))}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          {material ? 'Save Changes' : 'Publish Listing'}
        </button>
      </div>
    </form>
  );
};

export default MaterialForm;
