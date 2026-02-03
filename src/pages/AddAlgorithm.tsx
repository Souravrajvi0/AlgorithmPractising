import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Save, AlertCircle, CheckCircle, ArrowLeft, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { CodeEditor } from '@/components/CodeEditor';
import { validateCppSyntax } from '@/lib/cppValidator';
import { useAlgorithm, useCreateAlgorithm, useUpdateAlgorithm, useDeleteAlgorithm } from '@/hooks/useAlgorithms';
import type { Category } from '@/types';

const categories: { value: Category; label: string }[] = [
  { value: 'array', label: 'Array' },
  { value: 'dp', label: 'Dynamic Programming' },
  { value: 'graph', label: 'Graph' },
  { value: 'tree', label: 'Tree' },
  { value: 'misc', label: 'Miscellaneous' },
];

type Difficulty = 'easy' | 'medium' | 'hard';

const difficulties: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const AddAlgorithm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('array');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);

  const { data: existingAlgorithm, isLoading: loadingAlgorithm } = useAlgorithm(id);
  const createMutation = useCreateAlgorithm();
  const updateMutation = useUpdateAlgorithm();
  const deleteMutation = useDeleteAlgorithm();

  useEffect(() => {
    if (existingAlgorithm) {
      setName(existingAlgorithm.name);
      setCategory(existingAlgorithm.category);
      setDifficulty((existingAlgorithm.difficulty as Difficulty) || 'medium');
      setCode(existingAlgorithm.code);
    }
  }, [existingAlgorithm]);

  const handleValidate = () => {
    const result = validateCppSyntax(code);
    setErrors(result.errors);
    return result.valid;
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setErrors(['Algorithm name is required']);
      return;
    }

    if (!code.trim()) {
      setErrors(['Code is required']);
      return;
    }

    if (!handleValidate()) {
      return;
    }

    try {
      if (isEditing && id) {
        await updateMutation.mutateAsync({
          id,
          data: {
            name: name.trim(),
            category,
            difficulty,
            code: code.trim(),
          },
        });
      } else {
        await createMutation.mutateAsync({
          name: name.trim(),
          category,
          difficulty,
          code: code.trim(),
        });
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/library');
      }, 1000);
    } catch (error) {
      setErrors(['Failed to save algorithm. Please try again.']);
    }
  };

  const handleDelete = async () => {
    if (id) {
      try {
        await deleteMutation.mutateAsync(id);
        navigate('/library');
      } catch (error) {
        setErrors(['Failed to delete algorithm. Please try again.']);
      }
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && loadingAlgorithm) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/library">
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
              Library
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">
              {isEditing ? 'Edit Algorithm' : 'Add Algorithm'}
            </h1>
            <p className="text-muted-foreground">
              {isEditing ? 'Update your algorithm' : 'Add a new C++ DSA algorithm to your practice library'}
            </p>
          </div>
        </div>

        {isEditing && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="gap-2" data-testid="button-delete">
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Algorithm</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{name}"? This will also delete all typing sessions and statistics for this algorithm. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="space-y-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Algorithm Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Binary Search - Recursive"
              className="bg-card/50"
              data-testid="input-name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger className="bg-card/50" data-testid="select-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty</Label>
            <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
              <SelectTrigger className="bg-card/50" data-testid="select-difficulty">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {difficulties.map((diff) => (
                  <SelectItem key={diff.value} value={diff.value}>
                    {diff.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>C++ Code</Label>
          <CodeEditor
            value={code}
            onChange={setCode}
            placeholder={`#include <iostream>
#include <vector>
using namespace std;

int binarySearch(vector<int>& arr, int target) {
    int left = 0, right = arr.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`}
          />
        </div>

        {errors.length > 0 && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
            <div className="flex items-center gap-2 text-destructive mb-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Validation Errors</span>
            </div>
            <ul className="list-disc list-inside text-sm text-destructive/80 space-y-1">
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 flex items-center gap-2 text-emerald-500">
            <CheckCircle className="w-5 h-5" />
            <span>Algorithm {isEditing ? 'updated' : 'saved'} successfully! Redirecting...</span>
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleValidate} variant="outline" data-testid="button-validate">
            Validate Syntax
          </Button>
          <Button onClick={handleSave} className="gap-2" disabled={isSaving} data-testid="button-save">
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isEditing ? 'Update Algorithm' : 'Save Algorithm'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddAlgorithm;
