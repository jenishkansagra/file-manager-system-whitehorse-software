import { useForm } from "react-hook-form";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ClientDetailsForm({ onSubmit, clientId }: { onSubmit: () => void, clientId: string }) {
  const { updateClientDetails } = useStore();
  const { register, handleSubmit } = useForm();

  const onSave = async (data: any) => {
    try {
      await updateClientDetails(clientId, data);
      onSubmit();
    } catch (error) {
      console.error('Update failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Doctor Name</Label>
          <Input {...register("doctorName")} />
        </div>
        <div className="space-y-2">
          <Label>Speciality</Label>
          <Input {...register("speciality")} />
        </div>
        <div className="space-y-2">
          <Label>Contact Nos</Label>
          <Input {...register("contactNos")} />
        </div>
        <div className="space-y-2">
          <Label>Website</Label>
          <Input {...register("website")} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Address</Label>
        <Textarea {...register("address")} />
      </div>
      <div className="space-y-2">
        <Label>Services</Label>
        <Textarea {...register("services")} />
      </div>
      <div className="space-y-2">
        <Label>Communication Contacts</Label>
        <Input {...register("communicationContacts")} />
      </div>
      <div className="space-y-2">
        <Label>Additional Remarks</Label>
        <Textarea {...register("additionalRemarks")} />
      </div>
      <Button type="submit" className="w-full">Update Details</Button>
    </form>
  );
}
