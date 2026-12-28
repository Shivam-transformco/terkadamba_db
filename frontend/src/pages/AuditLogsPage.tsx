import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAuditLogsApi, type AuditLog } from '@/api/audit.api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, ChevronRight, Shield, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-emerald-100 text-emerald-800',
  update: 'bg-blue-100 text-blue-800',
  delete: 'bg-red-100 text-red-800',
  bulk_import: 'bg-amber-100 text-amber-800',
  login: 'bg-violet-100 text-violet-800',
  logout: 'bg-gray-100 text-gray-800',
};

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState<string>('');
  const [entityFilter, setEntityFilter] = useState<string>('');

  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs', page, actionFilter, entityFilter],
    queryFn: () => getAuditLogsApi({
      page,
      limit: 25,
      ...(actionFilter && { action: actionFilter }),
      ...(entityFilter && { entity: entityFilter }),
    }),
  });

  const logs = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <Shield className="size-6 text-indigo" />
          <h1 className="text-2xl font-bold text-ink">Audit Logs</h1>
        </div>
        <p className="text-sm text-ink-3">Track all changes made by authenticated users</p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v === 'all' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-[150px] border-line bg-white/80">
            <SelectValue placeholder="All Actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="create">Create</SelectItem>
            <SelectItem value="update">Update</SelectItem>
            <SelectItem value="delete">Delete</SelectItem>
            <SelectItem value="bulk_import">Bulk Import</SelectItem>
          </SelectContent>
        </Select>
        <Select value={entityFilter} onValueChange={(v) => { setEntityFilter(v === 'all' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-[150px] border-line bg-white/80">
            <SelectValue placeholder="All Entities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Entities</SelectItem>
            <SelectItem value="devotee">Devotee</SelectItem>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="auth">Auth</SelectItem>
          </SelectContent>
        </Select>
        {pagination && (
          <span className="ml-auto text-sm text-ink-3 self-center">{pagination.total} total logs</span>
        )}
      </div>

      {/* Logs list */}
      <Card className="border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="size-4 text-ink-3" />
            Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl bg-line" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-ink-3">
              <Shield className="mx-auto mb-2 size-8 opacity-30" />
              <p>No audit logs found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log: AuditLog, i: number) => (
                <motion.div
                  key={log._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-start gap-3 rounded-2xl px-4 py-3 transition-colors hover:bg-page/60"
                >
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo/10 text-indigo">
                    <span className="text-xs font-bold uppercase">{log.action[0]}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13.5px] font-medium text-ink">
                        {log.userName}
                      </span>
                      <Badge className={`text-[10px] px-1.5 py-0 ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-800'}`}>
                        {log.action}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {log.entity}
                      </Badge>
                      {log.entityName && (
                        <span className="text-[12px] text-ink-3 truncate max-w-[200px]">
                          — {log.entityName}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-3 text-[11px] text-ink-3">
                      <span>{format(new Date(log.createdAt), 'dd MMM yyyy, hh:mm a')}</span>
                      <span className="capitalize">{log.userRole}</span>
                      {log.ipAddress && <span>{log.ipAddress}</span>}
                    </div>
                    {log.changes && Object.keys(log.changes).length > 0 && (
                      <details className="mt-1.5">
                        <summary className="cursor-pointer text-[11px] text-indigo hover:underline">
                          View changes
                        </summary>
                        <pre className="mt-1 max-h-32 overflow-auto rounded-lg bg-page/80 p-2 text-[10px] text-ink-2">
                          {JSON.stringify(log.changes, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2 border-t border-line pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="border-0 bg-page/60"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-sm text-ink-2 tabular">
                {page} / {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={page >= pagination.totalPages}
                className="border-0 bg-page/60"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
