import { Progress } from "~/registry/ui/progress"

export default function ProgressDemo() {
  return (
    <div class="grid w-full max-w-sm gap-4">
      <Progress value={25} aria-label="Progress" />
      <Progress value={50} aria-label="Progress" />
      <Progress value={80} aria-label="Progress" />
    </div>
  )
}
