const connectButton = document.getElementById("connectWallet");
connectButton.addEventListener("click",async()=>{
    if (window.ethereum){
        try{
            await window.ethereum.request({method:'eth_requestAccounts'});
            alert("Wallet Connected!");
        } catch(err) {
            alert("Failed to connect wallet");
        }
    }else{
        alert("Please install MetaMask!")
    }
});

// Wait for DOM to load before attaching event listeners
document.addEventListener('DOMContentLoaded',() => {
    const buyButtons = document.querySelectorAll('.buy-btn');
    buyButtons.forEach(button => {
        button.addEventListener('click', handleBuyClick);
    });

    // Cart dropdown logic
    const cartElement = document.querySelector('.cart');
    if (cartElement) {
        // Create dropdown container if not present
        let dropdown = document.createElement('div');
        dropdown.className = 'cart-dropdown';
        cartElement.appendChild(dropdown);

        cartElement.addEventListener('click', function (e) {
            e.stopPropagation();
            cartElement.classList.toggle('show');
            renderCartDropdown();
        });
        // Hide dropdown when clicking outside
        document.addEventListener('click', function () {
            cartElement.classList.remove('show');
        });
    }
});

function handleBuyClick(event) {
    // Use textContent instead of textContext to get the text
    const productName = event.target.closest('.product').querySelector('.product-name').textContent;
    const productPriceText = event.target.closest('.product').querySelector('.product-price').textContent;
    // Get ETH value from data-price attribute (should be a number string like '0.01')
    const productPriceEth = event.target.getAttribute('data-price');
    console.log(`You have bought: ${productName} for ${productPriceText}`);
    addToCart(productName, productPriceText);
    // Add a space after 'Added' in the alert
    alert(`Added ${productName} to the cart for ${productPriceText}`);
    // Trigger blockchain payment with ETH value
    payWithEthereum(productPriceEth);
}

function addToCart(productName,productPrice) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({name:productName,price:productPrice});
    localStorage.setItem('cart',JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    // Use .cart-count or #cart-count depending on your HTML. Here, using .cart-count as an example.
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = cart.length;
    }
}

function renderCartDropdown() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const dropdown = document.querySelector('.cart-dropdown');
    if (!dropdown) return;
    if (cart.length === 0) {
        dropdown.innerHTML = '<h4>Your cart is empty</h4>';
        return;
    }
    let html = '<h4>Cart Items</h4><ul>';
    cart.forEach(item => {
        html += `<li><span>${item.name}</span> <span>${item.price}</span></li>`;
    });
    html += '</ul>';
    dropdown.innerHTML = html;
}

// Blockchain payment function (requires ethers.js and MetaMask):
async function payWithEthereum(price) {
    // Convert price to string and parse to Ether (assumes price is in ETH)
    const amountInWei = ethers.utils.parseEther(price.toString());
    if(window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        try{
            const tx = await signer.sendTransaction({
                to: "0xe11D59AADc08fe605487fB2ea761881DF63b699", // Replace with your receiving address
                value: amountInWei
            });
            alert("Transaction sent! Waiting for confirmation...");
            await tx.wait();
            alert("Purchase successful");
        } catch(err) {
            alert("Transaction failed");
        }
    } else {
        alert("Please install Metamask!");
    }
}