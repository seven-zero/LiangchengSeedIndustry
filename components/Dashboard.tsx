import React, { useState } from 'react';
import { Product, Order, DashboardStats } from '../types';
import { generateBusinessInsight } from '../services/geminiService';
import { TrendingUp, AlertTriangle, DollarSign, Package as PackageIcon, Sparkles, Loader2, Sprout, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  products: Product[];
  orders: Order[];
}

const Dashboard: React.FC<DashboardProps> = ({ products, orders }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Determine Season
  const currentMonth = new Date().getMonth() + 1;
  let seasonInfo = {
    title: '常规备货期',
    color: 'bg-blue-50 text-blue-700 border-blue-100',
    icon: Calendar,
    message: '当前为常规销售淡季，建议盘点库存，维护客户关系。'
  };

  if (currentMonth >= 3 && currentMonth <= 5) {
    seasonInfo = {
      title: '玉米种子销售旺季 (春播)',
      color: 'bg-green-50 text-green-700 border-green-100',
      icon: Sprout,
      message: '当前是玉米种子需求高峰！请重点关注玉米种子库存，确保不缺货。'
    };
  } else if (currentMonth >= 8 && currentMonth <= 10) {
    seasonInfo = {
      title: '小麦种子销售旺季 (秋播)',
      color: 'bg-amber-50 text-amber-700 border-amber-100',
      icon: Sprout,
      message: '当前是小麦种子需求高峰！请重点推销小麦品种，加快周转。'
    };
  }

  // Calculate Stats
  const stats: DashboardStats = {
    totalRevenue: orders
      .filter(o => o.type === 'OUT')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    totalStockValue: products.reduce((sum, p) => sum + (p.stock * p.cost), 0),
    lowStockCount: products.filter(p => p.stock <= p.minStockThreshold).length,
    totalProfit: orders
      .filter(o => o.type === 'OUT')
      .reduce((sum, o) => {
        const cost = o.items.reduce((iSum, item) => {
            const product = products.find(p => p.id === item.productId);
            return iSum + (product ? product.cost * item.quantity : 0);
        }, 0);
        return sum + (o.totalAmount - cost);
      }, 0),
  };

  // Simple Chart Data: Sales per Product
  const salesData = products.map(p => {
    const quantitySold = orders
        .filter(o => o.type === 'OUT')
        .flatMap(o => o.items)
        .filter(i => i.productId === p.id)
        .reduce((q, i) => q + i.quantity, 0);
    return { name: p.name, sales: quantitySold };
  }).filter(d => d.sales > 0);

  const handleAiAnalysis = async () => {
    setLoadingAi(true);
    const result = await generateBusinessInsight(products, orders);
    setAiAnalysis(result);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">智农经营概览</h1>
          <p className="text-slate-500 text-sm mt-1">实时掌握种子进销动态。</p>
        </div>
        <div className="flex gap-3">
             <button
              onClick={handleAiAnalysis}
              disabled={loadingAi}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2 rounded-lg shadow hover:shadow-lg transition-all disabled:opacity-70"
            >
              {loadingAi ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
              <span>AI 经营参谋</span>
            </button>
        </div>
      </header>

      {/* Seasonal Alert Banner */}
      <div className={`p-4 rounded-xl border flex items-start gap-4 ${seasonInfo.color}`}>
        <div className="p-2 bg-white/60 rounded-lg">
            <seasonInfo.icon size={24} />
        </div>
        <div>
            <h3 className="font-bold text-lg">{seasonInfo.title}</h3>
            <p className="text-sm opacity-90 mt-1">{seasonInfo.message}</p>
        </div>
      </div>

      {/* AI Insight Box */}
      {(aiAnalysis || loadingAi) && (
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-emerald-900 mb-2">
            <Sparkles className="text-emerald-600" size={20} />
            智农 AI 分析报告
          </h3>
          {loadingAi ? (
             <div className="flex items-center gap-2 text-emerald-700">
                 <span className="animate-pulse">正在结合季节性数据分析您的业务...</span>
             </div>
          ) : (
             <div className="prose prose-emerald text-slate-700 text-sm leading-relaxed whitespace-pre-line">
               {aiAnalysis}
             </div>
          )}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-sm font-medium">总销售额</span>
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                <DollarSign size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">¥{stats.totalRevenue.toLocaleString()}</div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-sm font-medium">预计毛利</span>
             <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <TrendingUp size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">¥{stats.totalProfit.toLocaleString()}</div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-sm font-medium">库存总值</span>
             <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <PackageIcon size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">¥{stats.totalStockValue.toLocaleString()}</div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-500 text-sm font-medium">库存预警</span>
             <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                <AlertTriangle size={20} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats.lowStockCount} <span className="text-sm font-normal text-slate-400">种商品</span></div>
        </div>
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-6">热销种子/农资排行</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} fontSize={12} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="sales" fill="#059669" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-800 mb-4">缺货提醒</h3>
             <div className="space-y-3">
                 {products.filter(p => p.stock <= p.minStockThreshold).length === 0 ? (
                     <p className="text-slate-500 text-sm">库存状况良好。</p>
                 ) : (
                     products.filter(p => p.stock <= p.minStockThreshold).slice(0,5).map(p => (
                         <div key={p.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                             <div>
                                 <div className="text-sm font-medium text-slate-800">{p.name}</div>
                                 <div className="text-xs text-red-600">仅剩: {p.stock}</div>
                             </div>
                             <button className="text-xs bg-white px-2 py-1 rounded border border-red-200 text-red-600 font-medium">
                                 补货
                             </button>
                         </div>
                     ))
                 )}
             </div>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;