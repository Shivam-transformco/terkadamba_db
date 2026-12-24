import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { loginApi } from '@/api/auth.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await loginApi(email, password);
      if (response.success) {
        login(response.data.user, response.data.accessToken, response.data.refreshToken);
        toast.success('Welcome back!');
        navigate('/');
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4" style={{ background: '#efe9df' }}>
      {/* Warm wash background */}
      <div className="wash" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(44,58,140,0.08),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md"
      >
        <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_30px_60px_-24px_rgba(20,23,43,.25)] backdrop-blur">
          <CardHeader className="text-center pb-2 pt-8">
            <motion.div
              className="mx-auto mb-4 grid size-20 place-items-center rounded-[22px] shadow-[0_18px_40px_-24px_rgba(60,40,20,.45)]"
              style={{ backgroundImage: 'linear-gradient(160deg,#23307a 0%,#34479f 45%,#5b6fc4 100%)' }}
              initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 20 }}
            >
              <svg viewBox="0 0 36 36" className="size-12" aria-hidden>
                <text x="2" y="29" fill="#f7c948" fontSize="30" fontWeight="700" fontFamily="serif">ॐ</text>
              </svg>
            </motion.div>
            <CardTitle className="text-[26px] font-bold tracking-[-0.03em] text-ink">Terkadamba BACE</CardTitle>
            <CardDescription className="text-ink-3">Sign in to the Devotee Database</CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[13px] font-medium text-ink-2">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 rounded-xl border-line bg-white shadow-sm focus-visible:ring-indigo/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[13px] font-medium text-ink-2">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 rounded-xl border-line bg-white shadow-sm focus-visible:ring-indigo/30"
                />
              </div>
              <Button
                type="submit"
                className="h-11 w-full rounded-xl bg-indigo text-white shadow-[0_12px_24px_-14px_rgba(44,58,140,.9)] hover:bg-indigo/90 transition active:scale-[.97]"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
