use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("notifications", |table| {
            table.id();
            table
                .foreign_id("user_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("order_id")
                .nullable()
                .references("orders")
                .null_on_delete();
            table.string("title");
            table.text("body");
            table.boolean("is_read").default(false);
            table.timestamps();

            table.index(["user_id", "is_read", "created_at"]);
        })
        .await
}
