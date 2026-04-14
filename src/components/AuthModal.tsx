// Auth modal with Sign In / Sign Up tabs and a Guest mode option
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useAuth } from '../auth/AuthContext';

interface AuthFormValues {
  email: string;
  password: string;
}

interface AuthModalProps {
  open: boolean;
  onGuest: () => void;
}

// Amber-50 as a hex value — used inline to guarantee opacity regardless of CSS generation
const BG = '#fffbeb';

export function AuthModal({ open, onGuest }: AuthModalProps) {
  const { signup, signin } = useAuth();
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Separate form instances per tab to avoid shared state conflicts
  const signinForm = useForm<AuthFormValues>({ defaultValues: { email: '', password: '' } });
  const signupForm = useForm<AuthFormValues>({ defaultValues: { email: '', password: '' } });

  const handleSignin = async (values: AuthFormValues) => {
    setError('');
    setLoading(true);
    try {
      await signin(values.email, values.password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (values: AuthFormValues) => {
    setError('');
    setLoading(true);
    try {
      await signup(values.email, values.password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (value: string) => {
    setTab(value as 'signin' | 'signup');
    setError('');
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-md border-2 border-amber-400 [&>button:last-child]:hidden"
        style={{ backgroundColor: BG }}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl text-amber-900 text-center">
            🏴‍☠️ Treasure Hunt
          </DialogTitle>
          <DialogDescription className="text-center text-amber-700">
            Sign in to save your scores, or play as a guest.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={handleTabChange}>
          <TabsList className="grid grid-cols-2 w-full mb-4">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <Form {...signinForm}>
              <form onSubmit={signinForm.handleSubmit(handleSignin)} className="space-y-4">
                <FormField
                  control={signinForm.control}
                  name="email"
                  rules={{ required: 'Email is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signinForm.control}
                  name="password"
                  rules={{ required: 'Password is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                >
                  {loading ? 'Please wait…' : 'Sign In'}
                </Button>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="signup">
            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-4">
                <FormField
                  control={signupForm.control}
                  name="email"
                  rules={{ required: 'Email is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signupForm.control}
                  name="password"
                  rules={{ required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                >
                  {loading ? 'Please wait…' : 'Create Account'}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-amber-300" />
          </div>
          <div className="relative flex justify-center text-xs text-amber-600 uppercase">
            <span className="px-2" style={{ backgroundColor: BG }}>or</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full border-amber-400 text-amber-800 hover:bg-amber-100"
          onClick={onGuest}
        >
          Play as Guest
        </Button>
      </DialogContent>
    </Dialog>
  );
}
