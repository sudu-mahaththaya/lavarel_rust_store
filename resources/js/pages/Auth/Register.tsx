import { Head, Link, useForm } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';

const inputClass = 'mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <AppLayout>
            <Head title="Register — KDXStore" />
            <div className="mx-auto max-w-md">
                <h1 className="text-3xl font-extrabold">Create Account</h1>
                <p className="mt-1 text-zinc-600">Optional — you can always checkout as guest with COD.</p>

                <form
                    className="mt-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/register');
                    }}
                >
                    <label className="block text-sm font-medium">
                        Full Name *
                        <input
                            className={inputClass}
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                        />
                        {form.errors.name && <span className="text-red-600">{form.errors.name}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Email *
                        <input
                            type="email"
                            className={inputClass}
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            required
                        />
                        {form.errors.email && <span className="text-red-600">{form.errors.email}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Mobile Number
                        <input
                            className={inputClass}
                            value={form.data.phone}
                            onChange={(e) => form.setData('phone', e.target.value)}
                            placeholder="0771234567"
                        />
                        {form.errors.phone && <span className="text-red-600">{form.errors.phone}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Password *
                        <input
                            type="password"
                            className={inputClass}
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            required
                        />
                        {form.errors.password && <span className="text-red-600">{form.errors.password}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Confirm Password *
                        <input
                            type="password"
                            className={inputClass}
                            value={form.data.password_confirmation}
                            onChange={(e) => form.setData('password_confirmation', e.target.value)}
                            required
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="w-full rounded-xl bg-brand-700 px-4 py-3 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        Create Account
                    </button>
                    <p className="text-center text-sm text-zinc-600">
                        Already registered?{' '}
                        <Link href="/login" className="font-semibold text-brand-700">
                            Login
                        </Link>
                    </p>
                </form>
            </div>
        </AppLayout>
    );
}
