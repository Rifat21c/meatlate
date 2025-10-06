// Checkout.js - Connects the meat.html checkout form with localStorage backend

// Handle checkout form submission
document.addEventListener('DOMContentLoaded', function() {
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }
});

// Handle checkout form submission
function handleCheckoutSubmit(event) {
  event.preventDefault();
  
  // Get form data
  const form = event.target;
  const name = form.querySelector('#full-name').value;
  const email = form.querySelector('#email').value;
  const phone = form.querySelector('#phone').value;
  const address = form.querySelector('#address').value;
  const city = form.querySelector('#city').value;
  const zip = form.querySelector('#zip').value;
  const cardNumber = form.querySelector('#card-number').value;
  const expiry = form.querySelector('#expiry').value;
  
  // Get cart items
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  if (cart.length === 0) {
    showNotification('Your cart is empty', 'error');
    return;
  }
  
  // Calculate total
  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  // Create order object
  const orderData = {
    user: { 
      name, 
      email,
      phone
    },
    items: cart.map(item => ({
      name: item.name,
      quantity: item.qty,
      price: item.price
    })),
    total,
    status: 'pending',
    shippingAddress: {
      name: name,
      street: address,
      city: city,
      state: "Not provided",
      zipCode: zip,
      country: 'USA'
    },
    paymentMethod: `Credit Card (${cardNumber.slice(-4)})`,
    createdAt: new Date().toISOString()
  };
  
  // Save order using the createOrder function from admin-backend.js
  try {
    // Use createOrder function if available, otherwise fallback to direct localStorage
    if (typeof createOrder === 'function') {
      createOrder(orderData);
    } else if (typeof OrderManager !== 'undefined' && OrderManager.createOrder) {
      OrderManager.createOrder(orderData);
    } else {
      // Fallback: direct localStorage manipulation
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      // Generate a new order ID
      const newOrderId = `ord-${String(orders.length + 1).padStart(3, '0')}`;
      orderData.id = newOrderId;
      orders.push(orderData);
      localStorage.setItem('orders', JSON.stringify(orders));
    }
    
    // Clear cart
    localStorage.setItem('cart', '[]');
    
    // Show success message
    showNotification('Order placed successfully!');
    
    // Redirect to home page after a delay
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 2000);
  } catch (error) {
    console.error('Error creating order:', error);
    showNotification('Failed to place order. Please try again.', 'error');
  }
}

// Helper function to show notifications
function showNotification(message, type = 'success') {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background-color: ${type === 'success' ? '#28a745' : '#dc3545'};
    color: white;
    padding: 15px 25px;
    border-radius: 5px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    z-index: 1003;
    transition: all 0.3s ease;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}