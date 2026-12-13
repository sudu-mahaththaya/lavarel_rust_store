// My first Rust programs — from the Zero to Hero tutorial (Meet Rust Gently).
// Compile and run with:  rustc hello.rs && ./hello
// (On Windows, run:  .\hello.exe)

fn add_delivery(price: i32, fee: i32) -> i32 {
    price + fee
}

fn main() {
    // Boxes for values (variables)
    let shop_name = "KDX Store";
    let price = 4950;
    println!("{} costs Rs {}", shop_name, price);

    // Maths
    let delivery = 350;
    let total = price + delivery;
    println!("Total to pay: Rs {}", total);

    // If / else — choosing a path
    let stock = 25;
    if stock > 0 {
        println!("In stock — you can buy it!");
    } else {
        println!("Sorry, finished.");
    }

    // For loop — repeating steps
    for day in 1..=3 {
        println!("Delivery day {}", day);
    }

    // A list on a shelf
    let products = vec!["Shoes", "Hat", "Watch"];
    for product in &products {
        println!("We sell: {}", product);
    }

    // A pocket recipe (function)
    println!("Pay with function: Rs {}", add_delivery(4950, 350));

    // Mission: free delivery over Rs 5000
    let cart_total = 5300;
    if cart_total >= 5000 {
        println!("You earned FREE delivery! 🎉");
    } else {
        println!("Add Rs {} more for FREE delivery.", 5000 - cart_total);
    }
}
