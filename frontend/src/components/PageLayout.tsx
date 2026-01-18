import React from 'react';
import Sidebar from './Sidebar';
import type { MenuItem } from '../types/menu.types';

interface PageLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  menuItems: MenuItem[];
  title?: string;
  subtitle?: string;
}

const PageLayout: React.FC<PageLayoutProps> = ({ 
  children, 
  currentPage, 
  onNavigate, 
  onLogout,
  menuItems,
  title,
  subtitle
}) => {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        currentPage={currentPage} 
        onNavigate={onNavigate} 
        onLogout={onLogout}
        menuItems={menuItems}
        title={title}
        subtitle={subtitle}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export default PageLayout;