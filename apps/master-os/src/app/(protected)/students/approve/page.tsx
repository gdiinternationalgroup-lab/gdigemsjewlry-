import { redirect } from "next/navigation";

export default function LegacyStudentsApproveRedirect() {
  redirect("/academy/students");
}
