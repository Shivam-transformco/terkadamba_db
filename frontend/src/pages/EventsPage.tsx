import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUpcomingEvents, useDateLookup, useMonthlySummary } from '@/hooks/useEvents';
import type { EventDevotee } from '@/api/events.api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Cake, Heart, Calendar, ChevronLeft, ChevronRight, Phone, Search } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type Tab = 'today' | 'tomorrow' | 'week' | 'month' | 'lookup' | 'monthly';

function EventCard({ devotee, onClick }: { devotee: EventDevotee; onClick: () => void }) {
  const isBirthday = devotee.type === 'birthday';
  const isSpouse = devotee.type === 'spouse_birthday';
  const dateStr = devotee.eventDate ? format(new Date(devotee.eventDate), 'dd MMM') : '';
  const yearStr = isBirthday || isSpouse
    ? (devotee.age ? `Turns ${devotee.age}` : '')
    : (devotee.years ? `${devotee.years} years` : '');
  const iconBg = isSpouse ? 'bg-amber-100 text-amber-600' : isBirthday ? 'bg-pink-100 text-pink-600' : 'bg-violet-100 text-violet-600';
  const badgeLabel = isSpouse ? 'Spouse B\'day' : isBirthday ? 'Birthday' : 'Anniversary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="cursor-pointer border-0 shadow-sm hover:shadow-md transition-shadow duration-200"
        onClick={onClick}
      >
        <CardContent className="flex items-center gap-3 p-3 sm:p-4">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
            {isBirthday || isSpouse ? <Cake className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-sm truncate">
              {devotee.firstName} {devotee.lastName || ''}
            </p>
            {devotee.spiritualName && !isSpouse && (
              <p className="text-xs text-muted-foreground truncate">{devotee.spiritualName}</p>
            )}
            {isSpouse && devotee.relation && (
              <p className="text-xs text-muted-foreground truncate">{devotee.relation}</p>
            )}
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-muted-foreground">{dateStr}</span>
              {yearStr && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{yearStr}</Badge>}
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {devotee.phone && (
              <a href={`tel:${devotee.phone}`} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <Phone className="h-3 w-3" />{devotee.phone}
              </a>
            )}
          </div>
          <Badge variant={isBirthday || isSpouse ? 'default' : 'outline'} className={`shrink-0 text-[10px] ${isSpouse ? 'bg-amber-500' : isBirthday ? 'bg-pink-500' : ''}`}>
            {badgeLabel}
          </Badge>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function EventList({ birthdays, anniversaries, spouseBirthdays, isLoading, emptyMessage, onDevoteeClick }: {
  birthdays: EventDevotee[];
  anniversaries: EventDevotee[];
  spouseBirthdays: EventDevotee[];
  isLoading: boolean;
  emptyMessage: string;
  onDevoteeClick: (id: string) => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const all = [...birthdays, ...anniversaries, ...spouseBirthdays];
  all.sort((a, b) => a._day - b._day || a._month - b._month);

  if (all.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Calendar className="h-10 w-10 opacity-30 mb-3" />
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4 mb-3">
        {birthdays.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Cake className="h-4 w-4 text-pink-500" />
            <span className="text-sm font-medium">{birthdays.length} Birthday{birthdays.length !== 1 ? 's' : ''}</span>
          </div>
        )}
        {anniversaries.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-violet-500" />
            <span className="text-sm font-medium">{anniversaries.length} {anniversaries.length !== 1 ? 'Anniversaries' : 'Anniversary'}</span>
          </div>
        )}
        {spouseBirthdays.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Cake className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-medium">{spouseBirthdays.length} Spouse B'day{spouseBirthdays.length !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
      <AnimatePresence>
        {all.map((d) => (
          <EventCard key={`${d._id}-${d.type}`} devotee={d} onClick={() => onDevoteeClick(d._id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function EventsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('week');
  const [lookupDate, setLookupDate] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  // Parse lookup date
  const lookupParts = lookupDate ? lookupDate.split('-') : [];
  const lookupMonth = lookupParts.length === 3 ? parseInt(lookupParts[1], 10) : 0;
  const lookupDay = lookupParts.length === 3 ? parseInt(lookupParts[2], 10) : 0;

  // Queries
  const todayQ = useUpcomingEvents('today');
  const tomorrowQ = useUpcomingEvents('tomorrow');
  const weekQ = useUpcomingEvents('week');
  const monthQ = useUpcomingEvents('month');
  const lookupQ = useDateLookup(lookupMonth, lookupDay, lookupMonth > 0 && lookupDay > 0);
  const monthlyQ = useMonthlySummary(selectedMonth);

  const tabs: { key: Tab; label: string; shortLabel: string }[] = [
    { key: 'today', label: 'Today', shortLabel: 'Today' },
    { key: 'tomorrow', label: 'Tomorrow', shortLabel: 'Tmrw' },
    { key: 'week', label: 'This Week', shortLabel: 'Week' },
    { key: 'month', label: 'Next 30 Days', shortLabel: '30d' },
    { key: 'lookup', label: 'Date Lookup', shortLabel: 'Date' },
    { key: 'monthly', label: 'Monthly View', shortLabel: 'Month' },
  ];

  const getActiveData = () => {
    switch (activeTab) {
      case 'today': return todayQ;
      case 'tomorrow': return tomorrowQ;
      case 'week': return weekQ;
      case 'month': return monthQ;
      case 'lookup': return lookupQ;
      case 'monthly': return monthlyQ;
      default: return weekQ;
    }
  };

  const activeData = getActiveData();
  const data = activeData.data?.data;

  const getEmptyMessage = () => {
    switch (activeTab) {
      case 'today': return 'No birthdays or anniversaries today';
      case 'tomorrow': return 'No birthdays or anniversaries tomorrow';
      case 'week': return 'No events this week';
      case 'month': return 'No events in the next 30 days';
      case 'lookup': return lookupDate ? 'No events on this date' : 'Pick a date to look up';
      case 'monthly': return `No events in ${MONTHS[selectedMonth - 1]}`;
      default: return 'No events found';
    }
  };

  // Count badges for today/tomorrow
  const todayCount = (todayQ.data?.data?.totalBirthdays || 0) + (todayQ.data?.data?.totalAnniversaries || 0) + (todayQ.data?.data?.totalSpouseBirthdays || 0);
  const tomorrowCount = (tomorrowQ.data?.data?.totalBirthdays || 0) + (tomorrowQ.data?.data?.totalAnniversaries || 0) + (tomorrowQ.data?.data?.totalSpouseBirthdays || 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Birthdays & Events</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Track upcoming birthdays and anniversaries</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0">
        {tabs.map((tab) => {
          const count = tab.key === 'today' ? todayCount : tab.key === 'tomorrow' ? tomorrowCount : 0;
          return (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? 'default' : 'outline'}
              size="sm"
              className={`shrink-0 border-0 shadow-sm relative ${activeTab !== tab.key ? 'bg-card' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {count > 0 && tab.key !== activeTab && (
                <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-pink-500 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Button>
          );
        })}
      </div>

      {/* Controls for lookup and monthly */}
      {activeTab === 'lookup' && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <Input
                type="date"
                value={lookupDate}
                onChange={(e) => setLookupDate(e.target.value)}
                className="max-w-xs border-0 bg-background shadow-sm"
              />
              {lookupDate && lookupMonth > 0 && (
                <p className="text-sm text-muted-foreground">
                  Showing events on <span className="font-medium text-foreground">{format(new Date(lookupDate + 'T00:00:00'), 'dd MMMM')}</span> (any year)
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'monthly' && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedMonth(m => m <= 1 ? 12 : m - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Select value={String(selectedMonth)} onValueChange={(v) => setSelectedMonth(Number(v))}>
                <SelectTrigger className="w-[160px] border-0 bg-background shadow-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((name, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedMonth(m => m >= 12 ? 1 : m + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              {monthlyQ.data?.data && (
                <div className="hidden sm:flex items-center gap-3 ml-2">
                  <Badge variant="secondary" className="gap-1">
                    <Cake className="h-3 w-3" />{monthlyQ.data.data.totalBirthdays}
                  </Badge>
                  <Badge variant="secondary" className="gap-1">
                    <Heart className="h-3 w-3" />{monthlyQ.data.data.totalAnniversaries}
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Overview summary for period tabs */}
      {['today', 'tomorrow', 'week', 'month'].includes(activeTab) && data && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-3 sm:p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-100">
                <Cake className="h-4 w-4 text-pink-600" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold">{data.totalBirthdays + (data.totalSpouseBirthdays || 0)}</p>
                <p className="text-xs text-muted-foreground">Birthdays</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-3 sm:p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100">
                <Heart className="h-4 w-4 text-violet-600" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold">{data.totalAnniversaries}</p>
                <p className="text-xs text-muted-foreground">Anniversaries</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Event list */}
      <EventList
        birthdays={data?.birthdays || []}
        anniversaries={data?.anniversaries || []}
        spouseBirthdays={data?.spouseBirthdays || []}
        isLoading={activeData.isLoading}
        emptyMessage={getEmptyMessage()}
        onDevoteeClick={(id) => navigate(`/dashboard/devotees/${id}`)}
      />
    </div>
  );
}
