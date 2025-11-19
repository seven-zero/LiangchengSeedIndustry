import React, { useState, useMemo } from 'react';
import { Product, Order, OrderItem, Dealer } from '../types';
import { Search, ShoppingCart, Trash2, Plus, Minus, CheckCircle2, ImageOff, User, MapPin } from 'lucide-react';

interface SalesProps {
  products: Product[];
  dealers: Dealer[];
  onCreateOrder: (order: Order) => void;
}

const Sales: React.FC<SalesProps> = ({ products, dealers, onCreateOrder }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedDealerId, setSelectedDealerId] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState('');

  const filteredProducts = useMemo(() => {
     return products.filter(p => 
        (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.includes(searchTerm))
        && p.stock > 0 // Only show items in stock
     );
  }, [products, searchTerm]);

  const addToCart = (product: Product) => {
    setCart(prev => {
        const existing = prev.find(item => item.productId === product.id);
        if (existing) {
            if (existing.quantity >= product.stock) return prev; // Limit by stock
            return prev.map(item => 
                item.productId === product.id 
                ? { ...item, quantity: item.quantity + 1 } 
                : item
            );
        }
        return [...prev, { productId: product.id, productName: product.name, quantity: 1, priceAtSale: product.price }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
      setCart(prev => prev.map(item => {
          if (item.productId === productId) {
              const product = products.find(p => p.id === productId);
              const maxStock = product ? product.stock : 0;
              const newQty = Math.max(1, Math.min(item.quantity + delta, maxStock));
              return { ...item, quantity: newQty };
          }
          return item;
      }));
  };

  const removeFromCart = (productId: string) => {
      setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.priceAtSale * item.quantity), 0);

  const handleCheckout = () => {
      if (cart.length === 0) return;
      
      const newOrder: Order = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          type: 'OUT',
          items: [...cart],
          totalAmount: cartTotal,
          dealerId: selectedDealerId || undefined
      };

      onCreateOrder(newOrder);
      setCart([]);
      setSelectedDealerId('');
      setSuccessMsg('订单创建成功！');
      setTimeout(() => setSuccessMsg(''), 3000);
  };

  const selectedDealer = dealers.find(d => d.id === selectedDealerId);

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col lg:flex-row gap-6">
      {/* Left: Product Grid */}
      <div className="flex-1 flex flex-col space-y-4">
         <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text" 
                    placeholder="搜索商品添加至购物车..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border-none bg-slate-50 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
            </div>
         </div>

         <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
            {filteredProducts.map(product => (
                <div 
                    key={product.id} 
                    onClick={() => addToCart(product)}
                    className="bg-white rounded-xl border border-slate-200 cursor-pointer hover:border-indigo-500 hover:shadow-lg transition-all group flex flex-col overflow-hidden h-full"
                >
                    <div className="h-40 bg-slate-100 relative overflow-hidden">
                        {product.image ? (
                           <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center text-slate-300">
                               <ImageOff size={32} />
                           </div>
                        )}
                        <div className="absolute top-2 left-2">
                             <span className="text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full uppercase tracking-wide">{product.category}</span>
                        </div>
                        <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold text-slate-700 shadow-sm">
                            库存: {product.stock}
                        </div>
                    </div>
                    
                    <div className="p-4 flex flex-col justify-between flex-1">
                        <div>
                            <h3 className="font-medium text-slate-800 mb-1 line-clamp-2 leading-tight h-10">{product.name}</h3>
                        </div>
                        <div className="mt-3 flex justify-between items-end">
                            <span className="text-lg font-bold text-indigo-600">¥{product.price}</span>
                            <button className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-colors">
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
             {filteredProducts.length === 0 && (
                 <div className="col-span-full flex flex-col items-center justify-center text-slate-400 mt-20">
                     <Search size={48} className="mb-4 opacity-20" />
                     <p>未找到商品，请尝试其他关键词</p>
                 </div>
             )}
         </div>
      </div>

      {/* Right: Cart */}
      <div className="w-full lg:w-96 bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-full">
         <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
             <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                 <ShoppingCart size={20} />
                 当前订单
             </h2>
             <span className="text-sm text-slate-500">{cart.reduce((acc, i) => acc + i.quantity, 0)} 件商品</span>
         </div>

         {/* Dealer Selector */}
         <div className="px-6 py-3 bg-slate-50/50 border-b border-slate-100">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">选择客户/经销商 (可选)</label>
            <div className="relative">
                <select 
                    value={selectedDealerId}
                    onChange={(e) => setSelectedDealerId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                    <option value="">-- 散客 / 零售 --</option>
                    {dealers.map(d => (
                        <option key={d.id} value={d.id}>{d.storeName} ({d.ownerName})</option>
                    ))}
                </select>
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
            {selectedDealer && (
                <div className="mt-2 flex items-start gap-2 text-xs text-slate-500 bg-indigo-50 p-2 rounded border border-indigo-100">
                    <MapPin size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                    <span>{selectedDealer.location} · {selectedDealer.phone}</span>
                </div>
            )}
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-3">
             {cart.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                     <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                        <ShoppingCart size={32} className="opacity-30" />
                     </div>
                     <p>购物车是空的</p>
                 </div>
             ) : (
                 cart.map(item => (
                     <div key={item.productId} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100 group hover:border-indigo-200 transition-colors">
                         <div className="flex-1">
                             <div className="font-medium text-slate-800 text-sm line-clamp-1">{item.productName}</div>
                             <div className="text-xs text-slate-500">¥{item.priceAtSale} x {item.quantity}</div>
                         </div>
                         <div className="flex items-center gap-3">
                             <div className="flex items-center bg-white rounded border border-slate-200">
                                 <button onClick={() => updateQuantity(item.productId, -1)} className="p-1 hover:bg-slate-100"><Minus size={14}/></button>
                                 <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                 <button onClick={() => updateQuantity(item.productId, 1)} className="p-1 hover:bg-slate-100"><Plus size={14}/></button>
                             </div>
                             <button onClick={() => removeFromCart(item.productId)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <Trash2 size={16} />
                             </button>
                         </div>
                     </div>
                 ))
             )}
         </div>

         <div className="p-6 bg-slate-50 border-t border-slate-200 rounded-b-xl">
             <div className="flex justify-between items-center mb-4">
                 <span className="text-slate-600">总计</span>
                 <span className="text-2xl font-bold text-slate-900">¥{cartTotal.toFixed(2)}</span>
             </div>
             <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className={`w-full py-3 rounded-lg font-bold shadow-lg transition-all flex justify-center items-center gap-2 ${
                    cart.length > 0 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-xl' 
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                }`}
             >
                {successMsg ? <CheckCircle2 size={20} /> : null}
                {successMsg || '确认收款'}
             </button>
         </div>
      </div>
    </div>
  );
};

export default Sales;