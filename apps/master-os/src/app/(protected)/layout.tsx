import { MasterOsShell } from "@/components/MasterOsShell";

export default function ProtectedMasterOsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MasterOsShell>{children}</MasterOsShell>;
}
