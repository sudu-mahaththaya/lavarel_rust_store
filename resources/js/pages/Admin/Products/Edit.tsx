import { Head } from '@inertiajs/react';

import ProductForm from '../../../components/admin/ProductForm';
import AppLayout from '../../../layouts/AppLayout';
import type { Category, Product } from '../../../types';

interface Props {
    categories: Category[];
    product: Product;
}

export default function Edit({ categories, product }: Props) {
    return (
        <AppLayout>
            <Head title={`Edit ${product.name} — Admin`} />
            <h1 className="text-3xl font-extrabold">Edit Product</h1>
            <ProductForm categories={categories} product={product} />
        </AppLayout>
    );
}
