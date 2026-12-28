import { useParams, useNavigate } from 'react-router-dom';
import { useDevotee, useCreateDevotee, useUpdateDevotee } from '@/hooks/useDevotees';
import DevoteeForm from '@/components/devotees/DevoteeForm';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AddDevoteePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: devoteeData, isLoading: isLoadingDevotee } = useDevotee(id);
  const createMutation = useCreateDevotee();
  const updateMutation = useUpdateDevotee();

  const handleSubmit = async (data: Record<string, unknown>) => {
    try {
      if (isEdit && id) {
        await updateMutation.mutateAsync({ id, data });
        toast.success('Devotee updated successfully');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('Devotee created successfully');
      }
      navigate('/dashboard/devotees');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to save devotee');
    }
  };

  if (isEdit && isLoadingDevotee) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard/devotees')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEdit ? 'Edit Devotee' : 'Add New Devotee'}
          </h1>
          <p className="text-muted-foreground">
            {isEdit ? 'Update devotee information' : 'Fill in the details to add a new devotee'}
          </p>
        </div>
      </div>

      <DevoteeForm
        initialData={isEdit ? devoteeData?.data?.devotee : undefined}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        mode={isEdit ? 'edit' : 'create'}
      />
    </div>
  );
}
