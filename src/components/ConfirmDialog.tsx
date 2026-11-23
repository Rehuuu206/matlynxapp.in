import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Explicit confirmation for destructive actions (delete listing, block account). */
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-sm rounded-xl border-slate-200 p-6">
      <DialogHeader className="space-y-2 text-left">
        <DialogTitle className="text-base font-semibold text-slate-900">{title}</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-slate-600">
          {description}
        </DialogDescription>
      </DialogHeader>
      <DialogFooter className="mt-2 flex-row justify-end gap-2 space-x-0">
        <Button
          type="button"
          variant="outline"
          className="h-11 rounded-lg border-slate-300 text-slate-700 hover:bg-slate-50"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          className="h-11 rounded-lg bg-red-600 text-white hover:bg-red-700"
          onClick={() => {
            onConfirm();
            onOpenChange(false);
          }}
        >
          {confirmLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default ConfirmDialog;
