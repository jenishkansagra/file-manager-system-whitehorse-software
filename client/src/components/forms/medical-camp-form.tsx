import { useForm } from "react-hook-form";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function MedicalCampForm({ onSubmit, path }: { onSubmit: () => void, path: string }) {
  const { addFormData, currentUser } = useStore();
  const { register, handleSubmit } = useForm();

  const onSave = async (data: any) => {
    try {
      await addFormData({
        type: 'medical_camp',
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
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Campaign Name</Label>
          <Input {...register("campaignName")} required />
        </div>
        <div className="space-y-2">
          <Label>Type (Text)</Label>
          <Input {...register("type")} placeholder="e.g. Free Checkup" required />
        </div>
        <div className="space-y-2">
          <Label>Start Date</Label>
          <Input type="date" {...register("startDate")} required />
        </div>
        <div className="space-y-2">
          <Label>End Date</Label>
          <Input type="date" {...register("endDate")} required />
        </div>
        <div className="space-y-2">
          <Label>Received Leads</Label>
          <Input type="number" {...register("leads")} />
        </div>
        <div className="space-y-2">
          <Label>Conversion</Label>
          <Input {...register("conversion")} />
        </div>
        <div className="space-y-2">
          <Label>Camp Date</Label>
          <Input type="date" {...register("campDate")} required />
        </div>
      </div>
      <Button type="submit" className="w-full">Save Data</Button>
    </form>
  );
}
