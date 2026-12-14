import fs from "node:fs";
import path from "node:path";
import {
  achievements as seedAchievements,
  education as seedEducation,
  experience as seedExperience,
  profile as seedProfile,
  projects as seedProjects,
  skills as seedSkills,
  type Project,
} from "@/data/content";

export type ExperienceItem = (typeof seedExperience)[number];
export type SkillGroup = (typeof seedSkills)[number];
export type EducationItem = (typeof seedEducation)[number];

export type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
};

export type SiteData = {
  profile: typeof seedProfile;
  experience: ExperienceItem[];
  projects: Project[];
  skills: SkillGroup[];
  achievements: string[];
  education: EducationItem[];
  messages: Message[];
};

const SITE_PATH = path.join(process.cwd(), "data", "site.json");

function seed(): SiteData {
  return {
    profile: seedProfile,
    experience: seedExperience,
    projects: seedProjects,
    skills: seedSkills,
    achievements: seedAchievements,
    education: seedEducation,
    messages: [],
  };
}

export function getSiteData(): SiteData {
  const base = seed();
  try {
    if (fs.existsSync(SITE_PATH)) {
      const raw = JSON.parse(
        fs.readFileSync(SITE_PATH, "utf8"),
      ) as Partial<SiteData>;
      return {
        profile: { ...base.profile, ...(raw.profile ?? {}) },
        experience: raw.experience ?? base.experience,
        projects: raw.projects ?? base.projects,
        skills: raw.skills ?? base.skills,
        achievements: raw.achievements ?? base.achievements,
        education: raw.education ?? base.education,
        messages: raw.messages ?? [],
      };
    }
  } catch (err) {
    console.error("[store] failed to read data/site.json, using seed", err);
  }
  return base;
}

export function saveSiteData(data: SiteData): void {
  fs.mkdirSync(path.dirname(SITE_PATH), { recursive: true });
  const tmp = `${SITE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, SITE_PATH);
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}
