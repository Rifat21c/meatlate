// Client-side backend for order management using localStorage
// This replaces the server-side functionality for GitHub Pages hosting

// Sample data structure for orders
const sampleOrders = [
  {
    id: "ord-001",
    user: {
      name: "John Smith",
      email: "john@example.com",
      phone: "555-123-4567"
    },
    items: [
      { name: "Premium Ribeye Steak", quantity: 2, price: 29.99 },
      { name: "Organic Chicken Breast", quantity: 1, price: 15.99 }
    ],
    total: 75.97,
    status: "pending",
    shippingAddress: {
      name: "John Smith",
      street: "123 Main St",
      city: "Anytown",
      state: "CA",
      zipCode: "12345",
      country: "USA"
    },
    paymentMethod: "Credit Card",
    createdAt: new Date("2023-09-15T10:30:00").toISOString()
  },
  {
    id: "ord-002",
    user: {
      name: "Sarah Johnson",
      email: "sarah@example.com",
      phone: "555-987-6543"
    },
    items: [
      { name: "Grass-fed Ground Beef", quantity: 3, price: 12.99 },
      { name: "Lamb Chops", quantity: 2, price: 24.99 }
    ],
    total: 88.95,
    status: "confirmed",
    shippingAddress: {
      name: "Sarah Johnson",
      street: "456 Oak Ave",
      city: "Somewhere",
      state: "NY",
      zipCode: "67890",
      country: "USA"
    },
    paymentMethod: "PayPal",
    createdAt: new Date("2023-09-16T14:45:00").toISOString()
  },
  {
    id: "ord-003",
    user: {
      name: "Michael Brown",
      email: "michael@example.com",
      phone: "555-456-7890"
    },
    items: [
      { name: "Premium Ribeye Steak", quantity: 1, price: 29.99 },
      { name: "Organic Chicken Breast", quantity: 2, price: 15.99 },
      { name: "Wild-caught Salmon", quantity: 1, price: 22.99 }
    ],
    total: 84.96,
    status: "shipped",
    shippingAddress: {
      name: "Michael Brown",
      street: "789 Pine Blvd",
      city: "Elsewhere",
      state: "TX",
      zipCode: "54321",
      country: "USA"
    },
    paymentMethod: "Credit Card",
    createdAt: new Date("2023-09-17T09:15:00").toISOString()
  }
];

// Initialize localStorage with sample data if empty
function initializeOrderStorage() {
  if (!localStorage.getItem('orders')) {
    localStorage.setItem('orders', JSON.stringify(sampleOrders));
  }
}

// Get all orders with optional filtering and pagination
function getOrders(filters = {}, page = 1, limit = 10) {
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  
  // Apply filters
  let filteredOrders = orders;
  
  if (filters.status && filters.status !== 'all') {
    filteredOrders = filteredOrders.filter(order => order.status === filters.status);
  }
  
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filteredOrders = filteredOrders.filter(order => 
      order.id.toLowerCase().includes(searchTerm) ||
      order.user.name.toLowerCase().includes(searchTerm) ||
      order.user.email.toLowerCase().includes(searchTerm)
    );
  }
  
  // Sort by date (newest first)
  filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
  
  return {
    orders: paginatedOrders,
    totalOrders: filteredOrders.length,
    totalPages: Math.ceil(filteredOrders.length / limit),
    currentPage: page
  };
}

// Get a single order by ID
function getOrderById(orderId) {
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  return orders.find(order => order.id === orderId);
}

// Update order status
function updateOrderStatus(orderId, newStatus) {
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  const orderIndex = orders.findIndex(order => order.id === orderId);
  
  if (orderIndex !== -1) {
    orders[orderIndex].status = newStatus;
    localStorage.setItem('orders', JSON.stringify(orders));
    return true;
  }
  
  return false;
}

// Create a new order
function createOrder(orderData) {
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  
  // Generate a new order ID
  const newOrderId = `ord-${String(orders.length + 1).padStart(3, '0')}`;
  
  const newOrder = {
    id: newOrderId,
    ...orderData,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  orders.push(newOrder);
  localStorage.setItem('orders', JSON.stringify(orders));
  
  return newOrder;
}

// Delete an order (for testing purposes)
function deleteOrder(orderId) {
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  const updatedOrders = orders.filter(order => order.id !== orderId);
  
  localStorage.setItem('orders', JSON.stringify(updatedOrders));
  return updatedOrders.length < orders.length;
}

// Export functions for use in other files
window.OrderManager = {
  initializeOrderStorage,
  getOrders,
  getOrderById,
  updateOrderStatus,
  createOrder,
  deleteOrder
};