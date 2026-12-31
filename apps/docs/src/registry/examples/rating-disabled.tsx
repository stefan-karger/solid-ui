import { Rating } from "~/registry/ui/rating"

export default function RatingDisabled() {
  return <Rating aria-label="Rate your stay" defaultValue={2} disabled />
}
