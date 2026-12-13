use laravel::config::Section;
use serde::Serialize;

#[derive(Debug, Clone, Section, Serialize)]
pub struct Store {
    #[env("SHOP_NAME", default = "KDX Store")]
    pub name: String,
    #[env("SHOP_PHONE", default = "+94 77 123 4567")]
    pub phone: String,
    #[env("SHOP_EMAIL", default = "support@kdxstore.lk")]
    pub email: String,
    #[env("SHOP_ADDRESS", default = "123 Galle Road, Colombo 03, Sri Lanka")]
    pub address: String,
    #[env("SHOP_HOURS", default = "Mon-Sat, 9.00 AM - 6.00 PM")]
    pub hours: String,
    #[env("BUSINESS_REG_NO", default = "")]
    pub business_reg_no: String,
    #[env("BANK_NAME", default = "Commercial Bank")]
    pub bank_name: String,
    #[env("BANK_BRANCH", default = "Colombo 07")]
    pub bank_branch: String,
    #[env("BANK_ACCOUNT_NAME", default = "KDX Store (Pvt) Ltd")]
    pub bank_account_name: String,
    #[env("BANK_ACCOUNT_NUMBER", default = "8001 2345 6789")]
    pub bank_account_number: String,
    #[env("FREE_DELIVERY_THRESHOLD", default = 5000)]
    pub free_delivery_threshold: i64,
}
