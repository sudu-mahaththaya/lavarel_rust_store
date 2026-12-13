export interface AuthUser {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
}

export interface ShopInfo {
    name: string;
    phone: string;
    email: string;
    address: string;
    hours: string;
    business_reg_no: string;
    bank_name: string;
    bank_branch: string;
    bank_account_name: string;
    bank_account_number: string;
    free_delivery_threshold: number;
}

export interface SharedProps {
    shop?: ShopInfo;
    name: string;
    status?: string | null;
    auth: AuthUser | null;
    cart_count: number;
    wishlist_count: number;
    notifications_count: number;
    [key: string]: unknown;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    sort_order: number;
    products_count?: number;
}

export interface Product {
    id: number;
    category_id?: number | null;
    category?: Category | null;
    name: string;
    slug: string;
    sku: string;
    description?: string | null;
    price: string;
    compare_at_price?: string | null;
    stock: number;
    image_url?: string | null;
    is_active: boolean;
    is_featured?: boolean;
    is_offer?: boolean;
    features?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface RatingSummary {
    product_id: number;
    average: number;
    count: number;
}

export interface SearchSuggestion {
    name: string;
    slug: string;
    price: string;
    image_url?: string | null;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url?: string | null;
    prev_page_url?: string | null;
    links?: { url: string | null; label: string; active: boolean }[];
}

export interface CartLine {
    product_id: number;
    name: string;
    sku: string;
    image_url?: string | null;
    unit_price: string;
    compare_at_price?: string | null;
    quantity: number;
    line_total: string;
    stock: number;
}

export interface OrderItem {
    id: number;
    product_id?: number | null;
    product_name: string;
    sku: string;
    unit_price: string;
    quantity: number;
    line_total: string;
}

export type PaymentMethod = 'cod' | 'bank_transfer';
export type PaymentStatus = 'cod_pending' | 'awaiting_receipt' | 'receipt_uploaded' | 'paid' | 'receipt_rejected';
export type FulfillmentStatus =
    | 'pending'
    | 'confirmed'
    | 'packed'
    | 'handed_to_courier'
    | 'delivered'
    | 'cancelled'
    | 'returned';

export interface Order {
    id: number;
    order_number: string;
    customer_name: string;
    customer_email?: string | null;
    phone: string;
    secondary_phone?: string | null;
    address_line: string;
    city: string;
    district: string;
    postal_code?: string | null;
    notes?: string | null;
    subtotal: string;
    discount: string;
    coupon_code?: string | null;
    delivery_fee: string;
    total: string;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    fulfillment_status: FulfillmentStatus;
    courier_name?: string | null;
    tracking_number?: string | null;
    receipt_path?: string | null;
    receipt_original_name?: string | null;
    bank_reference?: string | null;
    receipt_uploaded_at?: string | null;
    admin_note?: string | null;
    created_at?: string;
    items?: OrderItem[];
}

export interface BankDetails {
    name: string;
    phone: string;
    bank_name: string;
    bank_branch: string;
    bank_account_name: string;
    bank_account_number: string;
    free_delivery_threshold: number;
}

export interface DistrictFee {
    district: string;
    fee: string;
}

export const paymentStatusLabel: Record<string, string> = {
    cod_pending: 'Cash on Delivery — to pay on delivery',
    awaiting_receipt: 'Awaiting bank receipt',
    receipt_uploaded: 'Receipt uploaded — verifying',
    paid: 'Paid',
    receipt_rejected: 'Receipt rejected — please re-upload',
};

export const fulfillmentLabel: Record<string, string> = {
    pending: 'Order received',
    confirmed: 'Confirmed',
    packed: 'Packed',
    handed_to_courier: 'Handed to courier',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
};

export const fulfillmentSteps = ['pending', 'confirmed', 'packed', 'handed_to_courier', 'delivered'] as const;

export interface Address {
    id: number;
    label: string;
    full_name: string;
    phone: string;
    address_line: string;
    city: string;
    district: string;
    postal_code?: string | null;
    is_default: boolean;
}

export interface Review {
    id: number;
    product_id: number;
    user_id: number;
    user?: { id: number; name: string } | null;
    product?: Product | null;
    rating: number;
    title?: string | null;
    body: string;
    is_visible: boolean;
    created_at?: string;
}

export interface Coupon {
    id: number;
    code: string;
    description?: string | null;
    discount_type: 'percent' | 'fixed_amount';
    discount_value: string;
    min_subtotal?: string | null;
    max_uses?: number | null;
    times_used: number;
    expires_at?: string | null;
    is_active: boolean;
}

export interface AppNotification {
    id: number;
    order_id?: number | null;
    title: string;
    body: string;
    is_read: boolean;
    created_at?: string;
}

export interface AppliedCoupon {
    code: string;
    discount: string;
}
