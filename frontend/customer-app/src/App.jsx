import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderTracking from './pages/OrderTracking';
import './App.css';

function App() {
  const [cart, setCart] = useState([]);
  const [tableNumber, setTableNumber] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Get and validate table number from URL
  useEffect(() => {
    const initializeTable = () => {
      const params = new URLSearchParams(window.location.search);
      const tableParam = params.get('table');
      
      if (tableParam) {
        const tableNum = parseInt(tableParam, 10);
        
        // Validate table number (1-100 range)
        if (!isNaN(tableNum) && tableNum > 0 && tableNum <= 100) {
          setTableNumber(tableNum);
          localStorage.setItem('tableNumber', tableNum.toString());
        } else {
          console.error('Invalid table number');
          localStorage.removeItem('tableNumber');
        }
      } else {
        // Try to get from localStorage
        const savedTable = localStorage.getItem('tableNumber');
        if (savedTable) {
          const tableNum = parseInt(savedTable, 10);
          if (!isNaN(tableNum) && tableNum > 0) {
            setTableNumber(tableNum);
          } else {
            localStorage.removeItem('tableNumber');
          }
        }
      }
      
      setIsLoading(false);
    };

    initializeTable();
  }, []);

  // Load cart from localStorage with expiration check
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      const cartTimestamp = localStorage.getItem('cartTimestamp');
      
      if (savedCart && cartTimestamp) {
        const timeDiff = Date.now() - parseInt(cartTimestamp, 10);
        const twoHours = 2 * 60 * 60 * 1000; // 2 hours in milliseconds
        
        // Clear cart if older than 2 hours
        if (timeDiff > twoHours) {
          localStorage.removeItem('cart');
          localStorage.removeItem('cartTimestamp');
          setCart([]);
        } else {
          const parsedCart = JSON.parse(savedCart);
          // Validate cart structure
          if (Array.isArray(parsedCart)) {
            setCart(parsedCart);
          }
        }
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      localStorage.removeItem('cart');
      localStorage.removeItem('cartTimestamp');
    }
  }, []);

  // Save cart to localStorage with timestamp
  useEffect(() => {
    if (cart.length > 0) {
      try {
        localStorage.setItem('cart', JSON.stringify(cart));
        localStorage.setItem('cartTimestamp', Date.now().toString());
      } catch (error) {
        console.error('Error saving cart:', error);
      }
    } else {
      localStorage.removeItem('cart');
      localStorage.removeItem('cartTimestamp');
    }
  }, [cart]);

  const addToCart = (item) => {
    if (!item || !item._id || !item.name || !item.price) {
      console.error('Invalid item:', item);
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem._id === item._id);
      
      if (existingItem) {
        // Max quantity per item: 20
        if (existingItem.quantity >= 20) {
          alert('Maximum quantity (20) reached for this item');
          return prevCart;
        }
        
        return prevCart.map(cartItem =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      
      // Max unique items in cart: 30
      if (prevCart.length >= 30) {
        alert('Cart is full (30 items max)');
        return prevCart;
      }
      
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    // Max quantity per item: 20
    if (newQuantity > 20) {
      alert('Maximum quantity (20) reached');
      return;
    }

    setCart(prevCart =>
      prevCart.map(item =>
        item._id === itemId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const removeFromCart = (itemId) => {
    setCart(prevCart => prevCart.filter(item => item._id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
    localStorage.removeItem('cartTimestamp');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <MenuPage
              cart={cart}
              addToCart={addToCart}
              cartCount={cartCount}
              cartTotal={cartTotal}
              tableNumber={tableNumber}
            />
          }
        />
        <Route
          path="/cart"
          element={
            tableNumber ? (
              <CartPage
                cart={cart}
                updateQuantity={updateQuantity}
                removeFromCart={removeFromCart}
                clearCart={clearCart}
                cartTotal={cartTotal}
                tableNumber={tableNumber}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/confirmation"
          element={<OrderConfirmation clearCart={clearCart} />}
        />
        <Route
          path="/tracking/:orderId"
          element={<OrderTracking />}
        />
        {/* Catch all - redirect to menu */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;