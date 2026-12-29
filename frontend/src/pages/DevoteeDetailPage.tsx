import { useParams, useNavigate } from 'react-router-dom';
import { useDevotee } from '@/hooks/useDevotees';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Pencil, Phone, Mail, MapPin, Briefcase, Calendar, Heart } from 'lucide-react';
import { format } from 'date-fns';

export default function DevoteeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { data, isLoading } = useDevotee(id);
  const devotee = data?.data?.devotee;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!devotee) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground">Devotee not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/dashboard/devotees')}>
          Go back
        </Button>
      </div>
    );
  }

  const InfoRow = ({ label, value, icon: Icon }: { label: string; value: string | number | undefined; icon?: React.ElementType }) => (
    <div className="flex items-start gap-3 py-2">
      {Icon && <Icon className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />}
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value || '-'}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
          <Button variant="ghost" size="icon" className="shrink-0 mt-0.5 sm:mt-0" onClick={() => navigate('/dashboard/devotees')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight truncate">
              {devotee.firstName} {devotee.lastName}
            </h1>
            {devotee.spiritualName && (
              <p className="text-sm sm:text-base text-muted-foreground truncate">{devotee.spiritualName}</p>
            )}
          </div>
        </div>
        {isAdmin && (
          <Button size="sm" className="shrink-0" onClick={() => navigate(`/dashboard/devotees/${id}/edit`)}>
            <Pencil className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Edit</span>
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Phone" value={devotee.phone} icon={Phone} />
            {devotee.alternatePhone && <InfoRow label="Alternate Phone" value={devotee.alternatePhone} icon={Phone} />}
            <InfoRow label="Email" value={devotee.email} icon={Mail} />
            <InfoRow label="Gender" value={devotee.gender} />
            <InfoRow label="Date of Birth" value={devotee.dateOfBirth ? format(new Date(devotee.dateOfBirth), 'dd MMM yyyy') : undefined} icon={Calendar} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Current Address" value={[devotee.currentAddress?.street, devotee.currentAddress?.city, devotee.currentAddress?.state, devotee.currentAddress?.pincode].filter(Boolean).join(', ')} icon={MapPin} />
            <InfoRow label="Permanent Address" value={[devotee.permanentAddress?.street, devotee.permanentAddress?.city, devotee.permanentAddress?.state, devotee.permanentAddress?.pincode].filter(Boolean).join(', ')} icon={MapPin} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Professional</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Occupation Type" value={devotee.occupationType} icon={Briefcase} />
            <InfoRow label="Occupation" value={devotee.occupation} />
            <InfoRow label="Organization" value={devotee.currentOrganization} />
            <InfoRow label="Designation" value={devotee.designation} />
            <InfoRow label="Education" value={devotee.education} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">ISKCON Connection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Connection Source" value={devotee.connectionSource} />
            <InfoRow label="Connected Since" value={devotee.connectedSince ? new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(new Date(devotee.connectedSince)) : undefined} />
            <InfoRow label="College" value={devotee.collegeName} />
            <InfoRow label="Batch Year" value={devotee.batchYear} />
            <InfoRow label="Batch/Class" value={devotee.batchClass} />
            <div className="flex gap-2 pt-1">
              {devotee.isAlumni && <Badge variant="secondary">Alumni</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Spiritual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Chanting Rounds" value={devotee.chantingRounds} />
            <InfoRow label="Initiation Status" value={devotee.initiationStatus} />
            <InfoRow label="Counselor" value={devotee.counselor} />
            <InfoRow label="Connected Devotee" value={devotee.connectedDevotee} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal & Donation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Married" value={devotee.isMarried ? 'Yes' : 'No'} icon={Heart} />
            {devotee.isMarried && devotee.anniversary && (
              <InfoRow label="Anniversary" value={format(new Date(devotee.anniversary), 'dd MMM yyyy')} />
            )}
            {devotee.isMarried && devotee.spouseName && (
              <InfoRow label="Spouse" value={devotee.spouseName} />
            )}
            {devotee.isMarried && devotee.spouseDOB && (
              <InfoRow label="Spouse Birthday" value={format(new Date(devotee.spouseDOB), 'dd MMM yyyy')} />
            )}
            <Separator className="my-2" />
            <InfoRow label="ECS Donor" value={devotee.isECSDonor ? `Yes - ₹${devotee.ecsAmount?.toLocaleString('en-IN')}` : 'No'} />
            {devotee.isECSDonor && <InfoRow label="Frequency" value={devotee.donationFrequency} />}
          </CardContent>
        </Card>
      </div>

      {(devotee.willingToVolunteer || devotee.supportExpected) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Volunteer & Support</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <InfoRow label="Willing to Volunteer" value={devotee.willingToVolunteer} />
            <InfoRow label="Support Expected" value={devotee.supportExpected} />
          </CardContent>
        </Card>
      )}

      {((devotee.skills?.length ?? 0) > 0 || (devotee.pastContributions?.length ?? 0) > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skills & Contributions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(devotee.skills?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {devotee.skills.map((s, i) => <Badge key={i} variant="secondary">{s}</Badge>)}
                </div>
              </div>
            )}
            {(devotee.pastContributions?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Past Contributions</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {devotee.pastContributions.map((c, i) => <li key={i} className="text-sm">{c}</li>)}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {devotee.remark && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Remarks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{devotee.remark}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
