import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Organizer Dashboard — Mama Catherine's Celebration",
  description: "Confidential RSVP and tribute media dashboard for organizers.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
