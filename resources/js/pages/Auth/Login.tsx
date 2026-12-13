import { Head, Link, useForm } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });

    return (
        <AppLayout>
            <Head title="Login — KDXStore" />
            <div className="mx-auto max-w-md">
                <h1 className="text-3xl font-extrabold">Welcome Back</h1>
                <p className="mt-1 text-zinc-600">Login to manage your orders faster.</p>
                <p className="mt-1 text-sm text-zinc-500">
                    Ordering with Cash on Delivery does not need an account — checkout as guest.
                </p>

                <form
                    className="mt-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/login');
                    }}
                >
                    <label className="block text-sm font-medium">
                        Email *
                        <input
                            type="email"
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            required
                        />
                        {form.errors.email && <span className="text-red-600">{form.errors.email}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Password *
                        <input
                            type="password"
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            required
                        />
                        {form.errors.password && <span className="text-red-600">{form.errors.password}</span>}
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.remember}
                            onChange={(e) => form.setData('remember', e.target.checked)}
                        />
                        Remember me
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="w-full rounded-xl bg-brand-700 px-4 py-3 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        Login
                    </button>
                    <p className="text-center text-sm text-zinc-600">
                        No account?{' '}
                        <Link href="/register" className="font-semibold text-brand-700">
                            Register
                        </Link>
                    </p>
                </form>
            </div>
        </AppLayout>
    );
}
