import { redirect } from "next/navigation";

/**
 * Opportunities was one page holding both halves. They are now Talent and
 * Raising; the old path stays as a redirect so shared links keep working.
 */
export default function OpportunitiesPage() {
  redirect("/talent");
}
