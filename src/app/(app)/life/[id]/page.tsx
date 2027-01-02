"use client";

import { useParams } from "next/navigation";
import { CategoryScreen } from "@/screens/life/category";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <CategoryScreen key={id} id={id} />;
}
