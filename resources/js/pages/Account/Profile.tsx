import { useForm } from '@inertiajs/react';

import AccountLayout from '../../layouts/AccountLayout';

interface Props {
    name: string;
    email: string;
    phone?: string | null;
    member_since?: string;
}

const inputClass = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5';

export default function Profile({ name, email, phone, member_since }: Props) {
    const profile = useForm({ name, email, phone: phone ?? '' });
    const password = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <AccountLayout title="Profile & Password">
            <p className="text-sm text-zinc-500">
                Member since {member_since ? new Date(member_since).toLocaleDateString('en-LK') : ''}
            </p>

            <form
                className="mt-5 max-w-xl rounded-2xl border border-stone-200 bg-white p-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    profile.patch('/account/profile');
                }}
            >
                <h2 className="font-extrabold">Personal Details</h2>
                <div className="mt-4 space-y-4">
                    <label className="block text-sm font-medium">
                        Full Name *
                        <input
                            className={inputClass}
                            value={profile.data.name}
                            onChange={(e) => profile.setData('name', e.target.value)}
                            required
                        />
                        {profile.errors.name && <span className="text-red-600">{profile.errors.name}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Email *
                        <input
                            type="email"
                            className={inputClass}
                            value={profile.data.email}
                            onChange={(e) => profile.setData('email', e.target.value)}
                            required
                        />
                        {profile.errors.email && <span className="text-red-600">{profile.errors.email}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Mobile Number
                        <input
                            className={inputClass}
                            value={profile.data.phone}
                            onChange={(e) => profile.setData('phone', e.target.value)}
                            placeholder="0771234567 — pre-filled at checkout"
                        />
                        {profile.errors.phone && <span className="text-red-600">{profile.errors.phone}</span>}
                    </label>
                </div>
                <button
                    type="submit"
                    disabled={profile.processing}
                    className="mt-4 rounded-xl bg-brand-700 px-5 py-2.5 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                >
                    Save Profile
                </button>
            </form>

            <form
                className="mt-6 max-w-xl rounded-2xl border border-stone-200 bg-white p-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    password.patch('/account/password', {
                        onSuccess: () => password.reset(),
                    });
                }}
            >
                <h2 className="font-extrabold">Change Password</h2>
                <div className="mt-4 space-y-4">
                    <label className="block text-sm font-medium">
                        Current Password *
                        <input
                            type="password"
                            className={inputClass}
                            value={password.data.current_password}
                            onChange={(e) => password.setData('current_password', e.target.value)}
                            required
                        />
                        {password.errors.current_password && (
                            <span className="text-red-600">{password.errors.current_password}</span>
                        )}
                    </label>
                    <label className="block text-sm font-medium">
                        New Password *
                        <input
                            type="password"
                            className={inputClass}
                            value={password.data.password}
                            onChange={(e) => password.setData('password', e.target.value)}
                            required
                        />
                        {password.errors.password && <span className="text-red-600">{password.errors.password}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Confirm New Password *
                        <input
                            type="password"
                            className={inputClass}
                            value={password.data.password_confirmation}
                            onChange={(e) => password.setData('password_confirmation', e.target.value)}
                            required
                        />
                    </label>
                </div>
                <button
                    type="submit"
                    disabled={password.processing}
                    className="mt-4 rounded-xl bg-brand-700 px-5 py-2.5 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                >
                    Change Password
                </button>
            </form>
        </AccountLayout>
    );
}
