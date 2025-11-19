import React, { useState, useMemo } from 'react';
import { Dealer, Order } from '../types';
import { Search, MapPin, Phone, User, ArrowUpDown, Plus, Store, ChevronDown, ChevronUp, Calendar, Tag } from 'lucide-react';

interface DealersProps {
  dealers: Dealer[];
  orders: Order[];
  onAddDealer: (dealer: Dealer) => void;
}

type SortOption = 'revenue' | 'lastOrder' | 'name' | 'location';

const Dealers: React.FC<DealersProps> = ({ dealers, orders, onAddDealer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('revenue');
  const [expandedDealerId, setExpandedDealerId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Dealer Form State
  const [newDealer, setNewDealer] = useState<Partial<Dealer>>({
      storeName: '',
      ownerName: '',
      phone: '',
      location: '',
      mainWheatVarieties: '',
      mainCornVarieties: '',
      notes: ''
  });

  // Process Data (Calculate revenue, last order date)
  const dealerStats = useMemo(() => {
    return dealers.map(dealer => {
      const dealerOrders = orders.filter(o => o.dealerId === dealer.id && o.type === 'OUT');
      const totalRevenue = dealerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const lastOrderDate = dealerOrders.length > 0 
        ? new Date(Math.max(...dealerOrders.map(o => new Date(o.date).getTime())))
        : new Date(0); // Epoch if no orders
      
      return {
        ...dealer,
        totalRevenue,
        lastOrderDate,
        orders: dealerOrders
      };
    });
  }, [dealers, orders]);

  // Filter and Sort
  const processedDealers = useMemo(() => {
    let result = dealerStats.filter(d => 
      d.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      switch (sortBy) {
        case 'revenue': return b.totalRevenue - a.totalRevenue;
        case 'lastOrder': return b.lastOrderDate.getTime() - a.lastOrderDate.getTime();
        case 'name': return a.storeName.localeCompare(b.storeName);
        case 'location': return a.location.localeCompare(b.location);
        default: return 0;
      }
    });

    return result;
  }, [dealerStats, searchTerm, sortBy]);

  const handleAddSubmit = () => {
      if (!newDealer.storeName || !newDealer.ownerName) return;
      
      onAddDealer({
          id: Date.now().toString(),
          storeName: newDealer.storeName || '',
          ownerName: newDealer.ownerName || '',
          phone: newDealer.phone || '',
          location: newDealer.location || '',
          mainWheatVarieties: newDealer.mainWheatVarieties || '',
          mainCornVarieties: newDealer.mainCornVarieties || '',
          notes: newDealer.notes || ''
      });
      
      setIsModalOpen(false);
      setNewDealer({});
  };

  const toggleExpand = (id: string) => {
      setExpandedDealerId(expandedDealerId === id ? null : id);
  };

  return (
    <div className="space-y-6 animate-fade-in">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">经销商门店管理</h1>
          <p className="text-slate-500 text-sm">管理客户资料、进货记录及偏好。</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
        >
          <Plus size={18} />
          <span>新增经销商</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
                type="text" 
                placeholder="搜索门店、老板姓名或地址..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
              <ArrowUpDown size={18} className="text-slate-500" />
              <span className="text-sm text-slate-600">排序:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent outline-none text-sm font-medium text-slate-800"
              >
                  <option value="revenue">进货总额 (从高到低)</option>
                  <option value="lastOrder">最近进货时间</option>
                  <option value="name">门店名称</option>
                  <option value="location">地理位置</option>
              </select>
          </div>
      </div>

      {/* List */}
      <div className="grid gap-4">
          {processedDealers.map(dealer => (
              <div key={dealer.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden hover:border-indigo-300 transition-all">
                  <div 
                    className="p-5 flex flex-col md:flex-row gap-4 md:items-center cursor-pointer"
                    onClick={() => toggleExpand(dealer.id)}
                  >
                      {/* Avatar/Icon */}
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center text-indigo-600 shrink-0">
                          <Store size={24} />
                      </div>

                      {/* Main Info */}
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                              <h3 className="font-bold text-slate-800 text-lg">{dealer.storeName}</h3>
                              <div className="flex items-center gap-1 text-slate-500 text-sm mt-1">
                                  <User size={14} /> {dealer.ownerName}
                                  <span className="mx-1 text-slate-300">|</span>
                                  <Phone size={14} /> {dealer.phone}
                              </div>
                          </div>
                          
                          <div className="flex flex-col justify-center">
                              <div className="flex items-center gap-1 text-slate-600 text-sm">
                                  <MapPin size={14} className="text-slate-400" /> 
                                  {dealer.location}
                              </div>
                              <div className="text-xs text-slate-400 mt-1">
                                  {dealer.notes || '暂无备注'}
                              </div>
                          </div>

                          <div className="flex flex-col justify-center">
                                <div className="text-xs text-slate-500 mb-1">主营品种</div>
                                <div className="flex flex-wrap gap-1">
                                    {dealer.mainWheatVarieties && <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-100">麦: {dealer.mainWheatVarieties}</span>}
                                    {dealer.mainCornVarieties && <span className="text-[10px] bg-green-50 text-green-700 px-1.5 py-0.5 rounded border border-green-100">玉: {dealer.mainCornVarieties}</span>}
                                </div>
                          </div>

                          <div className="text-right flex flex-col justify-center">
                              <div className="text-sm text-slate-500">累计进货</div>
                              <div className="text-xl font-bold text-indigo-600">¥{dealer.totalRevenue.toLocaleString()}</div>
                          </div>
                      </div>

                      {/* Toggle Icon */}
                      <div className="text-slate-400">
                          {expandedDealerId === dealer.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                  </div>

                  {/* Expanded History */}
                  {expandedDealerId === dealer.id && (
                      <div className="bg-slate-50 border-t border-slate-200 p-5 animate-fade-in-down">
                          <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                              <Calendar size={16} /> 进货记录 ({dealer.orders.length})
                          </h4>
                          {dealer.orders.length > 0 ? (
                              <div className="overflow-x-auto">
                                  <table className="w-full text-sm text-left">
                                      <thead className="text-slate-500 font-medium border-b border-slate-200">
                                          <tr>
                                              <th className="pb-2">日期</th>
                                              <th className="pb-2">商品明细</th>
                                              <th className="pb-2 text-right">进货单价</th>
                                              <th className="pb-2 text-right">总额</th>
                                          </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-200">
                                          {dealer.orders.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(order => (
                                              <tr key={order.id} className="group hover:bg-slate-100">
                                                  <td className="py-2 text-slate-500 w-32">{new Date(order.date).toLocaleDateString()}</td>
                                                  <td className="py-2">
                                                      {order.items.map((item, idx) => (
                                                          <div key={idx} className="text-slate-700 flex justify-between max-w-xs">
                                                              <span>{item.productName} <span className="text-slate-400">x{item.quantity}</span></span>
                                                          </div>
                                                      ))}
                                                  </td>
                                                  <td className="py-2 text-right text-slate-600">
                                                      {order.items.map((item, idx) => (
                                                           <div key={idx}>¥{item.priceAtSale}</div>
                                                      ))}
                                                  </td>
                                                  <td className="py-2 text-right font-medium text-slate-900">¥{order.totalAmount}</td>
                                              </tr>
                                          ))}
                                      </tbody>
                                  </table>
                              </div>
                          ) : (
                              <p className="text-slate-400 text-sm">暂无历史进货记录。</p>
                          )}
                      </div>
                  )}
              </div>
          ))}
          {processedDealers.length === 0 && (
              <div className="text-center py-12 text-slate-400">没有找到符合条件的经销商。</div>
          )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in-up">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">新增经销商</h3>
                    <button onClick={() => setIsModalOpen(false)}><Plus className="rotate-45 text-slate-400" /></button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">门店名称 *</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newDealer.storeName}
                            onChange={e => setNewDealer({...newDealer, storeName: e.target.value})}
                            placeholder="例如：宏发农资服务站"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">老板姓名 *</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newDealer.ownerName}
                            onChange={e => setNewDealer({...newDealer, ownerName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">联系电话</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newDealer.phone}
                            onChange={e => setNewDealer({...newDealer, phone: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">地理位置</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newDealer.location}
                            onChange={e => setNewDealer({...newDealer, location: e.target.value})}
                            placeholder="乡镇/村名"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">主营小麦品种</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newDealer.mainWheatVarieties}
                            onChange={e => setNewDealer({...newDealer, mainWheatVarieties: e.target.value})}
                            placeholder="例如：济麦22"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">主营玉米品种</label>
                        <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newDealer.mainCornVarieties}
                            onChange={e => setNewDealer({...newDealer, mainCornVarieties: e.target.value})}
                            placeholder="例如：郑单958"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">备注</label>
                        <textarea 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none h-20"
                            value={newDealer.notes}
                            onChange={e => setNewDealer({...newDealer, notes: e.target.value})}
                        />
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
                        onClick={handleAddSubmit}
                        disabled={!newDealer.storeName || !newDealer.ownerName}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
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

export default Dealers;