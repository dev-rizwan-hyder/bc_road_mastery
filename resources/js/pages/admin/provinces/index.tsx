import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
  MapPin, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  BookOpen,
  HelpCircle,
  Users,
  TrendingUp,
  Eye
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const AdminProvinces: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    status: 'active'
  });

  // Mock data - replace with actual API calls
  const provinces = [
    {
      id: 1,
      name: 'Ontario',
      code: 'ON',
      description: 'Most populous province with comprehensive driver test requirements',
      status: 'active',
      courses: 15,
      quizzes: 8,
      questions: 234,
      users: 5420,
      revenue: 125000
    },
    {
      id: 2,
      name: 'Quebec',
      code: 'QC',
      description: 'French-speaking province with unique driving regulations',
      status: 'active',
      courses: 12,
      quizzes: 6,
      questions: 189,
      users: 3210,
      revenue: 89000
    },
    {
      id: 3,
      name: 'British Columbia',
      code: 'BC',
      description: 'West coast province with advanced driving test standards',
      status: 'active',
      courses: 14,
      quizzes: 7,
      questions: 201,
      users: 2890,
      revenue: 78000
    },
    {
      id: 4,
      name: 'Alberta',
      code: 'AB',
      description: 'Prairie province with comprehensive road safety programs',
      status: 'active',
      courses: 10,
      quizzes: 5,
      questions: 156,
      users: 1980,
      revenue: 52000
    },
    {
      id: 5,
      name: 'Manitoba',
      code: 'MB',
      description: 'Central province with seasonal driving considerations',
      status: 'inactive',
      courses: 8,
      quizzes: 4,
      questions: 98,
      users: 780,
      revenue: 18000
    },
  ];

  const filteredProvinces = provinces.filter(province => 
    province.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    province.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAddProvince = () => {
    // Implement add province logic
    console.log('Adding province:', formData);
    setIsAddDialogOpen(false);
    setFormData({ name: '', code: '', description: '', status: 'active' });
  };

  const handleEditProvince = (province: any) => {
    setSelectedProvince(province);
    setFormData({
      name: province.name,
      code: province.code,
      description: province.description,
      status: province.status
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateProvince = () => {
    // Implement update province logic
    console.log('Updating province:', selectedProvince?.id, formData);
    setIsEditDialogOpen(false);
    setSelectedProvince(null);
    setFormData({ name: '', code: '', description: '', status: 'active' });
  };

  const handleDeleteProvince = (provinceId: number) => {
    if (confirm('Are you sure you want to delete this province? This will also delete all associated courses, quizzes, and questions. This action cannot be undone.')) {
      router.delete(`/admin/provinces/${provinceId}`);
    }
  };

  const handleViewDetails = (provinceId: number) => {
    router.get(`/admin/provinces/${provinceId}`);
  };

  const stats = {
    total: provinces.length,
    active: provinces.filter(p => p.status === 'active').length,
    totalCourses: provinces.reduce((sum, p) => sum + p.courses, 0),
    totalUsers: provinces.reduce((sum, p) => sum + p.users, 0)
  };

  return (
    <AdminLayout title="Provinces">
      <Head title="Provinces - Admin" />
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Provinces</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              All provinces
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">
              Currently active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCourses}</div>
            <p className="text-xs text-muted-foreground">
              Across all provinces
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Registered users
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Actions */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Province Management</CardTitle>
              <CardDescription>
                Manage provinces and their educational content
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Province
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Province</DialogTitle>
                  <DialogDescription>
                    Add a new province to the system
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Province Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter province name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="code">Province Code</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({...formData, code: e.target.value})}
                      placeholder="Enter 2-letter code (e.g., ON)"
                      maxLength={2}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Enter province description"
                      className="w-full p-2 border border-gray-300 rounded-md"
                      rows={3}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddProvince}>
                    Add Province
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search provinces..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Provinces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProvinces.map((province) => (
          <Card key={province.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">{province.code}</span>
                  </div>
                  <div>
                    <CardTitle className="text-lg">{province.name}</CardTitle>
                    <Badge className={getStatusColor(province.status)}>
                      {province.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleViewDetails(province.id)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleEditProvince(province)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteProvince(province.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{province.description}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="text-lg font-bold text-blue-600">{province.courses}</div>
                  <div className="text-xs text-gray-500">Courses</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="text-lg font-bold text-green-600">{province.quizzes}</div>
                  <div className="text-xs text-gray-500">Quizzes</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="text-lg font-bold text-purple-600">{province.questions}</div>
                  <div className="text-xs text-gray-500">Questions</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="text-lg font-bold text-orange-600">{province.users.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">Users</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Revenue:</span>
                <span className="font-semibold text-green-600">${province.revenue.toLocaleString()}</span>
              </div>

              <div className="mt-4 space-y-2">
                <Button variant="outline" size="sm" className="w-full">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Manage Courses
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Manage Quizzes
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProvinces.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No provinces found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Province Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Province</DialogTitle>
            <DialogDescription>
              Update province information
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Province Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter province name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-code">Province Code</Label>
              <Input
                id="edit-code"
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value})}
                placeholder="Enter 2-letter code (e.g., ON)"
                maxLength={2}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter province description"
                className="w-full p-2 border border-gray-300 rounded-md"
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-status">Status</Label>
              <select
                id="edit-status"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateProvince}>
              Update Province
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminProvinces;
