import { redirect } from "next/navigation";

// The old story list now lives on the front page.
export default function OldListLink() {
  redirect("/");
}
