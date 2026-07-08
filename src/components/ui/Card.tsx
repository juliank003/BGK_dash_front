import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({ children, className = '', padding = true }: CardProps) {
  return (
    <div className={`bg-white rounded-xl border border-bgk-border shadow-sm ${padding ? 'p-6' : ''} ${className}`}>
      {children}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtitle?: string;
  accentColor?: string;
}

export function StatCard({ title, value, icon, subtitle, accentColor = 'bg-yellow-50' }: StatCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-bgk-textMuted font-medium">{title}</p>
          <p className="text-2xl font-bold text-bgk-text mt-1">{value}</p>
          {subtitle && <p className="text-xs text-bgk-textMuted mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 ${accentColor} rounded-xl flex items-center justify-center text-bgk-gold`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}
