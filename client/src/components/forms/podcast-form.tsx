import { useForm } from "react-hook-form";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PodcastForm({ onSubmit, path }: { onSubmit: () => void, path: string }) {
  const { addFormData, currentUser } = useStore();
  const { register, handleSubmit } = useForm();

  const onSave = async (data: any) => {
    try {
      await addFormData({
        type: 'podcast',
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
        <Label>Topic Name</Label>
        <Input {...register("topicName")} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date</Label>
          <Input type="date" {...register("date")} required />
        </div>
        <div className="space-y-2">
          <Label>Duration</Label>
          <Input {...register("duration")} placeholder="e.g. 45 mins" />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Other Details</Label>
        <Textarea {...register("otherDetails")} />
      </div>
      <Button type="submit" className="w-full">Save Podcast</Button>
    </form>
  );
}
