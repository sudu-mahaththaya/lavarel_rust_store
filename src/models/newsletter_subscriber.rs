use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct NewsletterSubscriber {
    pub id: u64,
    pub email: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(NewsletterSubscriber)]
pub struct NewsletterSubscriberFactory;

impl NewsletterSubscriberFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<NewsletterSubscriber> {
        create!(NewsletterSubscriber {
            email: fake.unique().email(),
        })
    }
}
