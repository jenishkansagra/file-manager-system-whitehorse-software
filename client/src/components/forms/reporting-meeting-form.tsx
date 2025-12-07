import { useForm } from "react-hook-form";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ReportingMeetingForm({ onSubmit, path }: { onSubmit: () => void, path: string }) {
  const { addFormData, currentUser } = useStore();
  const { register, handleSubmit } = useForm();

  const onSave = async (data: any) => {
    try {
      await addFormData({
        type: 'reporting_meeting',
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
        <Label>Doctor Name</Label>
        <Input {...register("doctorName")} required />
      </div>
      <div className="space-y-2">
        <Label>Field (Text)</Label>
        <Input {...register("field")} required />
      </div>
      <div className="space-y-2">
        <Label>Date</Label>
        <Input type="date" {...register("date")} required />
      </div>
      <div className="space-y-2">
        <Label>Discussion Points</Label>
        <Textarea {...register("discussionPoints")} className="min-h-[100px]" required />
      </div>
      <Button type="submit" className="w-full">Save Meeting Report</Button>
    </form>
  );
}
