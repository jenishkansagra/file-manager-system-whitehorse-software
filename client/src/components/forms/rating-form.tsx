import { useForm } from "react-hook-form";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function RatingForm({ onSubmit, path }: { onSubmit: () => void, path: string }) {
  const { addFormData, currentUser } = useStore();
  const [ratings, setRatings] = useState({
    graphics: 0,
    reels: 0,
    social_media: 0,
    other: 0
  });

  const handleRate = (category: keyof typeof ratings, value: number) => {
    setRatings(prev => ({ ...prev, [category]: value }));
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addFormData({
        type: 'rating',
        data: ratings,
        submittedBy: { name: currentUser!.name, role: currentUser!.role },
        submittedAt: new Date().toISOString(),
        path
      });
      onSubmit();
    } catch (error) {
      console.error('Submit failed:', error);
    }
  };

  const StarRating = ({ category, value }: { category: keyof typeof ratings, value: number }) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => handleRate(category, star)}
          className={cn(
            "p-1 hover:scale-110 transition-transform focus:outline-none",
            star <= value ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
          )}
        >
          <Star className="w-6 h-6 fill-current" />
        </button>
      ))}
    </div>
  );

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <Label className="text-base">Graphics</Label>
          <StarRating category="graphics" value={ratings.graphics} />
        </div>
        <div className="flex justify-between items-center border-b pb-2">
          <Label className="text-base">Reels</Label>
          <StarRating category="reels" value={ratings.reels} />
        </div>
        <div className="flex justify-between items-center border-b pb-2">
          <Label className="text-base">Social Media</Label>
          <StarRating category="social_media" value={ratings.social_media} />
        </div>
        <div className="flex justify-between items-center border-b pb-2">
          <Label className="text-base">Other Services</Label>
          <StarRating category="other" value={ratings.other} />
        </div>
      </div>
      <Button type="submit" className="w-full">Submit Feedback</Button>
    </form>
  );
}
