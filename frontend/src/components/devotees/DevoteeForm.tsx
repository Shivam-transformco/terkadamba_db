import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { GENDER_OPTIONS, OCCUPATION_TYPES, CONNECTION_SOURCES, INITIATION_STATUSES, DONATION_FREQUENCIES } from '@/lib/constants';
import { Plus, X } from 'lucide-react';
import type { Devotee } from '@/types/devotee';

const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().optional().default(''),
  spiritualName: z.string().optional().default(''),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  alternatePhone: z.string().optional().default(''),
  email: z.string().email('Invalid email').optional().or(z.literal('')).default(''),
  dateOfBirth: z.string().optional().default(''),
  gender: z.string().optional().default(''),
  permanentAddress: z.object({
    street: z.string().optional().default(''),
    city: z.string().optional().default(''),
    state: z.string().optional().default(''),
    pincode: z.string().optional().default(''),
    country: z.string().optional().default('India'),
  }).optional(),
  currentAddress: z.object({
    street: z.string().optional().default(''),
    city: z.string().optional().default(''),
    state: z.string().optional().default(''),
    pincode: z.string().optional().default(''),
    country: z.string().optional().default('India'),
  }).optional(),
  sameAsPermanent: z.boolean().optional().default(false),
  occupation: z.string().optional().default(''),
  occupationType: z.string().optional().default(''),
  currentOrganization: z.string().optional().default(''),
  designation: z.string().optional().default(''),
  connectedSince: z.string().optional().default(''),
  connectionSource: z.string().optional().default(''),
  collegeName: z.string().optional().default(''),
  isAlumni: z.boolean().optional().default(false),
  batchYear: z.string().optional().default(''),
  batchClass: z.string().optional().default(''),
  chantingRounds: z.coerce.number().min(0).max(192).optional().default(0),
  initiationStatus: z.string().optional().default('Not Initiated'),
  counselor: z.string().optional().default(''),
  connectedDevotee: z.string().optional().default(''),
  isMarried: z.boolean().optional().default(false),
  anniversary: z.string().optional().default(''),
  spouseName: z.string().optional().default(''),
  spouseDOB: z.string().optional().default(''),
  skills: z.array(z.string()).optional().default([]),
  pastContributions: z.array(z.string()).optional().default([]),
  isECSDonor: z.boolean().optional().default(false),
  ecsAmount: z.coerce.number().min(0).optional().default(0),
  donationFrequency: z.string().optional().default(''),
  education: z.string().optional().default(''),
  willingToVolunteer: z.string().optional().default(''),
  supportExpected: z.string().optional().default(''),
  remark: z.string().optional().default(''),
  tags: z.array(z.string()).optional().default([]),
});

type FormValues = z.output<typeof formSchema>;

interface DevoteeFormProps {
  initialData?: Partial<Devotee>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
  mode: 'create' | 'edit';
}

export default function DevoteeForm({ initialData, onSubmit, isLoading, mode }: DevoteeFormProps) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      firstName: initialData?.firstName || '',
      lastName: initialData?.lastName || '',
      spiritualName: initialData?.spiritualName || '',
      phone: initialData?.phone || '',
      alternatePhone: initialData?.alternatePhone || '',
      email: initialData?.email || '',
      dateOfBirth: initialData?.dateOfBirth ? new Date(initialData.dateOfBirth).toISOString().split('T')[0] : '',
      gender: initialData?.gender || '',
      permanentAddress: {
        street: initialData?.permanentAddress?.street || '',
        city: initialData?.permanentAddress?.city || '',
        state: initialData?.permanentAddress?.state || '',
        pincode: initialData?.permanentAddress?.pincode || '',
        country: initialData?.permanentAddress?.country || 'India',
      },
      currentAddress: {
        street: initialData?.currentAddress?.street || '',
        city: initialData?.currentAddress?.city || '',
        state: initialData?.currentAddress?.state || '',
        pincode: initialData?.currentAddress?.pincode || '',
        country: initialData?.currentAddress?.country || 'India',
      },
      sameAsPermanent: initialData?.sameAsPermanent || false,
      occupation: initialData?.occupation || '',
      occupationType: initialData?.occupationType || '',
      currentOrganization: initialData?.currentOrganization || '',
      designation: initialData?.designation || '',
      connectedSince: initialData?.connectedSince
        ? new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(new Date(initialData.connectedSince))
        : '',
      connectionSource: initialData?.connectionSource || '',
      collegeName: initialData?.collegeName || '',
      isAlumni: initialData?.isAlumni || false,
      batchYear: initialData?.batchYear || '',
      batchClass: initialData?.batchClass || '',
      chantingRounds: initialData?.chantingRounds || 0,
      initiationStatus: initialData?.initiationStatus || 'Not Initiated',
      counselor: initialData?.counselor || '',
      connectedDevotee: initialData?.connectedDevotee || '',
      isMarried: initialData?.isMarried || false,
      anniversary: initialData?.anniversary ? new Date(initialData.anniversary).toISOString().split('T')[0] : '',
      spouseName: initialData?.spouseName || '',
      spouseDOB: initialData?.spouseDOB ? new Date(initialData.spouseDOB).toISOString().split('T')[0] : '',
      skills: initialData?.skills?.length ? initialData.skills : [''],
      pastContributions: initialData?.pastContributions?.length ? initialData.pastContributions : [''],
      isECSDonor: initialData?.isECSDonor || false,
      ecsAmount: initialData?.ecsAmount || 0,
      donationFrequency: initialData?.donationFrequency || '',
      education: initialData?.education || '',
      willingToVolunteer: initialData?.willingToVolunteer || '',
      supportExpected: initialData?.supportExpected || '',
      remark: initialData?.remark || '',
      tags: initialData?.tags || [],
    },
  });

  const isECSDonor = watch('isECSDonor');
  const isMarried = watch('isMarried');
  const skills = watch('skills') || [];
  const pastContributions = watch('pastContributions') || [];

  const setList = (field: 'skills' | 'pastContributions', list: string[]) => setValue(field, list);
  const getList = (field: 'skills' | 'pastContributions') => (field === 'skills' ? skills : pastContributions);
  const updateListItem = (field: 'skills' | 'pastContributions', i: number, v: string) =>
    setList(field, getList(field).map((item, idx) => (idx === i ? v : item)));
  const addListItem = (field: 'skills' | 'pastContributions') =>
    setList(field, [...getList(field), '']);
  const removeListItem = (field: 'skills' | 'pastContributions', i: number) =>
    setList(field, getList(field).filter((_, idx) => idx !== i));

  const submit = (data: FormValues) =>
    onSubmit({
      ...data,
      skills: (data.skills || []).map((s) => s.trim()).filter(Boolean),
      pastContributions: (data.pastContributions || []).map((s) => s.trim()).filter(Boolean),
    });

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4 sm:space-y-6">
      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name *</Label>
            <Input id="firstName" {...register('firstName')} placeholder="First name" />
            {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name *</Label>
            <Input id="lastName" {...register('lastName')} placeholder="Last name" />
            {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="spiritualName">Spiritual Name</Label>
            <Input id="spiritualName" {...register('spiritualName')} placeholder="Spiritual name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" {...register('phone')} placeholder="Phone number" />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="alternatePhone">Alternate Phone</Label>
            <Input id="alternatePhone" {...register('alternatePhone')} placeholder="Alternate phone" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...register('email')} placeholder="Email address" />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">Date of Birth</Label>
            <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
          </div>
          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={watch('gender')} onValueChange={(v) => setValue('gender', v)}>
              <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent>
                {GENDER_OPTIONS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Address */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Address</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Permanent Address</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <Label>Street</Label>
              <Input {...register('permanentAddress.street')} placeholder="Street address" />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input {...register('permanentAddress.city')} placeholder="City" />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input {...register('permanentAddress.state')} placeholder="State" />
            </div>
            <div className="space-y-2">
              <Label>Pincode</Label>
              <Input {...register('permanentAddress.pincode')} placeholder="Pincode" />
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-2">
            <Checkbox id="sameAsPermanent" checked={watch('sameAsPermanent')} onCheckedChange={(v) => setValue('sameAsPermanent', !!v)} />
            <Label htmlFor="sameAsPermanent" className="text-sm">Current address same as permanent</Label>
          </div>
          {!watch('sameAsPermanent') && (
            <>
              <p className="text-sm font-medium text-muted-foreground">Current Address</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                  <Label>Street</Label>
                  <Input {...register('currentAddress.street')} placeholder="Street address" />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input {...register('currentAddress.city')} placeholder="City" />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input {...register('currentAddress.state')} placeholder="State" />
                </div>
                <div className="space-y-2">
                  <Label>Pincode</Label>
                  <Input {...register('currentAddress.pincode')} placeholder="Pincode" />
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Professional */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Professional Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>Occupation Type</Label>
            <Select value={watch('occupationType')} onValueChange={(v) => setValue('occupationType', v)}>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>
                {OCCUPATION_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Occupation</Label>
            <Input {...register('occupation')} placeholder="Occupation" />
          </div>
          <div className="space-y-2">
            <Label>Organization</Label>
            <Input {...register('currentOrganization')} placeholder="Current organization" />
          </div>
          <div className="space-y-2">
            <Label>Designation</Label>
            <Input {...register('designation')} placeholder="Designation" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Education</Label>
            <Input {...register('education')} placeholder="e.g. B.Tech, IIT Delhi" />
          </div>
        </CardContent>
      </Card>

      {/* ISKCON Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">ISKCON Connection</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>Connection Source</Label>
            <Select value={watch('connectionSource')} onValueChange={(v) => setValue('connectionSource', v)}>
              <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
              <SelectContent>
                {CONNECTION_SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Connected Since (Year)</Label>
            <Input type="number" min={1960} max={new Date().getFullYear()} placeholder="e.g. 2020" {...register('connectedSince')} />
          </div>
          <div className="space-y-2">
            <Label>College Name</Label>
            <Input {...register('collegeName')} placeholder="College name" />
          </div>
          <div className="space-y-2">
            <Label>Batch Year</Label>
            <Input {...register('batchYear')} placeholder="e.g. 2020" />
          </div>
          <div className="space-y-2">
            <Label>Batch/Class</Label>
            <Input {...register('batchClass')} placeholder="e.g. Summer 2024 batch" />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <Checkbox id="isAlumni" checked={watch('isAlumni')} onCheckedChange={(v) => setValue('isAlumni', !!v)} />
            <Label htmlFor="isAlumni">Alumni</Label>
          </div>
        </CardContent>
      </Card>

      {/* Spiritual */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Spiritual Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>Chanting Rounds</Label>
            <Input type="number" min={0} max={192} {...register('chantingRounds')} />
          </div>
          <div className="space-y-2">
            <Label>Initiation Status</Label>
            <Select value={watch('initiationStatus')} onValueChange={(v) => setValue('initiationStatus', v)}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                {INITIATION_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Counselor</Label>
            <Input {...register('counselor')} placeholder="Counselor name" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Connected Devotee</Label>
            <Input {...register('connectedDevotee')} placeholder="Devotee name you are connected with" />
          </div>
        </CardContent>
      </Card>

      {/* Personal & Donation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Personal & Donation</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-2 pt-2">
            <Checkbox id="isMarried" checked={isMarried} onCheckedChange={(v) => setValue('isMarried', !!v)} />
            <Label htmlFor="isMarried">Married</Label>
          </div>
          {isMarried && (
            <>
              <div className="space-y-2">
                <Label>Anniversary</Label>
                <Input type="date" {...register('anniversary')} />
              </div>
              <div className="space-y-2">
                <Label>Spouse Name</Label>
                <Input {...register('spouseName')} placeholder="Spouse name" />
              </div>
              <div className="space-y-2">
                <Label>Spouse Date of Birth</Label>
                <Input type="date" {...register('spouseDOB')} />
              </div>
            </>
          )}
          <div className="col-span-full" />
          <div className="flex items-center gap-2 pt-2">
            <Checkbox id="isECSDonor" checked={isECSDonor} onCheckedChange={(v) => setValue('isECSDonor', !!v)} />
            <Label htmlFor="isECSDonor">ECS Donor</Label>
          </div>
          {isECSDonor && (
            <>
              <div className="space-y-2">
                <Label>ECS Amount (₹)</Label>
                <Input type="number" min={0} {...register('ecsAmount')} />
              </div>
              <div className="space-y-2">
                <Label>Donation Frequency</Label>
                <Select value={watch('donationFrequency')} onValueChange={(v) => setValue('donationFrequency', v)}>
                  <SelectTrigger><SelectValue placeholder="Select frequency" /></SelectTrigger>
                  <SelectContent>
                    {DONATION_FREQUENCIES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Volunteer & Support */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Volunteer & Support</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>Willing to Volunteer</Label>
            <Select value={watch('willingToVolunteer')} onValueChange={(v) => setValue('willingToVolunteer', v)}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {['Yes', 'No', 'Maybe'].map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Support Expected from BACE</Label>
            <Input {...register('supportExpected')} placeholder="e.g. Spiritual guidance, Seva opportunities" />
          </div>
        </CardContent>
      </Card>

      {/* Skills & Past Contributions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Skills & Past Contributions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Skills</Label>
            {skills.map((skill, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  value={skill}
                  onChange={(e) => updateListItem('skills', i, e.target.value)}
                  placeholder={`Skill ${i + 1} (e.g. Cooking, Sound, Design)`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => removeListItem('skills', i)}
                  disabled={skills.length <= 1}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => addListItem('skills')}>
              <Plus className="mr-1.5 h-4 w-4" /> Add Skill
            </Button>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label>Past Contributions</Label>
            {pastContributions.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  value={item}
                  onChange={(e) => updateListItem('pastContributions', i, e.target.value)}
                  placeholder={`Contribution ${i + 1} (e.g. Janmashtami 2024 decoration)`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => removeListItem('pastContributions', i)}
                  disabled={pastContributions.length <= 1}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => addListItem('pastContributions')}>
              <Plus className="mr-1.5 h-4 w-4" /> Add Contribution
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Remarks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Additional</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Remark</Label>
            <Textarea {...register('remark')} placeholder="Any additional notes..." rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => window.history.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : mode === 'create' ? 'Create Devotee' : 'Update Devotee'}
        </Button>
      </div>
    </form>
  );
}
