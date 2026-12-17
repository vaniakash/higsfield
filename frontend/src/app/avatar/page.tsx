import { Metadata } from "next";
import { AvatarHubClient } from "@/components/avatar/AvatarHubClient";

export const metadata: Metadata = {
  title: "AI Avatar & Influencer Studio | Higsfield",
  description: "Manage your consistent AI identities. Create, edit, and scale your virtual influencers directly from the Higsfield Avatar Studio.",
};

export default function AvatarPage() {
  return <AvatarHubClient />;
}
