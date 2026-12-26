import type { ColumnDef } from '@tanstack/react-table';
import type { Devotee } from '@/types/devotee';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface ColumnActions {
  onView: (devotee: Devotee) => void;
  onEdit: (devotee: Devotee) => void;
  onDelete: (devotee: Devotee) => void;
  isAdmin: boolean;
}

export const getColumns = ({ onView, onEdit, onDelete, isAdmin }: ColumnActions): ColumnDef<Devotee>[] => [
  {
    id: 'select',
    header: ({ table }) =>
      isAdmin ? (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ) : null,
    cell: ({ row }) =>
      isAdmin ? (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ) : null,
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    accessorKey: 'firstName',
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="-ml-4">
        Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const devotee = row.original;
      return (
        <div>
          <p className="font-medium">{devotee.firstName} {devotee.lastName}</p>
          {devotee.spiritualName && (
            <p className="text-xs text-muted-foreground">{devotee.spiritualName}</p>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => <span className="font-mono text-sm">{row.getValue('phone')}</span>,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.getValue('email') || '-'}</span>
    ),
  },
  {
    accessorKey: 'currentAddress',
    header: 'City',
    cell: ({ row }) => {
      const address = row.original.currentAddress;
      return <span className="text-sm">{address?.city || '-'}</span>;
    },
  },
  {
    accessorKey: 'occupationType',
    header: 'Occupation',
    cell: ({ row }) => {
      const type = row.getValue('occupationType') as string;
      return type ? <Badge variant="secondary">{type}</Badge> : <span className="text-muted-foreground">-</span>;
    },
  },
  {
    accessorKey: 'chantingRounds',
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="-ml-4">
        Rounds
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const rounds = row.getValue('chantingRounds') as number;
      return (
        <Badge variant={rounds >= 16 ? 'default' : 'secondary'}>
          {rounds}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'isECSDonor',
    header: 'ECS',
    cell: ({ row }) => {
      const isDonor = row.getValue('isECSDonor') as boolean;
      const amount = row.original.ecsAmount;
      return isDonor ? (
        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
          ₹{amount.toLocaleString('en-IN')}
        </Badge>
      ) : (
        <span className="text-muted-foreground text-sm">No</span>
      );
    },
  },
  {
    accessorKey: 'connectionSource',
    header: 'Source',
    cell: ({ row }) => {
      const source = row.getValue('connectionSource') as string;
      return source ? <Badge variant="outline">{source}</Badge> : <span className="text-muted-foreground">-</span>;
    },
  },
  {
    accessorKey: 'connectedDevotee',
    header: 'Connected To',
    cell: ({ row }) => {
      const name = row.getValue('connectedDevotee') as string;
      return name ? <span className="text-sm">{name}</span> : <span className="text-muted-foreground">-</span>;
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Added',
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as string;
      return <span className="text-sm text-muted-foreground">{date ? format(new Date(date), 'dd MMM yyyy') : '-'}</span>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const devotee = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(devotee)}>
              <Eye className="mr-2 h-4 w-4" />
              View
            </DropdownMenuItem>
            {isAdmin && (
              <>
                <DropdownMenuItem onClick={() => onEdit(devotee)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete(devotee)} className="text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
