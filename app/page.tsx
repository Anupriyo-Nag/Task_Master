"use client";

import { useRef } from "react";
import Hero from "@/components/Hero";
import TaskManager from "@/components/TaskManager";

export default function Home() {
  // 1. Create a "bookmark" reference that will point to an HTML element
  const taskSectionRef = useRef<HTMLDivElement>(null);

  // 2. Create a function that triggers a smooth scroll to that bookmark
  const scrollToTasks = () => {
    taskSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Pass the scroll function to the Hero component */}
      <Hero onGetStartedClick={scrollToTasks} />

      {/* Attach the bookmark ref directly to the wrapper container of the TaskManager */}
      <div ref={taskSectionRef}>
        <TaskManager />
      </div>
    </>
  );
}