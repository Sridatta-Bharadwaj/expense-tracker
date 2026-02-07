import { useState } from 'react';
import { Plus, Edit2, Trash2, Tags } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { LoadingSpinner, CardSkeleton } from '@/components/ui/loading';
import { COLOR_PRESETS, EMOJI_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function Categories() {
    const { categories, loading, addCategory, updateCategory, deleteCategory } = useCategories();
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [formData, setFormData] = useState({ name: '', icon: '📊', color: '#8B9D83' });
    const [isSaving, setIsSaving] = useState(false);

    const openAddDialog = () => {
        setEditingCategory(null);
        setFormData({ name: '', icon: '📊', color: '#8B9D83' });
        setIsDialogOpen(true);
    };

    const openEditDialog = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            icon: category.icon,
            color: category.color,
        });
        setIsDialogOpen(true);
    };

    const handleSave = async () => {
        if (!formData.name.trim()) {
            toast.error('Category name is required');
            return;
        }

        setIsSaving(true);
        try {
            if (editingCategory) {
                await updateCategory(editingCategory.id, formData);
                toast.success('Category updated successfully');
            } else {
                await addCategory(formData);
                toast.success('Category created successfully');
            }
            setIsDialogOpen(false);
        } catch (err) {
            toast.error('Failed to save category');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteCategory(id);
            toast.success('Category deleted successfully');
            setDeleteConfirm(null);
        } catch (err) {
            toast.error('Failed to delete category');
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Categories</h1>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Categories</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {categories.length} categories
                    </p>
                </div>
                <Button onClick={openAddDialog}>
                    <Plus className="h-4 w-4" />
                    Add Category
                </Button>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((category) => (
                    <Card key={category.id} className="group hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="flex items-center justify-center h-12 w-12 rounded-xl text-2xl"
                                        style={{ backgroundColor: `${category.color}20` }}
                                    >
                                        {category.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                            {category.name}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <div
                                                className="h-3 w-3 rounded-full"
                                                style={{ backgroundColor: category.color }}
                                            />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {category.isDefault ? 'Default' : 'Custom'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => openEditDialog(category)}
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </Button>
                                    {!category.isDefault && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-red-500 hover:text-red-600"
                                            onClick={() => setDeleteConfirm(category)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Add/Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingCategory ? 'Edit Category' : 'Add Category'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingCategory
                                ? 'Update the category details below.'
                                : 'Create a new category for your expenses.'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter category name"
                            />
                        </div>

                        {/* Icon Picker */}
                        <div className="space-y-2">
                            <Label>Icon</Label>
                            <div className="grid grid-cols-10 gap-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg max-h-40 overflow-y-auto">
                                {EMOJI_OPTIONS.map((emoji) => (
                                    <button
                                        key={emoji}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, icon: emoji })}
                                        className={cn(
                                            'h-8 w-8 flex items-center justify-center rounded-lg text-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
                                            formData.icon === emoji && 'bg-sage-100 dark:bg-sage-900/30 ring-2 ring-sage-400'
                                        )}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Color Picker */}
                        <div className="space-y-2">
                            <Label>Color</Label>
                            <div className="flex flex-wrap gap-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                                {COLOR_PRESETS.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, color })}
                                        className={cn(
                                            'h-8 w-8 rounded-lg transition-transform hover:scale-110',
                                            formData.color === color && 'ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-500'
                                        )}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="space-y-2">
                            <Label>Preview</Label>
                            <div className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                                <div
                                    className="flex items-center justify-center h-12 w-12 rounded-xl text-2xl"
                                    style={{ backgroundColor: `${formData.color}20` }}
                                >
                                    {formData.icon}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                                        {formData.name || 'Category Name'}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div
                                            className="h-3 w-3 rounded-full"
                                            style={{ backgroundColor: formData.color }}
                                        />
                                        <span className="text-xs text-gray-500">Custom</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving ? (
                                <>
                                    <LoadingSpinner size="sm" className="text-white" />
                                    Saving...
                                </>
                            ) : (
                                editingCategory ? 'Update' : 'Create'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete Category</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{deleteConfirm?.name}"? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => handleDelete(deleteConfirm?.id)}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
