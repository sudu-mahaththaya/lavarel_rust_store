use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.string("order_number").unique();
            table.string("access_token");
            table
                .foreign_id("user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("customer_name");
            table.string("customer_email").nullable();
            table.string("phone");
            table.string("secondary_phone").nullable();
            table.string("address_line");
            table.string("city");
            table.string("district");
            table.string("postal_code").nullable();
            table.text("notes").nullable();
            table.decimal("subtotal", 12, 2);
            table.decimal("delivery_fee", 12, 2);
            table.decimal("total", 12, 2);
            table.string("payment_method").default("cod");
            table.string("payment_status").default("cod_pending");
            table.string("fulfillment_status").default("pending");
            table.string("courier_name").nullable();
            table.string("tracking_number").nullable();
            table.string("receipt_path").nullable();
            table.string("receipt_original_name").nullable();
            table.string("bank_reference").nullable();
            table.timestamp("receipt_uploaded_at").nullable();
            table.text("admin_note").nullable();
            table.timestamps();

            table.index(["payment_status", "fulfillment_status"]);
            table.index(["phone", "created_at"]);
        })
        .await
}
