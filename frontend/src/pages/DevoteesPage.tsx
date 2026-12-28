import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDevotees, useDeleteDevotee } from '@/hooks/useDevotees';
import DevoteeTable from '@/components/devotees/DevoteeTable';
import BulkImportDialog from '@/components/devotees/BulkImportDialog';
import { exportDevoteesApi } from '@/api/devotee.api';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import type { Devotee } from '@/types/devotee';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function DevoteesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [addressSearch, setAddressSearch] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Devotee | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const addrDebounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const { data, isLoading } = useDevotees({ page, limit, search, addressSearch });
  const deleteMutation = useDeleteDevotee();

  // Debounce name search
  useEffect(() => {
    debounceRef.current = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [searchInput]);

  // Debounce address search
  useEffect(() => {
    addrDebounceRef.current = setTimeout(() => {
      setAddressSearch(addressInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(addrDebounceRef.current);
  }, [addressInput]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const handleAddressSearchChange = useCallback((value: string) => {
    setAddressInput(value);
  }, []);

  const handleExport = async () => {
    try {
      const blob = await exportDevoteesApi();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'devotees.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export downloaded');
    } catch {
      toast.error('Export failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget._id);
      toast.success('Devotee deactivated');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Devotees</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Manage all connected devotees</p>
      </div>

      <DevoteeTable
        data={data?.data || []}
        isLoading={isLoading}
        pagination={data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }}
        search={searchInput}
        addressSearch={addressInput}
        onSearchChange={handleSearchChange}
        onAddressSearchChange={handleAddressSearchChange}
        onPageChange={setPage}
        onPageSizeChange={(size) => { setLimit(size); setPage(1); }}
        onView={(d) => navigate(`/dashboard/devotees/${d._id}`)}
        onEdit={(d) => navigate(`/dashboard/devotees/${d._id}/edit`)}
        onDelete={setDeleteTarget}
        onAdd={() => navigate('/dashboard/devotees/new')}
        onExport={handleExport}
        onImport={() => setImportOpen(true)}
      />

      <BulkImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['devotees'] });
          setImportOpen(false);
        }}
      />

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deactivate Devotee</DialogTitle>
            <DialogDescription>
              Are you sure you want to deactivate {deleteTarget?.firstName} {deleteTarget?.lastName}? This can be reversed later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? 'Deactivating...' : 'Deactivate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
