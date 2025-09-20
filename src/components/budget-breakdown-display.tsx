
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { BudgetBreakdown } from '@/app/types';
import {
  DollarSign,
  Plane,
  Hotel,
  UtensilsCrossed,
  Ticket,
} from 'lucide-react';

type BudgetBreakdownProps = {
  breakdown: BudgetBreakdown;
  currency: string;
};

const categoryInfo = {
  transport: {
    icon: Plane,
    label: 'Transport',
    color: 'bg-blue-500',
  },
  accommodation: {
    icon: Hotel,
    label: 'Accommodation',
    color: 'bg-purple-500',
  },
  activities: {
    icon: Ticket,
    label: 'Activities',
    color: 'bg-green-500',
  },
  food: {
    icon: UtensilsCrossed,
    label: 'Food',
    color: 'bg-orange-500',
  },
};

export function BudgetBreakdownDisplay({ breakdown, currency }: BudgetBreakdownProps) {
  const { total, ...categories } = breakdown;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign />
          Budget Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Estimated Total Cost</p>
          <p className="text-3xl font-bold text-primary">
            {formatCurrency(total)}
          </p>
        </div>
        <div className="space-y-4">
          {Object.entries(categories).map(([key, value]) => {
            const info = categoryInfo[key as keyof typeof categoryInfo];
            if (!info) return null;
            const percentage = total > 0 ? (value / total) * 100 : 0;
            const Icon = info.icon;
            return (
              <div key={key}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{info.label}</span>
                  </div>
                  <span className="font-medium text-sm">
                    {formatCurrency(value)}
                  </span>
                </div>
                <Progress value={percentage} className="h-2 [&>div]:bg-primary" />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
