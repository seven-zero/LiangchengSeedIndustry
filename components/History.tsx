import React from 'react';
import { Order } from '../types';
import { FileText, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface HistoryProps {
  orders: Order[];
}

const History: React.FC<HistoryProps> = ({ orders }) => {
  // Sort by date desc
  const sortedOrders = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
       <div>
          <h1 className="text-2xl font-bold text-slate-900">订单记录</h1>
          <p className="text-slate-500 text-sm">查看所有历史交易明细。</p>
       </div>

       <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
                    <tr>
                        <th className="p-4">订单号</th>
                        <th className="p-4">类型</th>
                        <th className="p-4">时间</th>
                        <th className="p-4">商品详情</th>
                        <th className="p-4 text-right">金额</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {sortedOrders.map(order => (
                        <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-mono text-slate-600">#{order.id}</td>
                            <td className="p-4">
                                {order.type === 'OUT' ? (
                                    <span className="inline-flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded text-xs font-medium">
                                        <ArrowUpRight size={12} /> 销售
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs font-medium">
                                        <ArrowDownLeft size={12} /> 进货
                                    </span>
                                )}
                            </td>
                            <td className="p-4 text-slate-600">
                                {new Date(order.date).toLocaleString('zh-CN')}
                            </td>
                            <td className="p-4 text-slate-700">
                                <div className="flex flex-col gap-1">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="text-xs">
                                            {item.productName} <span className="text-slate-400">x {item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            </td>
                            <td className="p-4 text-right font-medium text-slate-900">
                                ¥{order.totalAmount.toFixed(2)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
       </div>
    </div>
  );
};

export default History;