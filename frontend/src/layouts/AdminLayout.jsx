import React from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Wrench,
  Building2,
  FileSpreadsheet,
  PlusCircle,
  Inbox,
} from 'lucide-react';
import AppLayout from '../components/common/AppLayout';

export const AdminLayout = () => {
  const adminNavigation = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Pengajuan Client', path: '/admin/submissions', icon: Inbox },
    { name: 'Data Pengguna', path: '/admin/users', icon: Users },
    { name: 'Data Barang', path: '/admin/items', icon: Package },
    { name: 'Data Treatment', path: '/admin/treatments', icon: Wrench },
    { name: 'Data Vendor', path: '/admin/vendors', icon: Building2 },
    { name: 'Daftar Job', path: '/admin/jobs', icon: FileSpreadsheet, end: true },
    { name: 'Buat Job', path: '/admin/jobs/create', icon: PlusCircle },
  ];

  return <AppLayout navigation={adminNavigation} roleLabel="Administrator" roleBadgeColor="blue" />;
};

export default AdminLayout;
