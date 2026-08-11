import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
  HelpCircle, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  Image,
  Type,
  Eye,
  EyeOff,
  Copy,
  Save,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

const AdminQuestions: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterProvince, setFilterProvince] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [questionType, setQuestionType] = useState<'text' | 'image'>('text');
  const [formData, setFormData] = useState({
    question: '',
    type: 'text',
    province: '',
    course: '',
    difficulty: 'medium',
    explanation: '',
    image: null as File | null,
    options: ['', '', '', ''],
    correctAnswer: 0
  });

  // Mock data - replace with actual API calls
  const questions = [
    {
      id: 1,
      question: 'What is the speed limit in a residential area in Ontario?',
      type: 'text',
      province: 'Ontario',
      course: 'Basic Rules',
      difficulty: 'easy',
      options: ['30 km/h', '40 km/h', '50 km/h', '60 km/h'],
      correctAnswer: 2,
      explanation: 'The speed limit in residential areas in Ontario is typically 50 km/h unless otherwise posted.',
      status: 'active',
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      question: 'Identify the traffic sign in the image',
      type: 'image',
      province: 'Quebec',
      course: 'Traffic Signs',
      difficulty: 'medium',
      imageUrl: '/images/stop-sign.jpg',
      options: ['Stop Sign', 'Yield Sign', 'Speed Limit', 'No Parking'],
      correctAnswer: 0,
      explanation: 'This is a stop sign, which requires you to come to a complete stop before proceeding.',
      status: 'active',
      createdAt: '2024-01-14'
    },
    {
      id: 3,
      question: 'What should you do when approaching a yellow traffic light?',
      type: 'text',
      province: 'British Columbia',
      course: 'Traffic Signals',
      difficulty: 'medium',
      options: ['Speed up', 'Stop if safe', 'Proceed normally', 'Turn around'],
      correctAnswer: 1,
      explanation: 'When approaching a yellow light, you should stop if it is safe to do so.',
      status: 'active',
      createdAt: '2024-01-13'
    },
  ];

  const provinces = ['Ontario', 'Quebec', 'British Columbia', 'Alberta', 'Manitoba'];
  const courses = ['Basic Rules', 'Traffic Signs', 'Traffic Signals', 'Parking Rules', 'Highway Driving'];

  const filteredQuestions = questions.filter(question => {
    const matchesSearch = question.question.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || question.type === filterType;
    const matchesProvince = filterProvince === 'all' || question.province === filterProvince;
    
    return matchesSearch && matchesType && matchesProvince;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'text':
        return 'bg-blue-100 text-blue-800';
      case 'image':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAddQuestion = () => {
    // Implement add question logic
    console.log('Adding question:', formData);
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleEditQuestion = (question: any) => {
    setSelectedQuestion(question);
    setFormData({
      question: question.question,
      type: question.type,
      province: question.province,
      course: question.course,
      difficulty: question.difficulty,
      explanation: question.explanation,
      image: null,
      options: question.options,
      correctAnswer: question.correctAnswer
    });
    setQuestionType(question.type);
    setIsEditDialogOpen(true);
  };

  const handleUpdateQuestion = () => {
    // Implement update question logic
    console.log('Updating question:', selectedQuestion?.id, formData);
    setIsEditDialogOpen(false);
    setSelectedQuestion(null);
    resetForm();
  };

  const handleDeleteQuestion = (questionId: number) => {
    if (confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      router.delete(`/admin/provinces/questions/${questionId}`);
    }
  };

  const resetForm = () => {
    setFormData({
      question: '',
      type: 'text',
      province: '',
      course: '',
      difficulty: 'medium',
      explanation: '',
      image: null,
      options: ['', '', '', ''],
      correctAnswer: 0
    });
    setQuestionType('text');
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({...formData, options: newOptions});
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({...formData, image: file});
    }
  };

  const stats = {
    total: questions.length,
    textQuestions: questions.filter(q => q.type === 'text').length,
    imageQuestions: questions.filter(q => q.type === 'image').length,
    active: questions.filter(q => q.status === 'active').length
  };

  return (
    <AdminLayout title="Question Management">
      <Head title="Questions - Admin" />
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
            <HelpCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              All questions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Text Questions</CardTitle>
            <Type className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.textQuestions}</div>
            <p className="text-xs text-muted-foreground">
              Text-based
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Image Questions</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.imageQuestions}</div>
            <p className="text-xs text-muted-foreground">
              Image-based
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">
              Currently active
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Question Management</CardTitle>
              <CardDescription>
                Create and manage test questions
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Question</DialogTitle>
                  <DialogDescription>
                    Create a new test question with multiple choice answers
                  </DialogDescription>
                </DialogHeader>
                
                <Tabs value={questionType} onValueChange={(value) => setQuestionType(value as 'text' | 'image')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text" className="flex items-center space-x-2">
                      <Type className="w-4 h-4" />
                      <span>Text Question</span>
                    </TabsTrigger>
                    <TabsTrigger value="image" className="flex items-center space-x-2">
                      <Image className="w-4 h-4" />
                      <span>Image Question</span>
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="text" className="space-y-4">
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="question">Question Text</Label>
                        <Textarea
                          id="question"
                          value={formData.question}
                          onChange={(e) => setFormData({...formData, question: e.target.value})}
                          placeholder="Enter your question here..."
                          rows={3}
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="image" className="space-y-4">
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="image">Question Image</Label>
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                        {formData.image && (
                          <div className="text-sm text-gray-500">
                            Selected: {formData.image.name}
                          </div>
                        )}
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="image-question">Question Text (Optional)</Label>
                        <Textarea
                          id="image-question"
                          value={formData.question}
                          onChange={(e) => setFormData({...formData, question: e.target.value})}
                          placeholder="Enter additional question text..."
                          rows={2}
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="grid gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="province">Province</Label>
                      <Select value={formData.province} onValueChange={(value) => setFormData({...formData, province: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select province" />
                        </SelectTrigger>
                        <SelectContent>
                          {provinces.map(province => (
                            <SelectItem key={province} value={province}>{province}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="course">Course</Label>
                      <Select value={formData.course} onValueChange={(value) => setFormData({...formData, course: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select course" />
                        </SelectTrigger>
                        <SelectContent>
                          {courses.map(course => (
                            <SelectItem key={course} value={course}>{course}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select value={formData.difficulty} onValueChange={(value) => setFormData({...formData, difficulty: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label>Answer Options</Label>
                    <div className="space-y-2">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={formData.correctAnswer === index}
                            onChange={() => setFormData({...formData, correctAnswer: index})}
                            className="w-4 h-4"
                          />
                          <Input
                            value={option}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1"
                          />
                          {formData.correctAnswer === index && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="explanation">Explanation (Optional)</Label>
                    <Textarea
                      id="explanation"
                      value={formData.explanation}
                      onChange={(e) => setFormData({...formData, explanation: e.target.value})}
                      placeholder="Explain the correct answer..."
                      rows={2}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddQuestion}>
                    Add Question
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="text">Text Questions</SelectItem>
                <SelectItem value="image">Image Questions</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterProvince} onValueChange={setFilterProvince}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by province" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Provinces</SelectItem>
                {provinces.map(province => (
                  <SelectItem key={province} value={province}>{province}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((question) => (
          <Card key={question.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge className={getTypeColor(question.type)}>
                      {question.type === 'text' ? (
                        <><Type className="w-3 h-3 mr-1" /> Text</>
                      ) : (
                        <><Image className="w-3 h-3 mr-1" /> Image</>
                      )}
                    </Badge>
                    <Badge className={getDifficultyColor(question.difficulty)}>
                      {question.difficulty}
                    </Badge>
                    <Badge variant="outline">{question.province}</Badge>
                    <Badge variant="secondary">{question.course}</Badge>
                  </div>
                  
                  <h3 className="text-lg font-medium mb-2">{question.question}</h3>
                  
                  {question.type === 'image' && question.imageUrl && (
                    <div className="mb-4">
                      <img 
                        src={question.imageUrl} 
                        alt="Question image" 
                        className="max-w-xs h-auto rounded border"
                      />
                    </div>
                  )}
                  
                  <div className="space-y-2 mb-4">
                    {question.options.map((option, index) => (
                      <div 
                        key={index} 
                        className={`flex items-center space-x-2 p-2 rounded ${
                          index === question.correctAnswer 
                            ? 'bg-green-50 border border-green-200' 
                            : 'bg-gray-50'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                          index === question.correctAnswer 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-300 text-gray-600'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className={index === question.correctAnswer ? 'font-medium text-green-800' : ''}>
                          {option}
                        </span>
                        {index === question.correctAnswer && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {question.explanation && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="flex items-start space-x-2">
                        <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-blue-800">Explanation:</div>
                          <div className="text-sm text-blue-700">{question.explanation}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleEditQuestion(question)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteQuestion(question.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>Created: {question.createdAt}</span>
                <div className="flex items-center space-x-4">
                  <span>Status: <Badge variant="outline" className="text-green-600">Active</Badge></span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredQuestions.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No questions found matching your criteria.</p>
          </CardContent>
        </Card>
      )}
    </AdminLayout>
  );
};

export default AdminQuestions;
