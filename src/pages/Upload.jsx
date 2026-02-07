import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/contexts/ToastContext';
import { SUPPORTED_BANKS } from '@/lib/constants';
import { validateFile, generateId } from '@/lib/utils';
import { cn } from '@/lib/utils';

// Mock parsed transactions for demo
const MOCK_TRANSACTIONS = [
    { id: '1', date: '2026-02-15', description: 'SWIGGY ORDER', amount: 450, type: 'debit', balance: 42350 },
    { id: '2', date: '2026-02-14', description: 'AMAZON PAY', amount: 2499, type: 'debit', balance: 42800 },
    { id: '3', date: '2026-02-14', description: 'SALARY CREDIT', amount: 85000, type: 'credit', balance: 45299 },
    { id: '4', date: '2026-02-12', description: 'ELECTRICITY BILL', amount: 1850, type: 'debit', balance: -39701 },
    { id: '5', date: '2026-02-10', description: 'UBER TRIP', amount: 320, type: 'debit', balance: 38551 },
    { id: '6', date: '2026-02-08', description: 'NETFLIX SUBSCRIPTION', amount: 649, type: 'debit', balance: 38871 },
    { id: '7', date: '2026-02-05', description: 'GROCERY STORE', amount: 3200, type: 'debit', balance: 39520 },
    { id: '8', date: '2026-02-03', description: 'ATM WITHDRAWAL', amount: 5000, type: 'debit', balance: 42720 },
    { id: '9', date: '2026-02-01', description: 'RENT PAYMENT', amount: 25000, type: 'debit', balance: 47720 },
    { id: '10', date: '2026-02-01', description: 'OPENING BALANCE', amount: 72720, type: 'credit', balance: 72720 },
];

export default function UploadPage() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [selectedBank, setSelectedBank] = useState('');
    const [files, setFiles] = useState([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [processingFiles, setProcessingFiles] = useState({});

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    }, []);

    const handleFileInput = (e) => {
        const selectedFiles = Array.from(e.target.files);
        handleFiles(selectedFiles);
        e.target.value = ''; // Reset input
    };

    const handleFiles = (newFiles) => {
        const validFiles = newFiles.filter(file => {
            const validation = validateFile(file);
            if (!validation.valid) {
                toast.error(`${file.name}: ${validation.error}`);
                return false;
            }
            return true;
        });

        const fileEntries = validFiles.map(file => ({
            id: generateId(),
            file,
            name: file.name,
            size: file.size,
            status: 'pending', // pending, processing, success, error
            error: null,
        }));

        setFiles(prev => [...prev, ...fileEntries]);
    };

    const removeFile = (id) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const processFiles = async () => {
        if (!selectedBank) {
            toast.error('Please select a bank first');
            return;
        }

        const pendingFiles = files.filter(f => f.status === 'pending');
        if (pendingFiles.length === 0) {
            toast.error('No files to process');
            return;
        }

        // Process each file
        for (const fileEntry of pendingFiles) {
            setFiles(prev => prev.map(f =>
                f.id === fileEntry.id ? { ...f, status: 'processing' } : f
            ));

            try {
                // Simulate processing delay
                await new Promise(resolve => setTimeout(resolve, 1500));

                // In a real app, we would send to Cloud Function
                // For now, use mock transactions
                setFiles(prev => prev.map(f =>
                    f.id === fileEntry.id ? { ...f, status: 'success' } : f
                ));

                toast.success(`${fileEntry.name} processed successfully`);
            } catch (err) {
                setFiles(prev => prev.map(f =>
                    f.id === fileEntry.id ? { ...f, status: 'error', error: err.message } : f
                ));
                toast.error(`Failed to process ${fileEntry.name}`);
            }
        }

        // Navigate to review page with mock data
        // In real app, we would pass actual parsed transactions
        localStorage.setItem('pendingTransactions', JSON.stringify(MOCK_TRANSACTIONS));
        navigate('/review/2026-02');
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const hasFiles = files.length > 0;
    const hasPendingFiles = files.some(f => f.status === 'pending');
    const isProcessing = files.some(f => f.status === 'processing');

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Upload Statement</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Upload your bank statement PDF to extract transactions
                </p>
            </div>

            {/* Bank Selection */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Select Bank</CardTitle>
                </CardHeader>
                <CardContent>
                    <Select value={selectedBank} onValueChange={setSelectedBank}>
                        <SelectTrigger className="w-full sm:w-64">
                            <SelectValue placeholder="Choose your bank" />
                        </SelectTrigger>
                        <SelectContent>
                            {SUPPORTED_BANKS.map((bank) => (
                                <SelectItem key={bank.id} value={bank.id}>
                                    <span className="flex items-center gap-2">
                                        <span>{bank.logo}</span>
                                        <span>{bank.name}</span>
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {/* Upload Zone */}
            <Card>
                <CardContent className="p-6">
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={cn(
                            'border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 cursor-pointer',
                            isDragOver
                                ? 'border-sage-400 bg-sage-50 dark:bg-sage-900/30'
                                : 'border-gray-300 dark:border-gray-600 hover:border-sage-400 hover:bg-sage-50/50 dark:hover:bg-sage-900/20'
                        )}
                    >
                        <input
                            type="file"
                            id="file-upload"
                            accept=".pdf"
                            multiple
                            onChange={handleFileInput}
                            className="hidden"
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                            <div className="mx-auto h-16 w-16 rounded-full bg-sage-100 dark:bg-sage-900/30 flex items-center justify-center mb-4">
                                <Upload className="h-8 w-8 text-sage-500" />
                            </div>
                            <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                Drag and drop your PDF files here
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                or click to browse
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                                PDF only, max 10MB per file
                            </p>
                        </label>
                    </div>
                </CardContent>
            </Card>

            {/* File List */}
            {hasFiles && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Uploaded Files</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {files.map((fileEntry) => (
                                <div
                                    key={fileEntry.id}
                                    className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                                >
                                    <FileText className="h-8 w-8 text-red-500" />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                                            {fileEntry.name}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {formatFileSize(fileEntry.size)}
                                        </p>
                                    </div>

                                    {/* Status indicator */}
                                    <div className="flex items-center gap-2">
                                        {fileEntry.status === 'pending' && (
                                            <span className="text-sm text-gray-500">Ready</span>
                                        )}
                                        {fileEntry.status === 'processing' && (
                                            <span className="flex items-center gap-2 text-sm text-blue-500">
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Processing...
                                            </span>
                                        )}
                                        {fileEntry.status === 'success' && (
                                            <span className="flex items-center gap-2 text-sm text-green-500">
                                                <CheckCircle className="h-4 w-4" />
                                                Done
                                            </span>
                                        )}
                                        {fileEntry.status === 'error' && (
                                            <span className="flex items-center gap-2 text-sm text-red-500">
                                                <AlertCircle className="h-4 w-4" />
                                                Error
                                            </span>
                                        )}
                                    </div>

                                    {/* Remove button */}
                                    {fileEntry.status !== 'processing' && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => removeFile(fileEntry.id)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Process Button */}
                        <div className="mt-6 flex justify-end">
                            <Button
                                onClick={processFiles}
                                disabled={!hasPendingFiles || !selectedBank || isProcessing}
                                className="min-w-[150px]"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-4 w-4" />
                                        Process Files
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Instructions */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Instructions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                    <p>1. Select your bank from the dropdown above</p>
                    <p>2. Upload your bank statement PDF (drag & drop or click to browse)</p>
                    <p>3. Click "Process Files" to extract transactions</p>
                    <p>4. Review and categorize the extracted transactions</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
                        Note: Your PDF is processed in memory and deleted immediately. No raw transaction data is stored.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
