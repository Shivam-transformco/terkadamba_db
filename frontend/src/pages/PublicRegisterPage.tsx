import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { publicRegisterApi, type PublicRegistrationData } from '@/api/public.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { UserPlus, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PublicRegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isMarried, setIsMarried] = useState(false);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<PublicRegistrationData>({
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      isMarried: false,
      anniversary: '',
      connectedSince: '',
    },
  });

  const onSubmit = async (data: PublicRegistrationData) => {
    setIsLoading(true);
    try {
      // Clean up empty optional fields
      if (!data.dateOfBirth) delete data.dateOfBirth;
      if (!data.gender) delete data.gender;
      if (!data.anniversary) delete data.anniversary;
      if (!data.connectedSince) delete data.connectedSince;

      const res = await publicRegisterApi(data);
      toast.success(res.message || 'Registration successful!');
      setSubmitted(true);
      reset();
      setIsMarried(false);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page relative overflow-hidden">
      {/* Background wash */}
      <div className="wash pointer-events-none fixed inset-0" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-6">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="ISKCON" className="size-10 rounded-[11px] object-contain" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-ink">Terkadamba BACE</h1>
            <p className="text-[11px] text-ink-3">ISKCON Jia Sarai</p>
          </div>
        </div>
        <Link
          to="/login"
          className="text-[13px] font-medium text-indigo hover:underline"
        >
          Admin Login
        </Link>
      </header>

      {/* Form */}
      <main className="relative z-10 mx-auto max-w-lg px-4 pb-12 pt-4 sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {submitted ? (
            <div className="rounded-[26px] bg-white/85 p-8 text-center shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-100">
                  <svg className="size-8 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-ink">Hare Krishna!</h2>
                <p className="mt-2 text-sm text-ink-3">
                  Your details have been submitted successfully.
                </p>
                <Button
                  onClick={() => setSubmitted(false)}
                  className="mt-6 bg-indigo hover:bg-indigo/90 text-white shadow-[0_6px_20px_-6px_rgba(44,58,140,.5)]"
                >
                  Submit Another Response
                </Button>
              </motion.div>
            </div>
          ) : (
            <div className="rounded-[26px] bg-white/85 p-6 sm:p-8 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-indigo/10">
                  <UserPlus className="size-5 text-indigo" />
                </div>
                <h2 className="text-xl font-bold text-ink">Devotee Registration</h2>
                <p className="mt-1 text-sm text-ink-3">
                  Please fill in your basic details
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName" className="text-[13px] font-medium text-ink-2">
                      First Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="firstName"
                      {...register('firstName', { required: 'First name is required' })}
                      placeholder="First name"
                      className="border-line bg-page/60 focus-visible:ring-indigo/30"
                    />
                    {errors.firstName && <p className="text-[11px] text-red-500">{errors.firstName.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lastName" className="text-[13px] font-medium text-ink-2">
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      {...register('lastName')}
                      placeholder="Last name"
                      className="border-line bg-page/60 focus-visible:ring-indigo/30"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-[13px] font-medium text-ink-2">
                    Phone Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    {...register('phone', {
                      required: 'Phone number is required',
                      minLength: { value: 10, message: 'Must be at least 10 digits' },
                    })}
                    placeholder="10-digit mobile number"
                    className="border-line bg-page/60 focus-visible:ring-indigo/30"
                  />
                  {errors.phone && <p className="text-[11px] text-red-500">{errors.phone.message}</p>}
                  <p className="text-[11px] text-ink-3">If your number already exists, your details will be updated</p>
                </div>

                {/* DOB */}
                <div className="space-y-1.5">
                  <Label htmlFor="dateOfBirth" className="text-[13px] font-medium text-ink-2">
                    Date of Birth
                  </Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    {...register('dateOfBirth')}
                    className="border-line bg-page/60 focus-visible:ring-indigo/30"
                  />
                </div>

                {/* Gender */}
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-medium text-ink-2">Gender</Label>
                  <Select onValueChange={(val) => setValue('gender', val)}>
                    <SelectTrigger className="border-line bg-page/60 focus:ring-indigo/30">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Married */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="isMarried"
                      checked={isMarried}
                      onCheckedChange={(checked) => {
                        setIsMarried(!!checked);
                        setValue('isMarried', !!checked);
                      }}
                    />
                    <Label htmlFor="isMarried" className="text-[13px] font-medium text-ink-2 cursor-pointer">
                      Married
                    </Label>
                  </div>
                  {isMarried && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-1.5"
                    >
                      <Label htmlFor="anniversary" className="text-[13px] font-medium text-ink-2">
                        Anniversary Date
                      </Label>
                      <Input
                        id="anniversary"
                        type="date"
                        {...register('anniversary')}
                        className="border-line bg-page/60 focus-visible:ring-indigo/30"
                      />
                    </motion.div>
                  )}
                </div>

                {/* Connected Since */}
                <div className="space-y-1.5">
                  <Label htmlFor="connectedSince" className="text-[13px] font-medium text-ink-2">
                    Connected with ISKCON Since (Year)
                  </Label>
                  <Input
                    id="connectedSince"
                    type="number"
                    min="1960"
                    max={new Date().getFullYear()}
                    placeholder="e.g. 2020"
                    {...register('connectedSince')}
                    className="border-line bg-page/60 focus-visible:ring-indigo/30"
                  />
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-indigo hover:bg-indigo/90 text-white shadow-[0_6px_20px_-6px_rgba(44,58,140,.5)] h-11 text-[14px] font-semibold"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit'
                  )}
                </Button>
              </form>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
