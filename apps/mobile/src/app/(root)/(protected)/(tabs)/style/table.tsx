import React, { useMemo, useState } from 'react';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { Table, type TableColumn } from '@/components/ui/table';

type Employee = {
  id: number;
  name: string;
  email: string;
  department: string;
  salary: number;
  avatar?: string;
  joinDate: string;
  status: 'Active' | 'On Leave' | 'Terminated';
};

const employees: Employee[] = [
  {
    id: 1,
    name: 'Sarah Johnson',
    email: 'sarah.j@company.com',
    department: 'Engineering',
    salary: 95000,
    avatar: 'https://avatars.githubusercontent.com/u/1?v=4',
    joinDate: '2022-01-15',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Mike Chen',
    email: 'mike.c@company.com',
    department: 'Design',
    salary: 78000,
    joinDate: '2023-03-20',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Emma Davis',
    email: 'emma.d@company.com',
    department: 'Marketing',
    salary: 65000,
    avatar: 'https://avatars.githubusercontent.com/u/2?v=4',
    joinDate: '2021-11-08',
    status: 'On Leave',
  },
  {
    id: 4,
    name: 'James Wilson',
    email: 'james.w@company.com',
    department: 'Sales',
    salary: 72000,
    joinDate: '2020-09-12',
    status: 'Terminated',
  },
];

type ApiData = { id: number; name: string; value: number; category: string };
const mockData: ApiData[] = [
  { id: 1, name: 'Item A', value: 100, category: 'Type 1' },
  { id: 2, name: 'Item B', value: 250, category: 'Type 2' },
  { id: 3, name: 'Item C', value: 175, category: 'Type 1' },
  { id: 4, name: 'Item D', value: 320, category: 'Type 3' },
];

type Order = {
  id: string;
  customer: string;
  product: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Completed' | 'Cancelled';
};

function generateOrders(count: number): Order[] {
  const customers = [
    'John Doe',
    'Jane Smith',
    'Bob Johnson',
    'Alice Brown',
    'Charlie Wilson',
    'Diana Ross',
    'Frank Miller',
    'Grace Lee',
  ];
  const products = [
    'Laptop',
    'Mouse',
    'Keyboard',
    'Monitor',
    'Headphones',
    'Webcam',
    'Tablet',
    'Phone',
  ];
  const statuses: Order['status'][] = ['Pending', 'Completed', 'Cancelled'];

  return Array.from({ length: count }, (_, i) => ({
    id: `ORD-${String(i + 1).padStart(4, '0')}`,
    customer: customers[i % customers.length],
    product: products[i % products.length],
    amount: Math.floor(Math.random() * 1000) + 50,
    date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0],
    status: statuses[Math.floor(Math.random() * statuses.length)],
  }));
}

export default function TableDemoScreen() {
  const [loading, setLoading] = useState(false);
  const [apiData, setApiData] = useState<ApiData[]>([]);
  const orders = useMemo(() => generateOrders(50), []);

  const employeeColumns: TableColumn<Employee>[] = [
    {
      id: 'employee',
      header: 'Employee',
      accessorKey: 'name',
      sortable: true,
      filterable: true,
      minWidth: 200,
      cell: (value, row) => (
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <Avatar size={32}>
            {row.avatar && <AvatarImage source={{ uri: row.avatar }} />}
            <AvatarFallback>
              {row.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </AvatarFallback>
          </Avatar>
          <View>
            <Text className="font-semibold">{row.name}</Text>
            <Text className="text-xs opacity-70">{row.email}</Text>
          </View>
        </View>
      ),
    },
    {
      id: 'department',
      header: 'Department',
      accessorKey: 'department',
      sortable: true,
      filterable: true,
      minWidth: 120,
    },
    {
      id: 'salary',
      header: 'Salary',
      accessorKey: 'salary',
      sortable: true,
      align: 'right',
      minWidth: 120,
      cell: (value) => (
        <Text className="font-semibold">${value.toLocaleString()}</Text>
      ),
    },
    {
      id: 'joinDate',
      header: 'Join Date',
      accessorKey: 'joinDate',
      sortable: true,
      align: 'center',
      minWidth: 120,
    },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      filterable: true,
      align: 'center',
      minWidth: 120,
      cell: (value) => (
        <Badge
          variant={
            value === 'Active'
              ? 'default'
              : value === 'On Leave'
                ? 'secondary'
                : 'destructive'
          }
        >
          {value}
        </Badge>
      ),
    },
  ];

  const apiColumns: TableColumn<ApiData>[] = [
    {
      id: 'name',
      header: 'Name',
      accessorKey: 'name',
      sortable: true,
      filterable: true,
    },
    {
      id: 'value',
      header: 'Value',
      accessorKey: 'value',
      sortable: true,
      align: 'right',
    },
    {
      id: 'category',
      header: 'Category',
      accessorKey: 'category',
      sortable: true,
      filterable: true,
    },
  ];

  const orderColumns: TableColumn<Order>[] = [
    {
      id: 'id',
      header: 'Order ID',
      accessorKey: 'id',
      sortable: true,
      filterable: true,
      minWidth: 120,
    },
    {
      id: 'customer',
      header: 'Customer',
      accessorKey: 'customer',
      sortable: true,
      filterable: true,
      minWidth: 150,
    },
    {
      id: 'product',
      header: 'Product',
      accessorKey: 'product',
      sortable: true,
      filterable: true,
      minWidth: 120,
    },
    {
      id: 'amount',
      header: 'Amount',
      accessorKey: 'amount',
      sortable: true,
      align: 'right',
      minWidth: 100,
      cell: (v) => `$${v.toFixed(2)}`,
    },
    {
      id: 'date',
      header: 'Date',
      accessorKey: 'date',
      sortable: true,
      align: 'center',
      minWidth: 120,
    },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      filterable: true,
      align: 'center',
      minWidth: 120,
    },
  ];

  const simulateLoading = () => {
    setLoading(true);
    setApiData([]);
    setTimeout(() => {
      setApiData(mockData);
      setLoading(false);
    }, 1200);
  };

  const clearData = () => {
    setApiData([]);
    setLoading(false);
  };

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView
          className="flex-1 px-4"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Custom cells</Text>
              <Table
                data={employees}
                columns={employeeColumns}
                pageSize={3}
                searchPlaceholder="Search employees..."
              />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Loading state</Text>
              <View className="flex-row items-center gap-3">
                <Text
                  onPress={simulateLoading}
                  className="rounded-lg border border-neutral-300 px-3 py-1.5 dark:border-neutral-700"
                >
                  Load Data
                </Text>
                <Text
                  onPress={clearData}
                  className="rounded-lg border border-neutral-300 px-3 py-1.5 dark:border-neutral-700"
                >
                  Clear Data
                </Text>
              </View>
              <Table
                data={apiData}
                columns={apiColumns}
                loading={loading}
                pageSize={5}
              />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Pagination</Text>
              <Table
                data={orders}
                columns={orderColumns}
                pageSize={8}
                pagination={true}
                searchPlaceholder="Search orders..."
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
