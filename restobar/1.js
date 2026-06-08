
let cart = [];
let globalMenu = [];

async function loadMilkyWayMenu() {
    try {
        // PAALALA: Ibalik mo rito yung tamang port number ng API mo
        const apiUrl = 'https://localhost:7230/api/Menu'; 
        
        const response = await fetch(apiUrl);
        globalMenu = await response.json(); 
        
        // I-render lahat sa simula
        renderMenu(globalMenu);
    } catch (error) {
        console.error('Error fetching menu:', error);
    }
}

// Function para i-drawing ang menu sa HTML
function renderMenu(itemsToDisplay) {
    const menuList = document.querySelector('.menu-list');
    menuList.innerHTML = ''; 

    itemsToDisplay.forEach(item => {
        const li = document.createElement('li');
        li.className = 'menu-item';
        
        li.innerHTML = `
            <img src="${item.imageUrl}" alt="${item.name}" class="menu-image">
            <h3 class="name">${item.name}</h3>
            <p class="text" style="margin-bottom: 10px;">${item.description}</p>
            <span style="font-size: 0.8rem; background: #eee; padding: 3px 10px; border-radius: 10px; color: #555;">${item.category}</span>
            <h4 style="color: var(--secondary-color); margin-top: 10px;">₱${item.price.toFixed(2)}</h4>
            <button onclick="addToCart(${item.id})" style="margin-top: 15px; padding: 10px 20px; background: var(--dark-color); color: white; border: none; border-radius: 20px; cursor: pointer; transition: 0.3s;">
                <i class="fa-solid fa-cart-plus"></i> Add to Cart
            </button>
        `;
        menuList.appendChild(li);
    });
}

// BAGONG DAGDAG: Function para sa Filtering
function filterMenu(category) {
    // I-update ang kulay ng active button
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.style.background = 'white';
        btn.style.color = 'var(--dark-color)';
        btn.style.border = '1px solid var(--meduim-gray-color)';
    });

    const clickedBtn = event.target;
    clickedBtn.style.background = 'var(--secondary-color)';
    clickedBtn.style.color = 'white';
    clickedBtn.style.border = 'none';

    // I-filter ang listahan
    if (category === 'All') {
        renderMenu(globalMenu);
    } else {
        const filteredItems = globalMenu.filter(item => item.category === category);
        renderMenu(filteredItems);
    }
}

// (Panatilihin ang addToCart, updateCartUI, removeFromCart, at checkout sa ibaba nito)

// Logic kapag pinindot ang Add to Cart
function addToCart(itemId) {
    const item = globalMenu.find(i => i.id === itemId);
    if (item) {
        cart.push(item);
        updateCartUI();
        alert(`${item.name} added to cart!`);
    }
}

// Logic para i-drawing ulit yung listahan sa Cart Section
function updateCartUI() {
    const cartContainer = document.getElementById('cart-items');
    const totalDisplay = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p style="text-align: center; color: var(--meduim-gray-color);">Your cart is empty.</p>';
        totalDisplay.innerText = 'Total: ₱0.00';
        return;
    }

    cartContainer.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        cartContainer.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: var(--font-size-m);">
                <span><strong>${item.name}</strong></span>
                <span>
                    ₱${item.price.toFixed(2)} 
                    <button onclick="removeFromCart(${index})" style="color: red; background: none; border: none; cursor: pointer; margin-left: 15px; font-size: 1.2rem;">
                        <i class="fa-solid fa-circle-xmark"></i>
                    </button>
                </span>
            </div>
        `;
    });

    totalDisplay.innerText = `Total: ₱${total.toFixed(2)}`;
}

// Logic kapag gusto tanggalin yung order
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// Pinalitan natin ng "async" para makagamit ng fetch (HTTP POST)
async function checkout() {
    if(cart.length === 0) {
        alert("Wala ka pang order! Um-order ka muna.");
        return;
    }

    // I-compute ang total
    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);

    // I-package yung data base sa format ng OrderRequest.cs sa backend natin
    const orderData = {
        customerName: "Walk-in Guest", // Pwede niyong kunin ito sa isang Input field sa HTML in the future!
        cartItems: cart,
        totalAmount: totalAmount
    };

    try {
        // PAALALA: Palitan ulit ang XXXX ng totoong port number ng HTTPS niyo!
        const apiUrl = 'https://localhost:7230/api/Order'; 

        // Nagpapadala tayo ng data (POST method)
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData) // Kino-convert natin yung orderData as JSON text
        });

        if (response.ok) {
            // Kapag sumagot si C# ng "Ok()"
            const result = await response.json();
            
            // Ipakita ang success message na galing MISMO sa backend C#
            alert(`✅ ${result.message}\n🧾 Your Order ID is: #${result.orderId}\n💵 Total: ₱${result.totalPaid.toFixed(2)}`);
            
            // I-reset ang cart pagkatapos mag-order
            cart = []; 
            updateCartUI();
        } else {
            alert("❌ May problema sa pag-process ng order. Subukan ulit.");
        }
    } catch (error) {
        console.error("Checkout error:", error);
        alert("⚠️ Hindi maka-connect sa server. Siguraduhing naka-run ang Visual Studio.");
    }
}

document.addEventListener('DOMContentLoaded', loadMilkyWayMenu);
// Ilagay ito sa PINAKABABA ng 1.js
document.addEventListener("DOMContentLoaded", function() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, {
        threshold: 0.1 
    });

    const hiddenElements = document.querySelectorAll('.animate-on-scroll');
    hiddenElements.forEach((el) => observer.observe(el));
});