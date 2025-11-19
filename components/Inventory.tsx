import React, { useState } from 'react';
import { Product, Category } from '../types';
import { Plus, Search, Edit2, Trash2, AlertCircle, ImageIcon } from 'lucide-react';

interface InventoryProps {
  products: Product[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void; // Placeholder for full CRUD
}

const Inventory: React.FC<InventoryProps> = ({ products, onAddProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Product State
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    category: Category.OTHER,
    stock: 0,
    price: 0,
    cost: 0,
    minStockThreshold: 10,
    image: ''
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.includes(searchTerm)
  );

  const handleSave = () => {
    if (!newProduct.name || !newProduct.price) return;

    const product: Product = {
      id: Date.now().toString(),
      name: newProduct.name,
      category: newProduct.category as Category,
      price: Number(newProduct.price),
      cost: Number(newProduct.cost),
      stock: Number(newProduct.stock),
      minStockThreshold: Number(newProduct.minStockThreshold),
      image: newProduct.image
    };

    onAddProduct(product);
    setIsModalOpen(false);
    setNewProduct({ category: Category.OTHER, stock: 0, price: 0, cost: 0, minStockThreshold: 10, image: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">库存管理</h1>
          <p className="text-slate-500 text-sm">管理种子批次、价格及库存数量。</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus size={18} />
          <span>新增种子/商品</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-4">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
                type="text" 
                placeholder="搜索商品名称或分类..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm uppercase tracking-wider">
                <th className="p-4 w-16">图片</th>
                <th className="p-4 font-medium">商品名称</th>
                <th className="p-4 font-medium">分类</th>
                <th className="p-4 font-medium text-right">售价</th>
                <th className="p-4 font-medium text-right">成本</th>
                <th className="p-4 font-medium text-center">库存</th>
                <th className="p-4 font-medium text-center">状态</th>
                <th className="p-4 font-medium text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors text-sm text-slate-700">
                  <td className="p-4">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                          {product.image ? (
                              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={16}/></div>
                          )}
                      </div>
                  </td>
                  <td className="p-4 font-medium text-slate-900">{product.name}</td>
                  <td className="p-4">
                      <span className="px-2 py-1 bg-slate-100 rounded-full text-xs text-slate-600">
                          {product.category}
                      </span>
                  </td>
                  <td className="p-4 text-right">¥{product.price}</td>
                  <td className="p-4 text-right text-slate-500">¥{product.cost}</td>
                  <td className="p-4 text-center font-medium">{product.stock}</td>
                  <td className="p-4 text-center">
                    {product.stock <= product.minStockThreshold ? (
                        <div className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-xs font-medium">
                            <AlertCircle size={12} /> 库存不足
                        </div>
                    ) : (
                        <div className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-xs font-medium">
                            充足
                        </div>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                        <button className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-emerald-600">
                            <Edit2 size={16} />
                        </button>
                        <button className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-red-600">
                            <Trash2 size={16} />
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                  <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                          未找到相关商品
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
                <div className="p-6 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-900">新增商品</h3>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">商品名称</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                            value={newProduct.name || ''}
                            onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">图片链接 (URL)</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none font-mono text-xs"
                            placeholder="https://example.com/image.jpg"
                            value={newProduct.image || ''}
                            onChange={e => setNewProduct({...newProduct, image: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">分类</label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                value={newProduct.category}
                                onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})}
                            >
                                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">初始库存</label>
                             <input 
                                type="number" 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                value={newProduct.stock}
                                onChange={e => setNewProduct({...newProduct, stock: parseInt(e.target.value)})}
                            />
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">销售价格</label>
                             <input 
                                type="number" 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                value={newProduct.price}
                                onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">进货成本</label>
                             <input 
                                type="number" 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                value={newProduct.cost}
                                onChange={e => setNewProduct({...newProduct, cost: parseFloat(e.target.value)})}
                            />
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button 
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleSave}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                        保存
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;