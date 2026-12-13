use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table
                .foreign_id("category_id")
                .nullable()
                .references("categories")
                .null_on_delete();
            table.string("name");
            table.string("slug").unique();
            table.string("sku").unique();
            table.text("description").nullable();
            table.decimal("price", 12, 2);
            table.decimal("compare_at_price", 12, 2).nullable();
            table.integer("stock").default(0);
            table.string("image_url").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["is_active", "category_id"]);
        })
        .await
}
