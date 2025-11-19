import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import History from './components/History';
import Dealers from './components/Dealers';
import AIChat from './components/AIChat';
import { Product, Order, Dealer } from './types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_DEALERS } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Global State simulating database
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [dealers, setDealers] = useState<Dealer[]>(INITIAL_DEALERS);

  // Handlers
  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => [...prev, newProduct]);
  };

  const handleAddDealer = (newDealer: Dealer) => {
      setDealers(prev => [...prev, newDealer]);
  };

  const handleCreateOrder = (order: Order) => {
    // 1. Add order to history
    setOrders(prev => [order, ...prev]);

    // 2. Update inventory stock
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        const orderItem = order.items.find(i => i.productId === p.id);
        if (orderItem) {
          const newStock = order.type === 'OUT' 
            ? p.stock - orderItem.quantity 
            : p.stock + orderItem.quantity;
          return { ...p, stock: newStock };
        }
        return p;
      });
    });
  };

  // Persist to local storage (optional simple persistence)
  useEffect(() => {
      const savedProducts = localStorage.getItem('ims_products');
      const savedOrders = localStorage.getItem('ims_orders');
      const savedDealers = localStorage.getItem('ims_dealers');
      
      if (savedProducts) setProducts(JSON.parse(savedProducts));
      if (savedOrders) setOrders(JSON.parse(savedOrders));
      if (savedDealers) setDealers(JSON.parse(savedDealers));
  }, []);

  useEffect(() => {
      localStorage.setItem('ims_products', JSON.stringify(products));
      localStorage.setItem('ims_orders', JSON.stringify(orders));
      localStorage.setItem('ims_dealers', JSON.stringify(dealers));
  }, [products, orders, dealers]);


  // Render View
  const renderView = () => {
    switch(currentView) {
      case 'dashboard':
        return <Dashboard products={products} orders={orders} />;
      case 'inventory':
        return <Inventory products={products} onAddProduct={handleAddProduct} onUpdateProduct={() => {}} />;
      case 'sales':
        return <Sales products={products} dealers={dealers} onCreateOrder={handleCreateOrder} />;
      case 'dealers':
        return <Dealers dealers={dealers} orders={orders} onAddDealer={handleAddDealer} />;
      case 'history':
        return <History orders={orders} />;
      default:
        return <Dashboard products={products} orders={orders} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen relative">
        <div className="max-w-7xl mx-auto">
            {renderView()}
        </div>
        {/* Global AI Chat Assistant */}
        <AIChat products={products} orders={orders} />
      </main>
    </div>
  );
};

export default App;