import { Head } from '@inertiajs/react';

import ProductForm from '../../../components/admin/ProductForm';
import AppLayout from '../../../layouts/AppLayout';
import type { Category } from '../../../types';

interface Props {
    categories: Category[];
}

export default function Create({ categories }: Props) {
    return (
        <AppLayout>
            <Head title="New Product — Admin" />
            <h1 className="text-3xl font-extrabold">New Product</h1>
            <ProductForm categories={categories} product={null} />
        </AppLayout>
    );
}
