import React, { useEffect, useState } from 'react';
import { Camera, Check } from 'lucide-react';
import SearchSelect from '@/components/SearchSelect';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import { MATERIAL_CATEGORIES } from '@/lib/catalog';
import {
  CITY_SUGGESTIONS,
  STATE_OPTIONS,
  canonicalCity,
  canonicalState,
  stateForCity,
} from '@/lib/places';
import { isValidPhone } from '@/types/profile';
import { notifyError, notifySuccess } from '@/lib/toast';

const labelClasses = 'mb-1.5 block text-sm font-medium text-slate-700';
const fieldClasses =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2';
const errorClasses = 'mt-1 text-xs font-medium text-red-600';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { profile, saveProfile } = useProfile();
  const isDealer = user?.role === 'dealer';

  const [form, setForm] = useState({
    fullName: '',
    shopName: '',
    phone: '',
    whatsapp: '',
    street: '',
    area: '',
    city: '',
    state: '',
    pincode: '',
    description: '',
  });
  const [categories, setCategories] = useState<string[]>([]);
  const [photo, setPhoto] = useState('');
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (profile) {
      const savedCity = profile.address?.city || '';
      const savedState = profile.address?.state || '';
      setForm({
        fullName: profile.fullName || '',
        shopName: profile.shopName || '',
        phone: profile.phone || '',
        whatsapp: profile.whatsapp || '',
        street: profile.address?.street || '',
        area: profile.address?.area || '',
        // Legacy records keep whatever they stored; new picks are canonical.
        city: canonicalCity(savedCity) ?? savedCity.trim(),
        state: canonicalState(savedState) ?? savedState.trim(),
        pincode: profile.address?.pincode || '',
        description: profile.description || '',
      });
      setCategories(profile.categories || []);
      setPhoto(profile.profilePhoto || '');
      setSameAsPhone(!profile.whatsapp || profile.whatsapp === profile.phone);
    } else if (user) {
      const savedCity = canonicalCity(user.area) ?? (user.area || '');
      setForm((current) => ({
        ...current,
        fullName: user.name || '',
        phone: user.phone || '',
        city: savedCity,
        state: stateForCity(savedCity) ?? current.state,
      }));
    }
  }, [profile, user]);

  if (!user) return null;

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const updateCity = (value: string) => {
    // The state follows the chosen city unless the city is unknown to the list.
    const derived = stateForCity(value);
    setForm((current) => ({ ...current, city: value, state: derived ?? current.state }));
    setErrors((current) => ({ ...current, city: '' }));
  };

  const updateState = (value: string) => {
    setForm((current) => ({ ...current, state: value }));
    setErrors((current) => ({ ...current, state: '' }));
  };

  const toggleCategory = (category: string) => {
    setCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  };

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      notifyError('Shop image must be 500KB or smaller');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!form.fullName.trim()) nextErrors.fullName = 'Name is required';
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required';
    } else if (!isValidPhone(form.phone)) {
      nextErrors.phone = 'Phone must be 10â€“12 digits';
    }
    if (isDealer && !form.shopName.trim()) nextErrors.shopName = 'Shop name is required';
    if (!form.city.trim()) nextErrors.city = 'City is required';

    if (isDealer) {
      if (!form.area.trim()) nextErrors.area = 'Area is required';
      if (!form.state.trim()) nextErrors.state = 'State is required';
      if (!/^\d{6}$/.test(form.pincode.trim())) nextErrors.pincode = 'Enter a 6-digit PIN code';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) {
      notifyError('Please fix the highlighted fields');
      return;
    }

    saveProfile({
      fullName: form.fullName.trim(),
      shopName: isDealer ? form.shopName.trim() : undefined,
      companyName: isDealer ? undefined : profile?.companyName,
      phone: form.phone.trim(),
      whatsapp: sameAsPhone ? form.phone.trim() : form.whatsapp.trim() || form.phone.trim(),
      address: {
        street: form.street.trim(),
        area: form.area.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
      },
      profilePhoto: isDealer ? photo || undefined : profile?.profilePhoto,
      description: isDealer ? form.description.trim() || undefined : undefined,
      categories: isDealer ? categories : undefined,
    });

    notifySuccess('Profile saved');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {isDealer ? 'Shop Profile' : 'My Profile'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isDealer
            ? 'These details appear on every listing contractors open.'
            : 'Keep your contact details current so dealers can reach you.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5 md:p-6"
      >
        {isDealer && (
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {photo ? (
                <img
                  src={photo}
                  alt="Shop"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
            </div>
            <div>
              <label
                htmlFor="profile-photo"
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-within:ring-2 focus-within:ring-stone-900 focus-within:ring-offset-2"
              >
                {photo ? 'Change image' : 'Upload image'}
              </label>
              <input
                id="profile-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhoto}
                className="sr-only"
              />
              <p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP â€¢ Max 500KB</p>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-full-name" className={labelClasses}>
              {isDealer ? 'Dealer Name' : 'Full Name'}
            </label>
            <input
              id="profile-full-name"
              value={form.fullName}
              onChange={update('fullName')}
              aria-invalid={Boolean(errors.fullName)}
              className={fieldClasses}
            />
            {errors.fullName && <p className={errorClasses}>{errors.fullName}</p>}
          </div>

          {isDealer && (
            <div>
              <label htmlFor="profile-shop-name" className={labelClasses}>
                Shop Name
              </label>
              <input
                id="profile-shop-name"
                value={form.shopName}
                onChange={update('shopName')}
                placeholder="e.g. Shree Balaji Building Materials"
                aria-invalid={Boolean(errors.shopName)}
                className={fieldClasses}
              />
              {errors.shopName && <p className={errorClasses}>{errors.shopName}</p>}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-phone" className={labelClasses}>
                Phone Number
              </label>
              <input
                id="profile-phone"
                type="tel"
                inputMode="tel"
                value={form.phone}
                onChange={update('phone')}
                aria-invalid={Boolean(errors.phone)}
                className={`${fieldClasses} tabular-nums`}
              />
              {errors.phone && <p className={errorClasses}>{errors.phone}</p>}
            </div>

            {isDealer && (
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="profile-whatsapp" className="text-sm font-medium text-slate-700">
                    WhatsApp Number
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={sameAsPhone}
                      onChange={(event) => setSameAsPhone(event.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-stone-900 focus:ring-stone-900"
                    />
                    Same as Phone Number
                  </label>
                </div>
                <input
                  id="profile-whatsapp"
                  type="tel"
                  inputMode="tel"
                  value={sameAsPhone ? form.phone : form.whatsapp}
                  onChange={update('whatsapp')}
                  disabled={sameAsPhone}
                  className={`${fieldClasses} tabular-nums disabled:bg-slate-50 disabled:text-slate-500`}
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="profile-email" className={labelClasses}>
              Email
            </label>
            <input
              id="profile-email"
              value={user.email}
              readOnly
              className={`${fieldClasses} bg-slate-50 text-slate-500`}
            />
            <p className="mt-1 text-xs text-slate-500">Email is used as your login ID.</p>
          </div>

          <div>
            <label htmlFor="profile-address" className={labelClasses}>
              {isDealer ? 'Shop Address' : 'Address'}
            </label>
            <textarea
              id="profile-address"
              value={form.street}
              onChange={update('street')}
              rows={2}
              placeholder="Building, street, landmark"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
            />
          </div>

          {isDealer && (
            <div>
              <label htmlFor="profile-area" className={labelClasses}>
                Area / Locality
              </label>
              <input
                id="profile-area"
                value={form.area}
                onChange={update('area')}
                aria-invalid={Boolean(errors.area)}
                className={fieldClasses}
              />
              {errors.area && <p className={errorClasses}>{errors.area}</p>}
            </div>
          )}

          <div className={`grid gap-4 ${isDealer ? 'sm:grid-cols-3' : ''}`}>
            <div>
              <label htmlFor="profile-city" className={labelClasses}>
                City
              </label>
              <SearchSelect
                id="profile-city"
                value={form.city}
                onChange={updateCity}
                options={CITY_SUGGESTIONS}
                placeholder="Start typing, e.g. Pune"
                emptyText="No city in the list"
                invalid={Boolean(errors.city)}
                aria-label="City"
              />
              {errors.city && <p className={errorClasses}>{errors.city}</p>}
            </div>

            {isDealer && (
              <>
                <div>
                  <label htmlFor="profile-state" className={labelClasses}>
                    State
                  </label>
                  <SearchSelect
                    id="profile-state"
                    value={form.state}
                    onChange={updateState}
                    options={STATE_OPTIONS}
                    placeholder="Start typing, e.g. Maharashtra"
                    emptyText="No state in the list"
                    invalid={Boolean(errors.state)}
                    aria-label="State"
                  />
                  {errors.state && <p className={errorClasses}>{errors.state}</p>}
                </div>

                <div>
                  <label htmlFor="profile-pincode" className={labelClasses}>
                    PIN Code
                  </label>
                  <input
                    id="profile-pincode"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode}
                    onChange={update('pincode')}
                    aria-invalid={Boolean(errors.pincode)}
                    className={`${fieldClasses} tabular-nums`}
                  />
                  {errors.pincode && <p className={errorClasses}>{errors.pincode}</p>}
                </div>
              </>
            )}
          </div>

          {isDealer && (
            <>
              <div>
                <label htmlFor="profile-description" className={labelClasses}>
                  Short Description <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <textarea
                  id="profile-description"
                  value={form.description}
                  onChange={update('description')}
                  rows={2}
                  placeholder="What your shop stocks and how long you have been supplying."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                />
              </div>

              <fieldset>
                <legend className={labelClasses}>Categories Sold</legend>
                <div className="flex flex-wrap gap-2">
                  {MATERIAL_CATEGORIES.map((category) => {
                    const selected = categories.includes(category);
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => toggleCategory(category)}
                        aria-pressed={selected}
                        className={`inline-flex h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 ${
                          selected
                            ? 'border-stone-300 bg-stone-100 text-stone-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                        {category}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-stone-900 px-5 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
