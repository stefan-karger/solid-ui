import { Button } from "~/registry/ui/button"

export default function ButtonAsChild() {
  return <Button render={(part) => <a {...part} href="/login" />}>Login</Button>
}
