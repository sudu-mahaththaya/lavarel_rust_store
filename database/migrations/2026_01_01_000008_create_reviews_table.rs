use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("reviews", |table| {
            table.id();
            table
                .foreign_id("product_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("user_id")
                .constrained()
                .cascade_on_delete();
            table.integer("rating");
            table.string("title").nullable();
            table.text("body");
            table.boolean("is_visible").default(true);
            table.timestamps();

            table.index(["product_id", "is_visible", "created_at"]);
        })
        .await
}
