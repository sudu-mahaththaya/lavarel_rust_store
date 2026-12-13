use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("orders", |table| {
            table.decimal("discount", 12, 2).default(0);
            table.string("coupon_code").nullable();
        })
        .await
}
