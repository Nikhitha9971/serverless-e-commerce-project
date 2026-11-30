
const API_URL =
"https://rehs8b7jua.execute-api.ap-southeast-2.amazonaws.com/products";

const ORDER_API_URL =
"https://rehs8b7jua.execute-api.ap-southeast-2.amazonaws.com/orders";

let products = [];
let cart = [];

const productImages = {
    P101: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600",
    P102: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600",
    P103: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    P104: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600"
};

async function showProducts() {
    const container = document.getElementById("products-list");
    container.innerHTML = "Loading products...";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();
        container.innerHTML = "";

        products.forEach(product => {
            const image = productImages[product.productId] ||
                "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600";

            container.innerHTML += `
                <div class="product">
                    <img class="product-image"
                         src="${image}"
                         alt="${product.name}"
                         onerror="this.src='https://placehold.co/600x400?text=Product'">

                    <h3>${product.name}</h3>
                    <p class="price">₹${product.price}</p>
                    <p>Available stock: ${product.stock}</p>

                    <button onclick="addToCart('${product.productId}')">
                        Add to Cart 🛒
                    </button>
                </div>
            `;
        });

    } catch (error) {
        container.innerHTML = "Unable to load products. Please try again.";
        console.error(error);
    }
}

function addToCart(id) {
    const product = products.find(p => p.productId === id);

    if (!product) return;

    const existing = cart.find(item => item.productId === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    document.getElementById("message").innerText =
        product.name + " added to cart!";

    showCart();
}

function showCart() {
    const cartDiv = document.getElementById("cart-items");
    const totalDiv = document.getElementById("cart-total");

    if (cart.length === 0) {
        cartDiv.innerHTML = "Your cart is empty.";
        totalDiv.innerText = "Total: ₹0";
        return;
    }

    let total = 0;
    cartDiv.innerHTML = "";

    cart.forEach((product, index) => {
        const subtotal = Number(product.price) * product.quantity;
        total += subtotal;

        cartDiv.innerHTML += `
            <div class="cart-row">
                <div>
                    <strong>${product.name}</strong>
                    <p>₹${product.price} × ${product.quantity} = ₹${subtotal}</p>
                </div>
                <button class="remove-button"
                        onclick="removeItem(${index})">
                    Remove
                </button>
            </div>
        `;
    });

    totalDiv.innerText = "Total: ₹" + total;
}

function removeItem(index) {
    cart.splice(index, 1);
    showCart();
}

async function placeOrder() {
    if (cart.length === 0) {
        document.getElementById("message").innerText =
            "Please add products first.";
        return;
    }

    const total = cart.reduce(
        (sum, product) =>
            sum + Number(product.price) * product.quantity,
        0
    );

    const order = {
        customerName: "Guest",
        items: cart.map(product => ({
            productId: product.productId,
            name: product.name,
            price: Number(product.price),
            quantity: product.quantity
        })),
        total: total
    };

    const message = document.getElementById("message");
    message.innerText = "Placing your order...";

    try {
        const response = await fetch(ORDER_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Order failed");
        }

        message.innerText =
            "Order placed successfully! Order ID: " + result.orderId;

        cart = [];
        showCart();

    } catch (error) {
        message.innerText = "Unable to place order: " + error.message;
        console.error(error);
    }
}

showProducts();
showCart();
