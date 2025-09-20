
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import type { BudgetBreakdown } from '@/app/types';
import {
  DollarSign,
  Plane,
  Hotel,
  UtensilsCrossed,
  Ticket,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

type BudgetBreakdownProps = {
  breakdown: BudgetBreakdown;
  currency: string;
};

const categoryInfo = {
  transport: {
    icon: Plane,
    label: 'Transport',
    color: 'hsl(var(--chart-1))',
  },
  accommodation: {
    icon: Hotel,
    label: 'Accommodation',
    color: 'hsl(var(--chart-2))',
  },
  activities: {
    icon: Ticket,
    label: 'Activities',
    color: 'hsl(var(--chart-3))',
  },
  food: {
    icon: UtensilsCrossed,
    label: 'Food',
    color: 'hsl(var(--chart-4))',
  },
};

export function BudgetBreakdownDisplay({
  breakdown,
  currency,
}: BudgetBreakdownProps) {
  const { total, ...categories } = breakdown;

  const chartData = Object.entries(categories).map(([key, value]) => ({
    name: categoryInfo[key as keyof typeof categoryInfo].label,
    value: value,
    color: categoryInfo[key as keyof typeof categoryInfo].color,
    icon: categoryInfo[key as keyof typeof categoryInfo].icon,
  }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm">
          <p className="font-bold text-lg">{`${payload[0].name}: ${formatCurrency(payload[0].value)}`}</p>
          <p className="text-sm text-muted-foreground">{`${((payload[0].value / total) * 100).toFixed(0)}% of total budget`}</p>
        </div>
      );
    }
    return null;
  };
  
  const CustomLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex flex-col space-y-2 text-sm">
        {
          payload.map((entry: any, index: number) => {
            const { value, color } = entry;
            const item = chartData.find(d => d.name === value);
            if (!item) return null;
            
            const Icon = item.icon;

            return (
              <li key={`item-${index}`} className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{item.name}:</span>
                <span className="font-medium">{formatCurrency(item.value)}</span>
              </li>
            )
          })
        }
      </ul>
    );
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign />
          Budget Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-48 w-full flex items-center">
           <ResponsiveContainer width="50%" height="100%">
            <PieChart>
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={60}
                paddingAngle={5}
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="w-1/2 flex justify-center">
            <CustomLegend payload={chartData.map(d => ({ value: d.name, color: d.color }))} />
          </div>
        </div>
      </CardContent>
       <CardFooter className="flex-col items-start gap-2 text-sm">
          <div className="flex w-full justify-between font-medium">
            <span>Estimated Total:</span>
            <span className="text-lg font-bold text-primary">{formatCurrency(total)}</span>
          </div>
        </CardFooter>
    </Card>
  );
}
