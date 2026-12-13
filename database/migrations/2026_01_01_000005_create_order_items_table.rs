use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.id();
            table
                .foreign_id("order_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("product_id")
                .nullable()
                .references("products")
                .null_on_delete();
            table.string("product_name");
            table.string("sku");
            table.decimal("unit_price", 12, 2);
            table.integer("quantity");
            table.decimal("line_total", 12, 2);
            table.timestamps();

            table.index("order_id");
        })
        .await
}
