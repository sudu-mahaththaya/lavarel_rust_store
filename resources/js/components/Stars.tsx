export default function Stars({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
    const full = Math.round(rating);
    return (
        <span aria-label={`${rating} out of 5 stars`} className={`text-amber-500 ${size}`}>
            {'★'.repeat(full)}
            <span className="text-stone-300">{'★'.repeat(Math.max(0, 5 - full))}</span>
        </span>
    );
}
