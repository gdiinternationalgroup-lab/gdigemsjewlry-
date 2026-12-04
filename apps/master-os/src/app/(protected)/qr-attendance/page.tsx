import { redirect } from "next/navigation";

export default function LegacyQrAttendanceRedirect() {
  redirect("/academy/attendance");
}
