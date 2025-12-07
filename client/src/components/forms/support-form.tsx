import { useForm } from "react-hook-form";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function SupportForm({ onSubmit, path }: { onSubmit: () => void, path: string }) {
  const { addFormData, currentUser } = useStore();
  const { register, handleSubmit } = useForm();

  const onSave = async (data: any) => {
    try {
      await addFormData({
        type: 'support',
        data,
        submittedBy: { name: currentUser!.name, role: currentUser!.role },
        submittedAt: new Date().toISOString(),
        path
      });
      onSubmit();
    } catch (error) {
      console.error('Submit failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input {...register("name")} defaultValue={currentUser?.name} required />
      </div>
      <div className="space-y-2">
        <Label>Message</Label>
        <Textarea {...register("message")} className="min-h-[100px]" required placeholder="Describe your issue or suggestion..." />
      </div>
      <Button type="submit" className="w-full">Submit Ticket</Button>
    </form>
  );
}
