use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("coupons", |table| {
            table.id();
            table.string("code").unique();
            table.string("description").nullable();
            table.string("discount_type").default("percent");
            table.decimal("discount_value", 12, 2);
            table.decimal("min_subtotal", 12, 2).nullable();
            table.integer("max_uses").nullable();
            table.integer("times_used").default(0);
            table.timestamp("expires_at").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
