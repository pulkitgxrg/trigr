import { redirect } from "next/navigation";
import { kindPath } from "@/lib/catalog";

export default function Home() {
  redirect(kindPath("action"));
}
