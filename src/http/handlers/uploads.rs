use laravel::prelude::*;
use laravel::storage::{self, FileResponse};

pub async fn show(Params(filename): Params<String>) -> laravel::Result<FileResponse> {
    if filename.contains('/') || filename.contains('\\') || filename.contains("..") {
        return Err(laravel::abort(404));
    }
    storage::response(&format!("products/{filename}"))
}
