import type { Metadata } from "next";
import Postcard from "@/components/Postcard";

export const metadata: Metadata = { title: "Postcard — Page 2" };

export default function Page() {
  return <Postcard />;
}
