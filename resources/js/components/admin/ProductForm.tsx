import { Link, useForm } from '@inertiajs/react';

import type { Category, Product } from '../../types';

const inputClass = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5';

interface Props {
    categories: Category[];
    product?: Product | null;
}

export default function ProductForm({ categories, product }: Props) {
    const isEdit = Boolean(product);
    const form = useForm({
        name: product?.name ?? '',
        sku: product?.sku ?? '',
        category_id: product?.category_id ?? ('' as number | ''),
        description: product?.description ?? '',
        price: product?.price ?? '',
        compare_at_price: product?.compare_at_price ?? '',
        stock: product ? String(product.stock) : '0',
        image_url: product?.image_url ?? '',
        image: null as File | null,
        is_active: product ? product.is_active : true,
        is_featured: product ? Boolean(product.is_featured) : false,
        is_offer: product ? Boolean(product.is_offer) : false,
        features: product?.features ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...form.data,
            category_id: form.data.category_id === '' ? '' : Number(form.data.category_id),
            compare_at_price: form.data.compare_at_price === '' ? '' : form.data.compare_at_price,
            stock: Number(form.data.stock),
        };
        form.transform(() => ({ ...payload, image: form.data.image }));
        const options = { forceFormData: true };
        if (isEdit) {
            form.patch(`/admin/products/${product!.id}`, options);
        } else {
            form.post('/admin/products', options);
        }
    };

    const err = (field: string) => (form.errors as Record<string, string | undefined>)[field];

    return (
        <form onSubmit={submit} className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
            <label className="block text-sm font-medium">
                Product Name *
                <input
                    className={inputClass}
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    required
                />
                {err('name') && <span className="text-red-600">{err('name')}</span>}
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                    SKU *
                    <input
                        className={inputClass}
                        value={form.data.sku}
                        onChange={(e) => form.setData('sku', e.target.value)}
                        placeholder="LK-0001"
                        required
                    />
                    {err('sku') && <span className="text-red-600">{err('sku')}</span>}
                </label>
                <label className="block text-sm font-medium">
                    Category
                    <select
                        className={inputClass}
                        value={String(form.data.category_id)}
                        onChange={(e) =>
                            form.setData('category_id', e.target.value === '' ? '' : Number(e.target.value))
                        }
                    >
                        <option value="">No category</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                    {err('category_id') && <span className="text-red-600">{err('category_id')}</span>}
                </label>
                <label className="block text-sm font-medium">
                    Price (Rs) *
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={inputClass}
                        value={form.data.price}
                        onChange={(e) => form.setData('price', e.target.value)}
                        required
                    />
                    {err('price') && <span className="text-red-600">{err('price')}</span>}
                </label>
                <label className="block text-sm font-medium">
                    Compare-at Price (Rs)
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={inputClass}
                        value={form.data.compare_at_price}
                        onChange={(e) => form.setData('compare_at_price', e.target.value)}
                        placeholder="Optional — shows a discount"
                    />
                    {err('compare_at_price') && <span className="text-red-600">{err('compare_at_price')}</span>}
                </label>
                <label className="block text-sm font-medium">
                    Stock *
                    <input
                        type="number"
                        min="0"
                        className={inputClass}
                        value={form.data.stock}
                        onChange={(e) => form.setData('stock', e.target.value)}
                        required
                    />
                    {err('stock') && <span className="text-red-600">{err('stock')}</span>}
                </label>
                <label className="flex items-center gap-2 pt-7 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                        className="h-4 w-4"
                    />
                    Active (visible in shop)
                </label>
                <label className="flex items-center gap-2 pt-7 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.data.is_featured}
                        onChange={(e) => form.setData('is_featured', e.target.checked)}
                        className="h-4 w-4"
                    />
                    ★ Featured (homepage picks)
                </label>
                <label className="flex items-center gap-2 pt-7 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.data.is_offer}
                        onChange={(e) => form.setData('is_offer', e.target.checked)}
                        className="h-4 w-4"
                    />
                    Offer (shown in Offers — admin decided)
                </label>
            </div>

            <label className="block text-sm font-medium">
                Image URL
                <input
                    className={inputClass}
                    value={form.data.image_url}
                    onChange={(e) => form.setData('image_url', e.target.value)}
                    placeholder="https://…"
                />
                {err('image_url') && <span className="text-red-600">{err('image_url')}</span>}
            </label>

            <label className="block text-sm font-medium">
                Upload Product Image
                <input
                    type="file"
                    accept="image/*"
                    className={inputClass}
                    onChange={(e) => form.setData('image', e.target.files?.[0] ?? null)}
                />
                <span className="mt-1 block text-xs font-normal text-zinc-500">
                    Uploading an image replaces the Image URL above (max 5 MB).
                </span>
                {err('image') && <span className="text-red-600">{err('image')}</span>}
            </label>
            {product?.image_url && (
                <p className="text-sm text-zinc-500">
                    Current image:{' '}
                    <a href={product.image_url} target="_blank" rel="noreferrer" className="text-brand-700 underline">
                        view
                    </a>
                </p>
            )}

            <label className="block text-sm font-medium">
                Product Features
                <textarea
                    rows={4}
                    className={inputClass}
                    value={form.data.features}
                    onChange={(e) => form.setData('features', e.target.value)}
                    placeholder={'Bluetooth 5.3, 30-hour playtime\nWater resistant\n1-year warranty'}
                />
                <span className="mt-1 block text-xs font-normal text-zinc-500">
                    One feature per line — shown as a highlights checklist on the product page.
                </span>
                {err('features') && <span className="text-red-600">{err('features')}</span>}
            </label>

            <label className="block text-sm font-medium">
                Description
                <textarea
                    rows={4}
                    className={inputClass}
                    value={form.data.description}
                    onChange={(e) => form.setData('description', e.target.value)}
                />
            </label>

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-xl bg-brand-700 px-6 py-3 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                >
                    {form.processing ? 'Saving…' : isEdit ? 'Update Product' : 'Create Product'}
                </button>
                <Link
                    href="/admin/products"
                    className="rounded-xl border border-stone-300 px-5 py-3 font-semibold hover:border-brand-600"
                >
                    Cancel
                </Link>
            </div>
        </form>
    );
}
