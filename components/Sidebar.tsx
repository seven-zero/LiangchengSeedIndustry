import React from 'react';
import { LayoutDashboard, Package, ShoppingCart, History, Settings, Users } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const menuItems = [
    { id: 'dashboard', label: '仪表盘', icon: LayoutDashboard },
    { id: 'inventory', label: '库存管理', icon: Package },
    { id: 'sales', label: '销售开单', icon: ShoppingCart },
    { id: 'dealers', label: '经销商管理', icon: Users },
    { id: 'history', label: '订单记录', icon: History },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 overflow-y-auto z-10">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            S
          </div>
          <span>智汇进销存</span>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-4 py-3 text-slate-400 text-sm">
          <Settings size={16} />
          <span>v1.1.0 (Seed Edition)</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;