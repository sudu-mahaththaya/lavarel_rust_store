export function formatLKR(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
        return 'Rs 0.00';
    }
    const amount = typeof value === 'number' ? value : Number(value);
    if (Number.isNaN(amount)) {
        return `Rs ${value}`;
    }
    return `Rs ${amount.toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}
