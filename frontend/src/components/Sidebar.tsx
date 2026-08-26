import React from 'react';
import {
  LayoutDashboard,
  FileArchive,
  FolderArchive,
  GitFork,
  PlayCircle,
  BarChart3,
  Gauge,
  CheckCircle2,
  History,
  GraduationCap,
  Info,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  historyCount: number;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  highlight?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  collapsed,
  setCollapsed,
  historyCount,
}) => {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'compress', label: 'Compress File', icon: <FileArchive className="w-4 h-4" /> },
    { id: 'decompress', label: 'Decompress File', icon: <FolderArchive className="w-4 h-4" /> },
    { id: 'tree', label: 'Huffman Tree', icon: <GitFork className="w-4 h-4" /> },
    { id: 'animation', label: 'Greedy Animation', icon: <PlayCircle className="w-4 h-4" />, highlight: true },
    { id: 'analytics', label: 'Analytics & Entropy', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'benchmark', label: 'Performance Benchmark', icon: <Gauge className="w-4 h-4" /> },
    { id: 'verification', label: 'Lossless Verification', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'history', label: 'Operation History', icon: <History className="w-4 h-4" />, badge: historyCount > 0 ? historyCount : undefined },
    { id: 'demo', label: 'College Demo Mode', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'about', label: 'About & DSA Theory', icon: <Info className="w-4 h-4" /> },
  ];

  return (
    <aside
      className={`border-r border-slate-800/80 bg-studio-900/95 transition-all duration-300 flex flex-col justify-between select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Navigation List */}
      <div className="py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                isActive
                  ? 'bg-brand-600 text-white shadow-glow-sm'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              } ${item.highlight && !isActive ? 'text-violet-400 font-semibold' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <div
                className={`flex items-center justify-center ${
                  isActive ? 'text-white' : item.highlight ? 'text-violet-400' : 'text-slate-400 group-hover:text-slate-100'
                }`}
              >
                {item.icon}
              </div>

              {!collapsed && (
                <span className="ml-3 flex-1 text-left truncate tracking-tight">{item.label}</span>
              )}

              {!collapsed && item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {/* Tooltip for collapsed view */}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1 bg-slate-900 text-slate-100 text-xs rounded-md shadow-lg border border-slate-700 opacity-0 group-hover:opacity-100 pointer-events-none transition whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse Toggle Footer */}
      <div className="p-3 border-t border-slate-800/80 flex items-center justify-between">
        {!collapsed && (
          <div className="text-[11px] text-slate-500 font-mono">
            v2.0 • C++17 Core
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition ml-auto"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
