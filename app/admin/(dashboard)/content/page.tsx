import BackupTools from "@/components/admin/BackupTools";
import ContentEditor from "@/components/admin/ContentEditor";
import { getSiteData } from "@/lib/store";

export const metadata = { title: "Content — Admin" };

export default function AdminContentPage() {
  const { profile, experience, skills, achievements, education } = getSiteData();

  return (
    <div>
      <ContentEditor
        initial={{ profile, experience, skills, achievements, education }}
      />
      <BackupTools />
    </div>
  );
}
