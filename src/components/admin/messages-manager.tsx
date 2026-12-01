"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface AdminMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  handled: boolean;
  createdAt: string;
}

export function MessagesManager({ initial }: { initial: AdminMessage[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initial);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<AdminMessage | null>(null);

  async function toggleHandled(message: AdminMessage) {
    setBusyId(message.id);
    try {
      const res = await fetch(`/api/admin/contact/${message.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handled: !message.handled }),
      });
      if (!res.ok) throw new Error();
      setMessages((prev) =>
        prev.map((item) =>
          item.id === message.id ? { ...item, handled: !message.handled } : item,
        ),
      );
      router.refresh();
    } catch {
      toast.error("Could not update the message");
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      const res = await fetch(`/api/admin/contact/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setMessages((prev) => prev.filter((item) => item.id !== deleting.id));
      toast.success("Message deleted");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Could not delete the message");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Messages sent through the Contact Us form.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 p-10 text-center">
          <Mail className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No messages yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Contact form submissions will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {messages.map((message) => (
            <div key={message.id} className="rounded-2xl border border-border/70 bg-card/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold">{message.name}</h2>
                    <a
                      href={`mailto:${message.email}`}
                      className="text-xs text-primary hover:underline"
                    >
                      {message.email}
                    </a>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        message.handled
                          ? "bg-primary/15 text-primary"
                          : "bg-amber-500/15 text-amber-500"
                      }`}
                    >
                      {message.handled ? "Handled" : "New"}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                    {message.message}
                  </p>
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleHandled(message)}
                    disabled={busyId === message.id}
                    className="gap-1.5"
                  >
                    {busyId === message.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    {message.handled ? "Mark new" : "Mark handled"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setDeleting(message)}
                    aria-label="Delete message"
                    className="text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>
              The message from {deleting?.name} will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={remove}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
