"use client";

import { useParams } from "next/navigation";
import { TopicScreen } from "@/screens/learn/topic";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <TopicScreen key={id} id={id} />;
}
