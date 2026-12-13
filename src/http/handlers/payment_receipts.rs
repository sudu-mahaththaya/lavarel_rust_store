use laravel::auth::Auth;
use laravel::http::UploadedFile;
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::orders;
use crate::models::{PaymentStatus, User};

#[laravel::input]
#[validate(anyone)]
pub struct UploadReceipt {
    pub token: Option<String>,
    #[validate(max_length(255))]
    pub bank_reference: Option<String>,
    #[validate(required, mimes("jpg", "jpeg", "png", "pdf", "webp"), max_kilobytes(5120))]
    pub receipt: UploadedFile,
}

pub async fn store(
    auth: Auth<User>,
    Params(order_number): Params<String>,
    Valid(form): Valid<UploadReceipt>,
) -> laravel::Result<Redirect> {
    let mut order = orders::find_by_number(&order_number).await?;
    let user = auth.user().await?;
    if !orders::can_view(&order, user.as_ref(), form.token.as_deref()) {
        return Err(laravel::abort(404));
    }
    if !order.is_bank_transfer() {
        invalid!(receipt => "Receipts can only be uploaded for bank transfer orders.");
    }
    if order.payment_status == PaymentStatus::Paid {
        invalid!(receipt => "This order is already paid.");
    }

    let name = form.receipt.client_name().to_owned();
    let path = form.receipt.store("receipts").await?;

    update!(order {
        receipt_path: Some(path),
        receipt_original_name: Some(name),
        bank_reference: form.bank_reference,
        receipt_uploaded_at: Some(laravel::now()),
        payment_status: PaymentStatus::ReceiptUploaded,
    })
    .await?;

    let _ = crate::support::notify::notify_order(
        &order,
        "Bank receipt received",
        format!(
            "We received your bank receipt for order {}. We will verify it shortly.",
            order.order_number
        ),
    )
    .await;

    Ok(Redirect::back().with("status", "Receipt uploaded. We will verify it and confirm your order."))
}
