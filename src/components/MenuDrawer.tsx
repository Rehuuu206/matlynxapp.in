import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  FileText,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronRight,
  Bell,
  Globe,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import Brand from '@/components/Brand';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';

export const MenuDrawer: React.FC = () => {
  const { user, logout } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'terms' | 'privacy' | 'settings' | null>(null);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = profile?.fullName || user?.name || 'User';
  const roleLabel = user?.role === 'dealer' ? 'Dealer' : 'Contractor';

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-800 hover:bg-stone-200/50 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
          >
            <Menu className="h-6 w-6 stroke-[2.3]" />
          </button>
        </SheetTrigger>

        <SheetContent side="left" className="w-[300px] sm:w-[350px] p-0 flex flex-col justify-between bg-[#faf8f5] border-r border-stone-200/80">
          {/* Header & Brand */}
          <div className="p-6 pb-4">
            <SheetHeader className="text-left pb-4 border-b border-stone-200">
              <Brand markClassName="h-9 w-auto" wordmarkClassName="text-xl font-black text-stone-900" />
              <SheetTitle className="text-xs font-medium text-stone-500 mt-1">
                Construction Materials Network
              </SheetTitle>
            </SheetHeader>

            {/* User Profile Card */}
            {user && (
              <div className="mt-4 p-3.5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-sm text-stone-900 truncate">{displayName}</p>
                    <p className="text-xs text-stone-500 truncate">{user.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-stone-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {roleLabel}
                  </span>
                </div>
              </div>
            )}

            {/* Menu List matching user instruction: Terms & Condition, Privacy Policy, Settings */}
            <div className="mt-6 space-y-2">
              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/80 hover:bg-white text-stone-800 border border-stone-200 text-sm font-semibold transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-700 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                    <FileText className="h-4 w-4" />
                  </div>
                  <span>Terms & Conditions</span>
                </div>
                <ChevronRight className="h-4 w-4 text-stone-400 group-hover:text-stone-700 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/80 hover:bg-white text-stone-800 border border-stone-200 text-sm font-semibold transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-700 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span>Privacy Policy</span>
                </div>
                <ChevronRight className="h-4 w-4 text-stone-400 group-hover:text-stone-700 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('settings')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/80 hover:bg-white text-stone-800 border border-stone-200 text-sm font-semibold transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-700 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                    <Settings className="h-4 w-4" />
                  </div>
                  <span>Settings</span>
                </div>
                <ChevronRight className="h-4 w-4 text-stone-400 group-hover:text-stone-700 transition-colors" />
              </button>
            </div>
          </div>

          {/* Footer & Logout */}
          <div className="p-6 border-t border-stone-200 bg-white/50">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-700 font-semibold text-sm hover:bg-rose-100/70 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </button>
            <p className="mt-3 text-center text-[11px] text-stone-400">
              MATLYNX Web App â€¢ v0.1.0
            </p>
          </div>
        </SheetContent>
      </Sheet>

      {/* Terms & Conditions Modal */}
      <Dialog open={activeModal === 'terms'} onOpenChange={(v) => !v && setActiveModal(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-stone-700" />
              Terms & Conditions
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500">
              Last updated: November 2026
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm text-stone-700 leading-relaxed pt-2">
            <div>
              <h4 className="font-bold text-stone-900">1. Acceptance of Terms</h4>
              <p className="mt-1 text-xs text-stone-600">
                By accessing or using MATLYNX, you agree to be bound by these Terms and Conditions. MATLYNX provides a connection marketplace for construction material dealers and contractors.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">2. Marketplace Role</h4>
              <p className="mt-1 text-xs text-stone-600">
                MATLYNX functions as an informational platform and quotation connector. Rates and availability are published by independent registered dealers. Final contracts, delivery schedules, and payments occur directly between contractors and dealers.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">3. User Conduct</h4>
              <p className="mt-1 text-xs text-stone-600">
                Users must provide accurate pricing and inventory data. Any fraudulent listings, misleading information, or harassment will result in immediate suspension.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">4. Limitation of Liability</h4>
              <p className="mt-1 text-xs text-stone-600">
                MATLYNX is not responsible for material delivery delays, site damages, or quality disputes between third-party buyers and sellers.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Privacy Policy Modal */}
      <Dialog open={activeModal === 'privacy'} onOpenChange={(v) => !v && setActiveModal(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-stone-700" />
              Privacy Policy
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500">
              Last updated: November 2026
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm text-stone-700 leading-relaxed pt-2">
            <div>
              <h4 className="font-bold text-stone-900">1. Information We Collect</h4>
              <p className="mt-1 text-xs text-stone-600">
                We collect your business contact details (name, phone number, WhatsApp number, shop address, and city) to facilitate direct communications between material buyers and suppliers.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">2. How Information is Used</h4>
              <p className="mt-1 text-xs text-stone-600">
                Your listings and contact details are displayed to authorized contractors looking for materials in your geographic area. We do not sell your personal data to third-party ad networks.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">3. WhatsApp Communications</h4>
              <p className="mt-1 text-xs text-stone-600">
                When an inquiry is triggered, you are connected directly through WhatsApp. WhatsApp's end-to-end encryption protects your conversation messages.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">4. Data Deletion</h4>
              <p className="mt-1 text-xs text-stone-600">
                You can delete your listings or request account removal at any time by contacting support or from your profile settings.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Modal */}
      <Dialog open={activeModal === 'settings'} onOpenChange={(v) => !v && setActiveModal(null)}>
        <DialogContent className="max-w-md rounded-3xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Settings className="h-5 w-5 text-stone-700" />
              Settings
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500">
              Manage your MATLYNX application preferences
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-stone-600" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">Notifications</p>
                  <p className="text-xs text-stone-500">Inquiry alerts & rate updates</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-stone-600" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">Language</p>
                  <p className="text-xs text-stone-500">English (India)</p>
                </div>
              </div>
              <span className="text-xs font-medium text-stone-600">EN-IN</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
              <div className="flex items-center gap-3">
                <HelpCircle className="h-4 w-4 text-stone-600" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">Help & Support</p>
                  <p className="text-xs text-stone-500">Contact team on WhatsApp</p>
                </div>
              </div>
              <a
                href="https://wa.me/919876543210?text=Hello%20MATLYNX%20Support"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-stone-900 flex items-center gap-1"
              >
                Chat <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MenuDrawer;
