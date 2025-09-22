const connectButton = document.getElementById("connectWallet");
connectButton.addEventListener("click", async () => {
    if (window.ethereum) {
        try {
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            alert("Wallet Connected!");
        } catch (err) {
            alert("Failed to connect wallet");
        }
    } else {
        // Detect if on mobile
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (isMobile) {
            // Show MetaMask deep link for mobile users
            const dappUrl = encodeURIComponent(window.location.href.replace(/^https?:\/\//, ''));
            const metamaskAppDeepLink = `https://metamask.app.link/dapp/${dappUrl}`;
            if (confirm("MetaMask is not detected. On mobile, please open this site in the MetaMask app browser. Click OK to open in MetaMask app.")) {
                window.location.href = metamaskAppDeepLink;
            }
        } else {
            alert("Please install MetaMask extension for your browser!");
        }
    }
});

// Wait for DOM to load before attaching event listeners
document.addEventListener('DOMContentLoaded',() => {
    // Update: Separate event listeners for buy and add-to-cart buttons
    const buyButtons = document.querySelectorAll('.buy-btn');
    buyButtons.forEach(button => {
        button.addEventListener('click', handleBuyNowClick);
    });
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', handleAddToCartClick);
    });
    // Cart dropdown logic
    const cartElement = document.querySelector('.cart');
    if (cartElement) {
        let dropdown = document.createElement('div');
        dropdown.className = 'cart-dropdown';
        cartElement.appendChild(dropdown);
        cartElement.addEventListener('click', function (e) {
            e.stopPropagation();
            cartElement.classList.toggle('show');
            renderCartDropdown();
        });
        document.addEventListener('click', function () {
            cartElement.classList.remove('show');
        });
    }
    // Add event listener for clear cart button
    const clearCartBtn = document.querySelector('.clear-cart-btn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }
    // Add event listener for pay for cart button
    const payCartBtn = document.querySelector('.pay-cart-btn');
    if (payCartBtn) {
        payCartBtn.addEventListener('click', payForCart);
    }
});

function handleBuyNowClick(event) {
    const productName = event.target.closest('.product').querySelector('.product-name').textContent;
    const productPriceText = event.target.closest('.product').querySelector('.product-price').textContent;
    const productPriceEth = event.target.getAttribute('data-price');
    console.log(`You are buying: ${productName} for ${productPriceText}`);
    alert(`Proceeding to pay for ${productName} (${productPriceText})`);
    payWithEthereum(productPriceEth);
}

function addToCart(productName, productPriceText, productPriceEth) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({ name: productName, price: productPriceText, eth: productPriceEth });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function handleAddToCartClick(event) {
    const productName = event.target.closest('.product').querySelector('.product-name').textContent;
    const productPriceText = event.target.closest('.product').querySelector('.product-price').textContent;
    const productPriceEth = event.target.closest('.product').querySelector('.buy-btn').getAttribute('data-price');
    addToCart(productName, productPriceText, productPriceEth);
    alert(`Added ${productName} to the cart for ${productPriceText}`);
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

function clearCart() {
    localStorage.removeItem('cart');
    updateCartUI();
    renderCartDropdown();
    alert('Cart cleared!');
}

// Blockchain payment function (requires ethers.js and MetaMask):
async function payWithEthereum(price) {
    // Convert price to string and parse to Ether (assumes price is in ETH)
    const amountInWei = ethers.utils.parseEther(price.toString());
    if (window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        try {
            const tx = await signer.sendTransaction({
                to: "0xe11D59AADc08fe605487fB2ea761881DF63b699", // Replace with your receiving address
                value: amountInWei
            });
            alert("Transaction sent! Waiting for confirmation...");
            await tx.wait();
            alert("Purchase successful");
        } catch (err) {
            alert("Transaction failed");
        }
    } else {
        alert("Please install Metamask!");
    }
}

function showOrderReviewModal(cart, totalEth, onConfirm) {
    // Remove existing modal if present
    let oldModal = document.getElementById('orderReviewModal');
    if (oldModal) oldModal.remove();
    // Create modal
    const modal = document.createElement('div');
    modal.id = 'orderReviewModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
      <div style="background:#fff;padding:30px 20px;border-radius:10px;max-width:95vw;width:400px;box-shadow:0 8px 32px rgba(0,0,0,0.18);">
        <h2 style="margin-top:0;color:#007BFF;">Order Review</h2>
        <ul style="list-style:none;padding:0;max-height:200px;overflow-y:auto;">
          ${cart.map(item => `<li style='margin-bottom:8px;'><b>${item.name}</b> <span style='float:right;'>${item.price}</span></li>`).join('')}
        </ul>
        <hr/>
        <div style="font-size:1.1em;margin-bottom:10px;">Total: <b>${totalEth} ETH</b></div>
        <button id="confirmOrderBtn" style="background:#007BFF;color:#fff;padding:10px 20px;border:none;border-radius:5px;cursor:pointer;">Confirm & Pay</button>
        <button id="cancelOrderBtn" style="margin-left:10px;background:#eee;color:#333;padding:10px 20px;border:none;border-radius:5px;cursor:pointer;">Cancel</button>
      </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('cancelOrderBtn').onclick = () => modal.remove();
    document.getElementById('confirmOrderBtn').onclick = () => {
        modal.remove();
        onConfirm();
    };
}

async function payForCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    let totalEth = 0;
    cart.forEach(item => {
        totalEth += parseFloat(item.eth || 0);
    });
    if (totalEth === 0) {
        alert('No valid ETH value in cart!');
        return;
    }
    // Show order review modal before payment
    showOrderReviewModal(cart, totalEth, async () => {
        if (!window.ethereum) {
            alert('MetaMask is not detected!');
            return;
        }
        try {
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const amountInWei = ethers.utils.parseEther(totalEth.toString());
            const tx = await signer.sendTransaction({
                to: "0xe11D59AADc08fe605487fB2ea761881DF63b699", // Replace with your receiving address
                value: amountInWei
            });
            // Show confirmation modal with tx hash
            showPaymentConfirmation(tx.hash);
            await tx.wait();
            clearCart();
        } catch (err) {
            alert('Transaction failed');
        }
    });
}

function showPaymentConfirmation(txHash) {
    // Remove existing modal if present
    let oldModal = document.getElementById('orderReviewModal');
    if (oldModal) oldModal.remove();
    const modal = document.createElement('div');
    modal.id = 'orderReviewModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
      <div style="background:#fff;padding:30px 20px;border-radius:10px;max-width:95vw;width:400px;box-shadow:0 8px 32px rgba(0,0,0,0.18);text-align:center;">
        <h2 style="margin-top:0;color:#007BFF;">Payment Sent!</h2>
        <div style="margin-bottom:10px;">Your transaction has been sent for processing.</div>
        <div style="word-break:break-all;font-size:0.95em;margin-bottom:10px;">Tx Hash:<br><a href='https://etherscan.io/tx/${txHash}' target='_blank' style='color:#007BFF;'>${txHash}</a></div>
        <button id="closeConfirmationBtn" style="background:#007BFF;color:#fff;padding:10px 20px;border:none;border-radius:5px;cursor:pointer;">Close</button>
      </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('closeConfirmationBtn').onclick = () => modal.remove();
}